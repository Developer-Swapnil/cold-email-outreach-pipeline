# Cold Email Outreach Pipeline

An automated Node.js pipeline that turns one seed company domain into a targeted cold outreach list, finds decision makers, verifies emails, and sends personalized emails.

```bash
node index.js salesforce.com
```

## What It Does

This project helps automate the repetitive parts of outbound sales research:

| Stage | Tool | Purpose |
| --- | --- | --- |
| 1 | Ocean.io | Find lookalike companies based on a seed domain |
| 2 | Hunter.io | Find senior decision makers and verified email addresses |
| 3 | Brevo | Send personalized outreach emails |

## Pipeline Flow

```mermaid
flowchart LR
    A[Seed Domain] --> B[Find Lookalike Companies]
    B --> C[Extract Company Domains]
    C --> D[Find Senior Decision Makers]
    D --> E[Verify Emails]
    E --> F[Remove Duplicates]
    F --> G[Send Personalized Emails]

    B -. Ocean.io .-> C
    D -. Hunter.io .-> E
    G -. Brevo .-> H[Outreach Sent]
```

## Example

```bash
node index.js hubspot.com
```

The pipeline will:

1. Search for companies similar to `hubspot.com`
2. Extract domains from those companies
3. Search for founders, executives, VPs, directors, and department heads
4. Verify and deduplicate email addresses
5. Send a personalized email to each valid contact

## Project Structure

```text
.
|-- index.js
|-- package.json
|-- stages
|   |-- ocean.js
|   |-- findDecisionMakers.js
|   `-- brevo.js
```

## Setup

Install dependencies:

```bash
npm install
```

Create a `.env` file in the project root:

```env
OCEAN_API_KEY=your_ocean_api_key
HUNTER_API_KEY=your_hunter_api_key
BREVO_API_KEY=your_brevo_api_key
```

Run the pipeline:

```bash
node index.js <seed-domain>
```

Example:

```bash
node index.js salesforce.com
```

## Core Features

- Finds companies similar to your target customer
- Searches for senior-level contacts only
- Prioritizes founders, owners, executives, VPs, directors, and heads of departments
- Verifies email addresses before sending
- Deduplicates contacts to avoid duplicate outreach
- Sends personalized HTML emails through Brevo

## Environment Variables

| Variable | Used By | Required For |
| --- | --- | --- |
| `OCEAN_API_KEY` | `stages/ocean.js` | Lookalike company discovery |
| `HUNTER_API_KEY` | `stages/findDecisionMakers.js` | Contact and email discovery |
| `BREVO_API_KEY` | `stages/brevo.js` | Email sending |

## Customize the Email

The outbound email copy is defined in:

```text
stages/brevo.js
```

Update the `buildEmailContent()` function to change the subject line, sender details, and email body.

## Important Notes

- Do not commit your `.env` file to GitHub.
- Make sure your outreach complies with applicable email, privacy, and anti-spam regulations.
- Start with small batches while testing API limits, email deliverability, and copy quality.

## Tech Stack

| Technology | Role |
| --- | --- |
| Node.js | Runtime |
| Axios | API requests |
| Dotenv | Environment variable loading |
| Ocean.io API | Lookalike company search |
| Hunter.io API | Decision maker and email discovery |
| Brevo API | Email delivery |

## License

ISC
