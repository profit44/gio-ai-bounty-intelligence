# Repository preparation
- Local git repo: `/workspace/gio-bounty-intel` (commits on `main`). **No remote yet**: creating a public GitHub repo needs the owner's approval and account.
- Suggested name: `gio-ai-bounty-intelligence`, public, MIT licence (`LICENSE` included).
- Excluded by `.gitignore`: `node_modules`, `.next`, `.env*`, `artifacts`, `cache`, `test-results`, `research/` (third-party clones).
- Before pushing: run `git grep -nE "PRIVATE_KEY=0x|sk-|ghp_"` and expect no matches. Check that `contracts/.env` is untracked.
- To push after approval: `git remote add origin git@github.com:<owner>/gio-ai-bounty-intelligence.git && git push -u origin main`
- Third-party credit: TapeOut contract addresses and selectors come from TapeKit (MIT, © 2026 TapeOutProtocol).
