# Decisions (ADR-lite)

One line per hard-to-reverse decision. Oldest first. If a decision changes,
add a new line noting the change and why — don't edit history away.

- 2026-07-24 — All EVM contracts on Hedera testnet (single-chain MVP).
- 2026-07-24 — Protected Agent Wallet (`AgentVault`) is a real Safe{Core}
  smart account, 2-of-2 (agent signer + AEGIS co-signer) — not a mock vault
  kept "for later." See `docs/AEGIS_ARCHITECTURE.md` §3.3, §8.
- 2026-07-24 — The Graph indexes `PolicyRegistry` + Safe execution + Decision
  Receipt events; the dashboard and audit log read from the subgraph, not raw
  RPC logs. Promoted from stretch to core. See
  `docs/AEGIS_ARCHITECTURE.md` §5.3.
- 2026-07-24 — AEGIS creates the AI agent itself, built on Hedera, as part of
  onboarding in this version — the user does not need to already have one.
  Connecting a user's own external agent ("bring your own agent") is a
  roadmap item, out of scope now. See `docs/AEGIS_ARCHITECTURE.md` §1.
- 2026-07-24 — Supersedes the 2-of-2 line above: the Protected Agent Wallet
  is Safe 2-of-3 (agent signer + AEGIS co-signer + recovery guardian), not
  plain 2-of-2. The guardian never signs routine transactions — only
  break-glass recovery if the agent signer or AEGIS co-signer is stuck. See
  `docs/AEGIS_ARCHITECTURE.md` §3.3, §9.3.
- 2026-07-24 — Supersedes the "AEGIS creates the AI agent itself" line above
  and `docs/AEGIS_ARCHITECTURE.md` §1/§3.2/§14: the user connects an agent
  they already run. AEGIS never provisions or hosts the agent — "bring your
  own agent" is not a roadmap item anymore, it is the only flow. Registration
  now collects name, type, description and declared capabilities, not an
  endpoint or a signer. Protected wallet creation is dropped from the
  onboarding wizard entirely — the backend provisions the Safe after
  activation, with no dedicated UI step. `docs/AEGIS_ARCHITECTURE.md` still
  describes the old flow and needs a rewrite pass to match; not done here.
- 2026-07-25 — The operator can deliberately reveal the AEGIS co-signer
  private key from the agent's Settings tab. This is a supported flow, not an
  incident: it is exactly the exposure `AEGIS_ARCHITECTURE.md` §2.5
  anticipates, so it moves the agent to `compromised` and permanently ends
  its protection — a new agent must be connected to restore it. Gated by a
  three-step dialog (consequences → 2FA + typed agent name → key). The 2FA
  field is wired in the UI but **not verified**; the backend must enforce it
  in `POST /agents/:id/reveal-key` before this ships.
- 2026-07-25 — Auditing, operations and system screens (ex-S14/S16, S18–S22)
  are dropped from the front-end scope: they are backend surfaces that need
  no UI. The dashboard's activity table plus the agent's Logs tab are the
  only audit surfaces; there is no per-receipt drill-down.