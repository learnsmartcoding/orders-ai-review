# Team review rules

Report only violations of these rules and real defects. No style comments.
Cite the rule ID in every finding.

| ID | Severity | Rule |
| --- | --- | --- |
| SEC-001 | blocker | SQL uses parameters. Never build SQL from strings that include input. |
| SEC-002 | blocker | No secrets, keys or connection passwords in source. |
| REL-001 | major | Async all the way: no `.Result`, `.Wait()` or `GetAwaiter().GetResult()`. |
| REL-002 | major | Async endpoints accept a `CancellationToken` and pass it down. |
| OBS-001 | minor | Don't log personal data such as email addresses. |
