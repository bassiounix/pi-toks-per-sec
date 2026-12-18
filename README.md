# pi-toks-per-sec

Pi extension that shows generation speed (tok/s) in the status bar, live during streaming.

## Install

Drop `toks-per-sec.ts` into `~/.pi/agent/extensions/` (or `.pi/extensions/` in a project), then `/reload` in pi.

```
~/.pi/agent/extensions/toks-per-sec.ts
```

## What you get

- **During streaming:** live estimate updated on each stream delta, shown with a `~` prefix (providers only report usage at the end, so mid-stream numbers are estimated from streamed chars at ~4 chars/token).
- **After each reply:** exact number from the provider's reported usage.

## License

MIT
