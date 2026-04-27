# OpenSpec Workflow Plugin

This directory contains a local VS Code agent plugin prototype for OpenSpec-driven spec-first workflows.

It is designed to be reusable across repositories, while keeping repo-specific routing rules in the target workspace.

## What It Includes

- A core `openspec-workflow` skill
- An `OpenSpec DDD` agent for proposal/spec/design/tasks work
- An `OpenSpec Implementer` agent for post-gate implementation
- A `PreToolUse` hook that asks for confirmation before product-code edits when an active OpenSpec change is not apply-ready
- A template for the companion workspace instruction that consumer repos should install locally

## Local Installation

Register the plugin directory in VS Code settings through `chat.pluginLocations`.

Example:

```json
{
  "chat.pluginLocations": {
    "/absolute/path/to/ics-vcr/.github/plugins/openspec-workflow": true
  }
}
```

For this workspace, the local path is:

```text
/home/jimzord-linux/Documents/ics/ics-projects/ics-vcr/.github/plugins/openspec-workflow
```

## Companion Workspace Setup

The plugin cannot provide always-on workspace instructions by itself. Each consumer repo should add a small routing rule so the default agent knows when to enter the OpenSpec workflow.

This workspace includes:

- `.github/instructions/openspec-routing.instructions.md`
- a short always-on reminder in `.github/copilot-instructions.md`

For other repositories, start from `assets/openspec-routing.instructions.template.md`.

## Behavior Model

1. The default agent detects a feature-sized or behavior-changing request.
2. The workspace instruction routes planning and artifact authoring to `OpenSpec DDD`.
3. `OpenSpec DDD` confirms or creates the proposal/spec/design/tasks artifacts.
4. Only when the change is apply-ready should work move to `OpenSpec Implementer`.
5. The plugin hook acts as a guardrail if product-code editing starts before the OpenSpec gate is ready.

## Notes

- This first version keeps the hook conservative. It asks for confirmation instead of hard-blocking.
- The skill intentionally keeps only the core workflow in prompt context. Longer OpenSpec guidance is summarized in the `references/` files instead of being embedded wholesale.
