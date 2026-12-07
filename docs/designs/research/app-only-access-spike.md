# Spike: checking repository access with the GitHub App's credentials

Date: 2026-12-07. Status: documented feasibility supported; live connector probes completed; a clean SAW App-only permission test remains unrun. The author approved App-based checks and team-only notes; the clean minimal-permission live test remains required before reliance.

## Question and result

Can SAW check a signed-in person's repository access without keeping that person's reusable GitHub authorization?

GitHub documents an installation-token route for this purpose. `GET /repos/{owner}/{repo}/collaborators/{username}/permission` accepts an App installation token with Metadata read permission. The result reports effective permissions, including inherited grants. This supports the proposed direction; it does not prove every organization policy case has been exercised. Sources: [permission endpoint](https://docs.github.com/en/rest/collaborators/collaborators#get-repository-permissions-for-a-user), [App permission table](https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps).

## What actually ran

Read-only calls through the connected GitHub integration returned:

| Repository | Visibility confirmed | Account checked | Returned permission |
| --- | --- | --- | --- |
| aaudemarspiguet/shared-agent-workspace | public | aaudemarspiguet | admin |
| aaudemarspiguet/shared-agent-workspace | public | shreyk2 | write |
| aaudemarspiguet/shared-agent-workspace | public | octocat | read |
| aaudemarspiguet/saw-spike-merge | private | aaudemarspiguet | admin |
| aaudemarspiguet/saw-spike-merge | private | shreyk2 | none |
| aaudemarspiguet/saw-spike-merge | private | octocat | none |

Tools: `github_get_repo` for visibility and `github_get_repo_collaborator_permission` for the six lookups. No collaborator was added or removed. No repository settings, App settings or credentials were changed. No notifications or comments were sent.

The available installation is the connected ChatGPT/Codex integration, not a newly created SAW test App. Its tools do not disclose the credential class or effective scopes for each request. Therefore these calls demonstrate endpoint behavior through the connection, not a clean proof that SAW can perform them with only its own Metadata-read installation token.

Only presence booleans were checked for `SAW_SPIKE_APP_ID`, `SAW_SPIKE_APP_KEY_FILE`, `SAW_SPIKE_INSTALLATION_ID`, `GITHUB_APP_ID` and `GITHUB_APP_PRIVATE_KEY`; all were absent. No token, private key, credential file or environment value was printed or searched for elsewhere.

## Approved direction, subject to the remaining live test

1. Verify identity through GitHub sign-in once. Store the stable GitHub account ID with the SAW user. Discard the temporary personal access/refresh material after completing the identity exchange; do not create the proposed persistent per-user GitHub-grant table by default.
2. Keep the App's private credential securely on the server. Mint short-lived installation tokens limited to the target repository and Metadata read for access checks. App credentials are still secrets; this reduces per-user secret storage rather than removing server credentials. See [installation authentication](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation).
3. Resolve the verified numeric account ID to the current login before a permission lookup, so renamed or recycled usernames do not change identity. GitHub supplies an ID-based user endpoint that accepts installation tokens: [ID-based lookup](https://docs.github.com/en/rest/users/users#get-a-user-using-their-id).
4. Apply the accepted SAW permission rules to the returned role. Keep author-only edits/deletes, fresh admin checks, revocable SAW tokens and browser sessions. Unknown identities, lookup errors and removed/suspended installations must not become an authorization success. Existing read-cache/revocation behavior still needs implementation tests.

## Important policy issue found by the live probes

An unrelated account returned `read` for the public repository and `none` for the private fixture. Generic repository-read permission therefore does not distinguish a project teammate from a member of the public on a public repository.

The design must explicitly decide whether notes attached to public code are public to all signed-in GitHub users or remain restricted to project members. The author selected team-only Stage 1 notes for public and private repositories. Public PRs get only a generic authenticated link, not note text. GitHub separately documents a collaborator-membership check accepting an installation token; its behavior under the minimal SAW App is part of the remaining test. Do not silently interpret public code access as team-note membership.

## Remaining minimal-permission live test

Use a private test App installed only on the existing throwaway spike repository, with Metadata read and no Contents access. No such App was created during this spike.

1. Authenticate using that App and mint an installation token explicitly scoped to the fixture repository and Metadata read. Verify the returned scope without printing the token.
2. Confirm `GET /installation/repositories` works with that token and lists only the intended fixture.
3. Repeat owner/member/non-member permission and collaborator-membership checks. Include a direct read-only member and an organization/team-derived member when controlled fixtures are available.
4. Verify repository access removal, installation suspension/removal, token refresh and unavailable/forbidden GitHub responses. Use controlled fixtures; do not alter real team membership merely to test.
5. Exercise identity renames, App-authorization revocation handling, custom roles and organization SSO policies where those are supported. Installation-based authorization must not silently promise the same per-user SSO behavior as user-token calls.

Minimum App-only token/scope proof, team/organization inheritance, access-removal transitions, custom roles, rename transitions and SSO cases are **not run**. No mock result is presented as a live GitHub result.

## Recommendation

Prefer investigating and implementing the App-only authorization path before adding recoverable GitHub credentials for every user. Its API contract fits the existing selected App permissions. Keep the minimal-token test as a gate before relying on it in the authentication implementation. The author selected team-only membership and the generic-link-only public PR policy.

The approved direction is incorporated into the design and appended author decisions. No clean minimal-scope SAW App test or production authorization implementation has been performed. No repository commits were made.
