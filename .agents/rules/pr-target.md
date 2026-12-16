# Pull Request Target Rule

When creating a Pull Request (`create PR`, `create a PR`, etc.):

- **Always target `upstream/main`** (`amoghphadnis/NGO-APP`, base branch `main`) instead of the `origin` fork (`sapyati/NGO-APP`).
- Push the feature/fix branch to `origin` (`sapyati/<branch>`), then open the PR from `sapyati:<branch>` into `amoghphadnis/NGO-APP` (`main`).
- Never target `sapyati/NGO-APP:main` as the PR base unless explicitly instructed otherwise.
