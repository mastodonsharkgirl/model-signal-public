# Security policy

Core reads local JSON and includes supplied source URLs and IDs in its output. Treat reports as untrusted input. Escape values before rendering, avoid following links automatically and keep secrets out of source URLs. Limit file size when wrapping the CLI. The static demo and synthetic examples contain no production credentials or live integrations.

Report potential vulnerabilities privately to the repository owner through GitHub's private vulnerability reporting option if available. If it is unavailable, request a private contact channel in a public issue without describing the vulnerability. Share the affected version, impact and a minimal synthetic reproduction privately. Never post credentials, personal data or private datasets.

Before releases, maintainers should independently scan the complete candidate tree and history, review dependencies and confirm a working private disclosure channel.
