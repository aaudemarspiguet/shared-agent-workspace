"""Run a real, bounded Claude Code Windows hook probe with synthetic text only."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

root = Path(tempfile.gettempdir()) / 'saw-stage1-claim-spikes-20261207'
root.mkdir(exist_ok=True)
fixture = Path(tempfile.mkdtemp(prefix='windows-hooks-', dir=root))
(fixture / '.claude').mkdir()
script = fixture / 'hook.cjs'
script.write_text('''const fs = require('node:fs');
const path = require('node:path');
const event = process.argv[2];
let raw = ''; process.stdin.on('data', c => raw += c);
process.stdin.on('end', () => {
  const input = JSON.parse(raw || '{}');
  fs.appendFileSync(path.join(__dirname, 'events.jsonl'), JSON.stringify({
    event, stop_hook_active: input.stop_hook_active ?? null,
    hook_event_name: input.hook_event_name, platform: process.platform,
    last_assistant_message: event === 'stop' ? input.last_assistant_message : null
  }) + '\\n');
  if (event === 'start') console.log('Synthetic startup marker: SAW_SPIKE_START_20261207');
  if (event === 'stop' && !input.stop_hook_active)
    console.log(JSON.stringify({decision:'block',reason:'Synthetic hook probe: reply exactly SAW_SPIKE_AFTER_STOP.'}));
});
''', encoding='utf8')
settings = {'hooks': {
    'SessionStart': [{'hooks': [{'type': 'command', 'command': 'node hook.cjs start', 'timeout': 10}]}],
    'Stop': [{'hooks': [{'type': 'command', 'command': 'node hook.cjs stop', 'timeout': 10}]}]
}}
(fixture / '.claude/settings.json').write_text(json.dumps(settings), encoding='utf8')
cmd = [shutil.which('claude'), '-p', '--no-session-persistence', '--setting-sources', 'project',
       '--strict-mcp-config', '--mcp-config', '{"mcpServers":{}}', '--tools', '',
       '--output-format', 'json', '--max-turns', '3', '--max-budget-usd', '0.20',
       '--system-prompt', 'You are running a synthetic hook test. Do not use tools. Follow the test prompt and hook feedback.',
       'Return only the synthetic startup marker supplied by the SessionStart hook. If absent, say MISSING.']
try:
    proc = subprocess.run(cmd, cwd=fixture, capture_output=True, text=True, encoding='utf8',
                          timeout=150, creationflags=subprocess.CREATE_NO_WINDOW)
    result = {'exit_code': proc.returncode, 'stdout': proc.stdout, 'stderr': proc.stderr}
except subprocess.TimeoutExpired:
    result = {'timeout_seconds': 150, 'status': 'not proven: runtime timed out'}
events_file = fixture / 'events.jsonl'
events = [json.loads(x) for x in events_file.read_text().splitlines()] if events_file.exists() else []
result.update({'fixture': str(fixture), 'events': events,
               'limitations': 'Local print-mode Windows CLI only; no cloud/desktop GUI or production SAW hooks tested.'})
output = root / 'windows-hook-results.json'
output.write_text(json.dumps(result, indent=2), encoding='utf8')
print(json.dumps({'resultFile': str(output), **result}, indent=2))
