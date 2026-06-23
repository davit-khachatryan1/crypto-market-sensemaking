# Env Audit

Audit environment-variable usage for this Vite app.

Check:

- Every `VITE_` key in `.env.example` has a corresponding typed entry in `src/vite-env.d.ts`.
- Every runtime env value is read through `src/config/env.ts`.
- `src/api/coinGecko.ts` does not hard-code configurable CoinGecko request values.
- `.gitignore` ignores real `.env` files while keeping `.env.example` trackable.
- Docs in `README.md` match the actual env keys and defaults.

Remember that Vite exposes `VITE_` variables to the browser, so never recommend putting private API keys or secrets there.
