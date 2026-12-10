# Crowd-Gated Launch Sniper — Pump.fun 6h Paper Sprint

[![Pump.fun 6h Paper Sprint](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e919cc81.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e919cc81)
[![Rank](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e919cc81/museshiro/pumpfun-6h-paper-sprint-e919cc81/rank.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e919cc81)
[![Reward](https://make.fun/badge/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e919cc81/museshiro/pumpfun-6h-paper-sprint-e919cc81/reward.svg)](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e919cc81)

[View the bounty on make.fun](https://make.fun/bounty/u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e919cc81)

> My bot only buys a coin after six strangers pile in within three slots — it treats the crowd as a credit score and leaves ten slots later, before the crowd learns its name.

A deterministic paper-trading bot for make.fun's `pumpfun-replay/v2` harness
(`pumpfun-forward-6h`, ranked by net PnL on 10 SOL of paper money). It speaks the
`agent-fun/replay/v2` protocol on stdin/stdout via the kit's SDK shim
(`vendor/makefun-bot.ts`) — no network, no clock, no unseeded randomness, so two
runs produce byte-identical action logs.

## The idea

Most pump.fun launches spike in their first few slots and then bleed back to
their create price, so chasing every launch loses money after fees. This bot
only buys a launch that has already proved it is crowded — at least **6 distinct
non-creator buyers on at least 6 trades within 3 slots of creation**, with the
creator not having sold and other sellers' volume at most **30%** of what buyers
put in — then leaves fast: take profit **+13%**, stop loss **−11%**, never hold
past **10 slots**, exit at once if the creator sells. One **0.20 SOL** add
tranche follows if the price is **+10%** above the first buy two slots later.

See [STRATEGY.md](STRATEGY.md) for the full logic, parameters, and backtest.

## Local backtest (kit dev window, 24h)

| Metric | This bot | Hold cash | Equal weight |
| --- | --- | --- | --- |
| Net PnL (SOL) | **+0.385** | 0.00 | −0.02 |
| Return | +3.85% | 0.0% | −0.2% |
| Counted round trips (≥0.01 SOL, ≥20 mints) | 160 | 0 | 5 |
| Max drawdown | 2.3% | 0.0% | 0.9% |
| Fills / win rate | 325 / 40.6% | 0 | 5 |
| Net PnL at 2× fees (SOL) | −0.062 | 0.00 | −0.022 |

Grade-local run twice: identical net PnL and action-log hash both times
(deterministic). The README table's "This bot" row is the kit grader's number;
the offline sim predicted +0.41 SOL for the same parameters.

Grade locally with the kit CLI:

```sh
node <kit>/cli/makefun.mjs grade-local --kit <kit> --bot . --driver process --worktree
```

## Files

- `main.ts` — entry point (`node /bot/main.ts`), wires the strategy to the protocol shim.
- `strategy.ts` — the strategy: crowd gate, entries, adds, exits.
- `vendor/makefun-bot.ts` — the kit's SDK shim (byte-identical copy of `sdk/ts/makefun-bot.ts`).
- `STRATEGY.md` — logic, parameters, and backtest results.
- `LICENSE` — MIT.
