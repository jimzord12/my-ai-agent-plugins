# Core Runtime Model

OpenSpec is a repo-local control plane for spec-driven development.

## Durable State

- `openspec/specs/` contains the long-lived behavior baseline.
- `openspec/changes/<change>/` contains isolated proposed work.

## Default Artifact Flow

The common artifact order is:

1. `proposal.md`
2. delta specs under `specs/`
3. `design.md`
4. `tasks.md`
5. implementation through the apply phase

## Preferred Runtime Checks

- `openspec status --json` gives the machine-readable readiness view.
- `openspec instructions <artifact-or-apply> --json` gives the context and rules for the next step.
- `openspec validate <change>` is the narrow validation step for a change.

## Working Assumptions

- Specs describe deltas to behavior, not full-system restatements.
- Artifact readiness should decide whether implementation starts.
- Archive should follow validation and task completion evidence.
