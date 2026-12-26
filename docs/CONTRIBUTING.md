# Contributing & Hackathon Git Workflow

This document defines the collaboration workflow for **Laukik Rathod (Team Leader)** and **Aayush Deshpande (Team Member)** on the Hyperlearning hackathon repository.

---

## 1. Repository & Remote Policy

- **`hyperlearning` remote:** `https://github.com/Laukikrathod2007/Hyperlearning-hackathon.git` — all hackathon PRs and pushes go here.
- **`origin` remote:** Preserved untouched for historical reference. Never rewrite published history or force-push `main`.
- **Secrets Policy:** Never commit `.env` files, API keys, OAuth secrets, tokens, or personal credentials. Only commit template files like `backend/.env.example`.

---

## 2. Branch Naming

Create a feature branch from `main` for every substantial task:

- `feat/<short-description>` — new features or backend integrations
- `fix/<short-description>` — bug fixes, security fixes, or config issues
- `test/<short-description>` — unit/integration test suites
- `refactor/<short-description>` — code cleanup or bundle optimization
- `docs/<short-description>` — documentation updates
- `chore/<short-description>` — CI, tooling, or deployment config

---

## 3. Conventional Commit Messages

- `feat:` new functionality
- `fix:` bug or configuration fix
- `test:` automated tests
- `refactor:` code improvement without behavior change
- `docs:` documentation updates
- `style:` formatting/UI styling
- `chore:` tooling, build, or deployment setup

Never create empty commits, artificial line edits, or fake historical commits.

---

## 4. Pull Request & Review Rules

1. One logical, independently testable task per branch/PR.
2. Target branch is `main` on `hyperlearning`.
3. Before opening/merging a PR:
   - Run `npm run build` (must exit 0).
   - Run `python -m py_compile backend/main.py backend/services/*.py` (must exit 0).
   - Run `pytest` / `vitest` once configured.
   - Review `git diff` to ensure no unrelated changes or secrets are included.
4. Keep commits under the **actual contributor's Git identity** (`user.name` / `user.email`). Never impersonate a teammate.
5. Substantial changes should be reviewed by the other teammate on GitHub before merging.
6. Update [DEVELOPMENT_LOG.md](../DEVELOPMENT_LOG.md) and [docs/TEAM_CONTRIBUTIONS.md](TEAM_CONTRIBUTIONS.md) with truthful commit hashes and status after each task.
