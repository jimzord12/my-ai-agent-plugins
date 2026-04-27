---
description: 'Use when a repo uses OpenSpec or a request introduces a feature, behavior change, architecture change, or multi-step implementation that should be routed through proposal, specs, design, and tasks before coding.'
name: 'OpenSpec Routing'
---

# OpenSpec Routing

- If the repository contains `openspec/` and the request changes behavior, treat OpenSpec as the control plane for the work.
- Use `OpenSpec DDD` for proposal, delta specs, design, tasks, readiness analysis, validation prep, sync prep, and archive prep.
- Use `OpenSpec Implementer` only after `openspec status --json` or equivalent filesystem evidence shows the apply gate is ready.
- If apply readiness is missing or ambiguous, do not edit product code. Finish the artifacts first.
- If the task is small maintenance with no behavior change and no active OpenSpec change, normal workflow may continue.
