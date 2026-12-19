/**
 * Shows generation speed (tok/s) in the footer status bar.
 *
 * Live during streaming: message_update gives per-chunk deltas, so we estimate
 * streamed output from them (chars/4) and divide by elapsed time. Providers that
 * report cumulative usage mid-stream override the estimate.
 * Final number at message_end uses the authoritative usage.output.
 */

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default function (pi: ExtensionAPI) {
  let startMs = 0; // generation start for the in-flight assistant message
  let streamedChars = 0; // generated chars accumulated this message (delta estimate)

  const fmt = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1) + "k" : n.toFixed(0));

  pi.on("message_start", async (event) => {
    if (event.message.role === "assistant") {
      startMs = Date.now();
      streamedChars = 0;
    }
  });

  pi.on("message_update", async (event, ctx) => {
    if (!startMs) return;
    const a = event.assistantMessageEvent;
    if (a.type === "text_delta" || a.type === "thinking_delta" || a.type === "toolcall_delta")
      streamedChars += a.delta.length;

    const usage = event.message.usage?.output || 0; // provider cumulative, often 0 mid-stream
    const tokens = usage || streamedChars / 4;
    const seconds = (Date.now() - startMs) / 1000;
    if (tokens > 0 && seconds > 0) ctx.ui.setStatus("_toks", ctx.ui.theme.fg("accent", `${fmt(tokens / seconds)} tok/s`));
  });

  pi.on("message_end", async (event, ctx) => {
    if (event.message.role !== "assistant" || !startMs) return;
    const seconds = (Date.now() - startMs) / 1000;
    const out = event.message.usage?.output || streamedChars / 4;
    startMs = 0;
    streamedChars = 0;
    if (seconds > 0 && out > 0) ctx.ui.setStatus("_toks", ctx.ui.theme.fg("accent", `${fmt(out / seconds)} tok/s`));
  });

  // Earliest event with ctx: register the slot first so mine is the first
  // registration in the load-order bar (and first in the sorted footer).
  pi.on("session_start", async (_e, ctx) => {
    ctx.ui.setStatus("_toks", ctx.ui.theme.fg("accent", "– tok/s"));
  });
}
