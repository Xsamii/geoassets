# SRC-14 — Multiple local Claude subagents

Recorded 20 December 2026 (Africa/Cairo), from the user's message:

> ازاي اقدر اخليك تستخدك كلود ك sub agent للتنفيذ عايزك تستخدك كذا sub agent

This explicitly authorizes using multiple Claude subagents for the already approved implementation. It supersedes SRC-13's single-delegate restriction and the former no-extra-agents handoff text. Existing G3 approval and R0.1 including search remain unchanged. It does not authorize scope/test reductions, remote control, remote execution, production deployment, paid infrastructure, permission bypass or recursive/unbounded delegation.

Prepared arrangement: one local Claude coordinator and at most three specialized workers, `geo-backend`, `geo-frontend`, and `geo-qa`, with disjoint write ownership and serialized integration/test runs. This arrangement is newly configured; historical two-agent estimates do not measure or guarantee its duration or cost. The 16-hour target remains unsupported by existing forecasts.

The present execution network allows only its configured domains; `api.anthropic.com` is not included. Subagent configuration does not grant network access. No Claude implementation or successful subagent launch is claimed until actually observed. No attempt to bypass the network policy is authorized.
