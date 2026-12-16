# Branch & Pull Request Workflow Rule

Always work directly against `amoghphadnis/NGO-APP` (`origin`) without using a fork:

- **Creating a branch**: Fetch `origin` (`git fetch origin`) and create new branches from `origin/main`.
- **Creating a Pull Request (`create PR`, `create a PR`, etc.)**:
  - Push the branch directly to `origin` (`amoghphadnis/NGO-APP`).
  - Open the PR on `amoghphadnis/NGO-APP` with base `main` and head `<branch>`.
  - Never create or target a personal fork unless explicitly instructed otherwise.
