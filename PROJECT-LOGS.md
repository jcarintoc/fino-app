# Project Logs

Persistent agent and project memory linked from `[[BRAIN]]`.

## Format

```markdown
### YYYY-MM-DD — <Short Title>
- **asked:** <what was requested>
- **decided:** <key approach or tradeoff>
- **shipped:** <what was delivered>
```

## Entries

### Initial Setup
- **asked:** Initialize project AI configuration and knowledge files
- **decided:** Link `PROJECT-LOGS.md` and `ROADMAP.md` via `BRAIN.md` from `AGENTS.md`
- **shipped:** Base rules, workflows, and project knowledge path

### 2026-11-27 — Phase 1 Foundation, SQLite & Navigation Shell
- **asked:** Implement Milestones 1 and 2 of the Phase 1 MVP plan
- **decided:** Configured NativeWind v5 (`lightningcss@1.30.1` override, `metro.config.js`, `postcss.config.mjs`, `src/global.css`), built zero-bloat `src/shared/` primitives (`dbEvents`, `money`, `date`, `id`, `iconMap`), `src/db/` SQLite schema/migrations/seed, and thin Expo Router 4-tab + modal shells in `src/app/`
- **shipped:** Verified foundation with `npx tsc --noEmit` passing with zero errors; updated [phase-1-mvp-plan.md](docs/ignored-files/specs/phase-1-mvp-plan.md)
