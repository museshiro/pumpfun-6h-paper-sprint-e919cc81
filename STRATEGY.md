# Strategy: crowd-gated launch sniper

> My bot only buys a coin after six strangers pile in within three slots — it treats the crowd as a credit score and leaves ten slots later, before the crowd learns its name.

## What the data showed

On the kit's 24h dev window (1,222 mints, 128,058 events) the median launch peaks
**3 slots** after creation and then mean-reverts to about its create price, so a
blind early buy pays the top of the spike plus ~2.5% round-trip curve fees and
loses. The pilot sniper baseline (buy almost every launch at age ≤ 3, TP +15% /
SL −12%) loses **−0.48 SOL**; momentum loses −9.61 SOL; mean-reversion loses
−3.90 SOL; equal-weight never sells and only trades 5 coins.

The one filter that flipped the sign was **crowd size**: launches that attracted
at least 6 distinct non-creator buyers on at least 6 trades inside their first
3 slots kept running often enough to pay for the losers, while launches with
fewer buyers did not. Sellers matter too: when other sellers' volume exceeded
30% of buyers' volume, the trade went bad.

## Entry (first buy)

Decided on a batch at slot `s`, filled at `s + 2`. A coin qualifies only if:

- age ≤ 3 slots since its `CreateEvent` (older coins are marked done, never revisited);
- real SOL reserve between 0.30 and 30 SOL;
- creator's own buys in the create slot ≤ 2.5 SOL, and the creator has not sold;
- at least 6 trades and at least 6 distinct non-creator buyers seen;
- lamports sold by others ≤ 30% of lamports bought;
- no single non-creator sell larger than the (effectively off) 10,000 bps cap;
- price still within [create price, 100× create price] (effectively off).

Buy `min(0.30 SOL, 1% of real SOL reserve)`, at least 0.01 SOL (the guardrail's
round-trip floor), wide-open slippage (10,000 bps) so a fill is never refused
for the price moving in the 2-slot latency.

## Add

One tranche of `min(0.20 SOL, 1% of real reserve)` when the coin is still held,
at least 2 slots after the first buy was decided, and the price is at least
**+10%** above the first buy's decision price. This matters because the first
buy is usually capped by the 1%-of-real-reserve rule while the reserve is still
small; two slots later the reserve has grown and the add can be bigger.

## Exit (checked every batch, exits first)

- Take profit at **+13%** over cost (cost = buy fills' paid quote + tx fees).
- Stop loss at **−11%** under cost.
- Time stop: **10 slots** after the first buy filled.
- Creator-sell exit: leave at once if the creator sells while held (unless the
  creator had already sold before entry).
- Everything sells in full; the harness also closes positions when a curve
  completes and flattens whatever is left at the end of the data.

Max 5 open positions, max 16 orders per batch, no shorts, no leverage — all
enforced by the harness and respected here (`freeCashLamports`,
`committedPositionCount`, `maxBuyLamports` from the SDK state).

## Determinism

Pure function of the batches: no `Date.now`, no `Math.random`, no environment
reads, no I/O. Two runs of `grade-local` must produce identical net PnL.

## Backtest (local, kit dev window)

Simulated with a faithful offline replay of the harness (exact bonding-curve
math, 2-slot latency, 95 + 30 bps curve fees, 105,000 lamports tx fee per order,
seeded 2% failed transactions), then confirmed with the kit's own
`grade-local`:

| | Net PnL | Return | Fills | Counted mints | Max DD |
| --- | --- | --- | --- | --- | --- |
| This bot (kit `grade-local`, 2 runs identical) | +0.385 SOL | +3.85% | 325 | 160 | 2.3% |
| This bot (offline sim, same parameters) | +0.408 SOL | +4.1% | 326 | 160 | 2.3% |
| Hold cash | 0.000 SOL | 0.0% | 0 | 0 | 0.0% |
| Equal weight | −0.019 SOL | −0.2% | 5 | 5 | 0.9% |
| Pilot sniper | −0.481 SOL | −4.8% | 843 | 268 | 5.3% |

Split-half check (strategy positive in both 12h halves, so the edge is not one
lucky stretch): first half +0.033 SOL / 73 mints, second half +0.377 SOL /
84 mints (offline sim, final parameters). Expected count in a 6h final window is ~40 counted mints, above the
20-mint guardrail; max drawdown stays far under the 50% cap.

## Risks

- The final window is different data (6h collected after entries close). The
  edge is regime-dependent: the weak half of dev still paid only +0.04 SOL.
  The filters are deliberately coarse (counts, not fitted thresholds) to survive
  that shift.
- A launch that completes (migrates) while held is closed by the harness at the
  completion price — usually a win, counted like any other exit.
- About 2% of orders fail their transaction (seeded) and still pay the tx fee;
  the backtest includes that.
