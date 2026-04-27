# Phase Routing Guide

## Route To OpenSpec DDD

Use `OpenSpec DDD` when the task is about:

- scoping a change,
- creating or refining `proposal.md`, delta specs, `design.md`, or `tasks.md`,
- checking whether the change is blocked or ready,
- preparing for validation, sync, or archive,
- or recovering workflow state from repository artifacts.

## Route To OpenSpec Implementer

Use `OpenSpec Implementer` when:

- the current change is apply-ready,
- implementation should follow `tasks.md`,
- product-code changes can now be made,
- and task progress should be reflected back into the OpenSpec artifacts.

## Stay With The Default Agent

The default agent can stay in control when:

- there is no `openspec/` workflow in the repository,
- the request is small maintenance with no behavior change,
- or the task is unrelated to feature-level planning or implementation.

## Guardrail Expectation

If product-code edits start while an active OpenSpec change is still missing proposal, specs, design, or tasks, treat that as a workflow violation and route back to `OpenSpec DDD`.
