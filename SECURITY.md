# Security Policy

## Supported Versions

PitchMed is a 100% client-side static React + TypeScript application. Security updates are applied directly to the `main` branch and deployed automatically to GitHub Pages.

| Version | Supported |
| ------- | --------- |
| `main` (latest) | :white_check_mark: |

## Reporting a Vulnerability

Because PitchMed runs completely in the browser with no backend, database, authentication, or external API keys, its attack surface is minimal. However, if you discover a security issue (such as XSS, dependency vulnerabilities, or workflow misconfigurations):

1. **Do not** open a public issue with exploit details.
2. Report it via [GitHub Security Advisories](https://github.com/MeTheHan/pitchmed/security/advisories/new) for this repository.
3. Include a clear description of the vulnerability, reproduction steps, and potential impact.

We aim to acknowledge reports within 72 hours and ship fixes promptly.
