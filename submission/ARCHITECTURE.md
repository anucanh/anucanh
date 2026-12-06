# ContestPilot architecture

```mermaid
flowchart LR
  U[Builder profile + selected competition] --> D[React dashboard]
  D -->|POST /api/ai/coach| E[Express AI route]
  E -->|structured JSON schema| L[Manus built-in LLM]
  L --> E
  E -->|answer + nextActions + risk| D
  D --> P[Fit score · MVP plan · checklist]
```

## Runtime boundary

The browser never receives an LLM key. It sends only the selected competition context and the non-sensitive builder profile to the server route. The server chooses the model, requests a strict JSON schema, validates the response shape, and returns only the fields needed by the UI.

## Product boundary

Competition facts are explicit data with official links. AI is responsible for contextual reasoning and scope advice; it is not treated as the source of truth for deadlines or eligibility.
