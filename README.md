# ContestPilot — AI Competition Scout

> **Ship something worth winning.** ContestPilot turns open product competitions into an actionable build plan for a real person: what fits, what to build, what to do today, and what evidence to submit.

ContestPilot is an MVP built for the [Zyrelyx Global AI Hackathon](https://zyrelyx-global-ai-hackathon.devpost.com/). It is designed for a beginner student builder with limited time, where the hardest part is not generating another idea but choosing a winnable scope and shipping proof before the deadline.

## What it does

- **Scout feed:** surfaces verified open competitions with deadline, prize, format, eligibility and official rules link.
- **Fit score:** scores a competition against the builder profile (age, student status, skill level and daily time) and explains the match in plain language.
- **MVP direction:** recommends a concrete product direction that can be demonstrated end-to-end instead of a vague idea.
- **Build room:** turns the selected opportunity into a three-day plan with a clear current step.
- **Submission checklist:** tracks the proof judges need: live deployment, public source, technical walkthrough and write-up.
- **AI coach:** `/api/ai/coach` uses the Manus built-in LLM to return structured JSON with one sharp recommendation, exactly three actions for today and one scope risk.

## Demo flow

1. Open the dashboard and see two verified opportunities: Zyrelyx Global AI Hackathon and QNX Global Hackathon.
2. Select **Zyrelyx Global AI Hackathon**. ContestPilot calculates a 92/100 fit for the demo profile: 18, student, beginner, 3–4 hours/day.
3. Review the recommended direction: an AI agent that helps builders find contests, score fit, and create a submission plan.
4. Click **Ask ContestPilot** to call the real AI endpoint and receive the recommendation, next actions and scope warning.
5. Use the three-day build plan and submission checklist to move from idea to proof.

## Architecture

```text
React + Tailwind dashboard
        |
        | POST /api/ai/coach
        v
Express server route
        |
        | structured JSON request + response schema
        v
Manus built-in LLM (server-side only)
        |
        v
Agent advice: answer + nextActions[3] + risk
```

The competition cards and official links are intentionally kept explicit and inspectable. This makes the demo reliable even when a competition page changes during a live presentation; the agent layer is used for contextual reasoning, not for inventing rules or deadlines.

## Run locally

Requirements: Node.js 20+ and pnpm 10.

```bash
pnpm install
pnpm dev
```

Then open `http://localhost:3000`.

Useful commands:

```bash
pnpm check       # TypeScript diagnostics
pnpm build       # Production client + server build
pnpm start       # Serve the production build
```

The AI route uses the project-provided Manus LLM credentials at runtime. No provider key is committed to the repository and no secret is exposed to the browser.

## Submission evidence

- **Working product:** deploy the project and open the dashboard.
- **AI integration:** click `Ask ContestPilot`; the endpoint returns structured output from the server-side LLM call.
- **Engineering depth:** typed React UI, Express endpoint, strict JSON schema, fallback UX, responsive layout and build checks.
- **Practical utility:** the product is usable by a real beginner builder and focuses on the full workflow from opportunity selection to submission proof.

## Competition sources

- [Zyrelyx Global AI Hackathon](https://zyrelyx-global-ai-hackathon.devpost.com/)
- [QNX Global Hackathon](https://qnx.devpost.com/)

## License

MIT
