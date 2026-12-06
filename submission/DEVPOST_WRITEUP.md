# ContestPilot — Devpost submission draft

## Tagline

An AI competition scout that turns a deadline into a shippable MVP plan.

## Inspiration

Beginners do not usually lose hackathons because they lack ideas. They lose because they choose a scope that is too large, miss a requirement, or cannot turn a promising idea into a complete demo before the deadline. ContestPilot was built from that exact pain: make the opportunity decision and the first build plan visible in one place.

## What we built

ContestPilot is a focused AI-powered workspace for product competition builders. It combines a verified scout feed with profile-aware fit scoring, a concrete MVP direction, a day-by-day build plan and a submission evidence checklist.

The main experience is intentionally end-to-end:

1. A builder selects an open competition.
2. ContestPilot explains why it fits their age, student status, skill and time.
3. ContestPilot recommends a product direction that is small enough to ship.
4. The AI coach turns the selected context into one clear answer, three actions for today and one scope risk.
5. The build room keeps the builder focused on the proof judges will actually need.

## How AI is used

The dashboard sends the selected competition context and builder profile to a server-side Express endpoint at `/api/ai/coach`. The endpoint calls the Manus built-in LLM with a structured JSON schema. The model is instructed to stay grounded in the supplied competition context, avoid inventing rules and produce:

- `answer`: one concise MVP recommendation in Vietnamese;
- `nextActions`: exactly three concrete actions for today;
- `risk`: one scope risk to avoid.

This makes the AI output useful inside a workflow instead of presenting a generic chat box. If the model is temporarily unavailable, the product keeps a reliable fallback recommendation so the demo still works.

## Why this fits the challenge

Zyrelyx asks builders to design, deploy and scale practical AI agents or autonomous SaaS. ContestPilot demonstrates an agent loop around a real workflow bottleneck: selecting a competition and converting its constraints into an executable plan. It includes a live UI, a working server-side LLM call, structured output, responsive design and documentation for the judge.

## Built with

- React 19 + TypeScript
- Tailwind CSS
- Express
- Manus built-in LLM service
- Vite + pnpm
- Lucide icons

## What is next

The next version would ingest a user-pasted competition page or URL, extract rules into a normalized schema, add a persistent workspace, generate README and Devpost copy automatically, and monitor saved deadlines. The current MVP deliberately keeps the source feed explicit so that deadline and eligibility claims remain inspectable during judging.

## Links to include before submission

- Live demo: `PASTE_PUBLIC_DEMO_URL`
- Public source: `https://github.com/anucanh/anucanh`
- Demo video: `PASTE_YOUTUBE_URL`

## Judge quick start

Open the live demo, choose Zyrelyx, then click **Ask ContestPilot** in the selected-opportunity panel. Review the generated recommendation, three actions and risk. Scroll down to the three-day plan and submission checklist to see how the agent output becomes a build workflow.
