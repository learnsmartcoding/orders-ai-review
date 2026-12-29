# Demo: AI PR review with an audit log

Copy the contents of this folder to the root of a new, private GitHub repository.

## Setup

1. Install the Claude GitHub App on the repository (run `/install-github-app` in Claude Code, or install it from GitHub).
2. Add the repository secret `ANTHROPIC_API_KEY`. Set a spend limit on the key's workspace first.
3. Commit everything to `main`. The workflow, rules and log script must be on `main` before the first PR.
4. After one run, protect `main`: require the `audit-log` status check and one human approval.

## Record the demo

1. Create a branch.
2. Paste `sample-pr/search-endpoint.cs.txt` inside the class in `OrdersApi/OrdersController.cs`, before the closing brace.
3. Push and open a PR.

Expected, though the model's wording and exact findings vary between runs:
SEC-001 (blocker), REL-001 and OBS-001 (possibly REL-002 too), a failed `audit-log` check, and a log comment.

## Test the log script without GitHub (PowerShell)

```powershell
$env:REVIEW_RESULT='{"summary":"One issue","findings":[{"rule":"SEC-001","severity":"blocker","file":"a.cs","line":3,"message":"SQL built from input"}]}'; node .github/scripts/review-log.mjs
```

It should print `Status: BLOCKED` and write `review-log/`.
