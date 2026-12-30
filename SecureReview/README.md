# SecureReview — AppSec Hardening

A defensive, dependency-free Node.js + HTML/CSS/JavaScript application for recording application security review evidence and prioritizing remediation. This is an independent sample project, not an official DBERT repository or a certified OWASP audit.

## Features
- Eight security review controls inspired by common OWASP risk areas.
- Evidence-backed manual statuses, coverage calculation, prioritized gaps, JSON export.
- Restrictive security headers, server-side allowlist validation, size limits, safe errors, no-store API responses.
- No database, secrets, external scanner, target probing or account system. Submitted evidence is processed in memory by the API and not deliberately persisted by the app; deployment infrastructure may retain operational logs. Do not include personal data or credentials.

## Run locally
Install Node.js 22 or newer. Extract the ZIP, open the folder containing package.json in VS Code and run:

```bash
npm test
npm start
```

Open http://localhost:3000. No npm package installation is necessary.

## Deploy to Vercel
1. Create a GitHub repository and upload the project contents, including hidden .github files and .gitignore. Keep package.json, vercel.json, public/, api/ and lib/ in the repository root.
2. In Vercel, select Add New > Project and import this repository.
3. Set Framework Preset to Other, Root Directory to the directory containing vercel.json, and use the project's configured public output directory. Do not set a custom framework build.
4. Deploy; no environment variables are required. Open the deployment URL and calculate a review, then export the report.
5. Verify the GET /api/assessment route returns JSON, the home page loads and response headers match vercel.json. Run npm test before submission.

## Architecture

Browser (public/) → same-origin serverless API (api/assessment.js) → control catalog and validation (lib/) → JSON result.
The local server is a development adapter for testing the same function. Vercel deploys the static public directory and root api function.

## Submission alignment
Select the AppSec hardening / OWASP remediation option shown in the assignment. The project demonstrates security improvements and supplies a review checklist, sample report and unit tests. The assignment explicitly asks for an **official DBERT repository**. This independent app does not satisfy that part alone. Obtain the official repository link and contribution instructions, identify relevant changes in the authorized repo, apply them, run its tests and open a PR. Never claim that this demo audited or modified DBERT infrastructure.

See docs/REMEDIATION.md and docs/SUBMISSION.md.
