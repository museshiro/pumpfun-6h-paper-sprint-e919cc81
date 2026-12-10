// Crowd-gated launch sniper for the Pump.fun 6h Paper Sprint
// (make.fun competition u-bryanphan-pump-fun-6h-paper-sprint-free-entry-e919cc81).
//
// Run by the grader as `node /bot/main.ts`; the strategy lives in strategy.ts, the
// protocol in the vendored SDK shim (vendor/makefun-bot.ts, a byte-identical copy of
// the kit's sdk/ts/makefun-bot.ts). The bot speaks agent-fun/replay/v2 on
// stdin/stdout: one reply per batch, deterministic, no clock, no randomness, no I/O.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

const strategy = createStrategy(DEFAULT_PARAMS);

await runBot({
  onBatch: (state, batch) => strategy.onBatch(state, batch),
});
