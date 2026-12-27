# Pearl development handoff · 2026-12-27

## Resume from the right code

Pearl.19 is a development build on `feature/live-analytics`. It starts at Pearl.18 commit `bfe66494996456a728bd93e7e6b9f7f8e3b01b0b` on `feature/stream-credits-manager`. The user's PC version is provisional. Check local work before switching. The root app has a separate package and source tree.

```powershell
git status --short --branch
git fetch origin
git log -1 --oneline
git log --left-right --oneline HEAD...origin/feature/live-analytics
```

If the checkout contains work you want to preserve, use a separate working folder from the repository root.

```powershell
git worktree add -b local/pearl19-review ../Pearl19-review origin/feature/live-analytics
Set-Location ../Pearl19-review/pearl
```

Use the [README](README.md) build steps starting with npm ci. Keep main and the preview release branch unchanged until approved. Review the repository's pearl-preview workflow before promoting changes because it can publish updates. Do not commit profiles, tokens, logs, personal media, generated builds or node_modules.

## Implementation map

- `electron/providers/LiveProvider.ts` adds an optional analytics callback. DirectTikTokProvider and TikFinityProvider pass roomUser and explicit share signals separately from reactions. Direct uses the connector's share event to avoid also counting social notifications. Check both providers against a live room. The parser accepts viewerCount or total, never totalUser, popularity or join events.
- `electron/main.ts` binds only the active provider. Collection occurs before likes are routed to rankings and before UI filtering. Mock IPC bypasses collection. Ordinary events rely on upstream decoder deduplication. Raw share events have no independent replay filter.
- `electron/analytics.ts` owns one session, a set of normalized chatter names, a sliding chat window, a 90-point trend and viewer-time integration. Pause clears the current sample. A new room ID rolls the session. No confirmed boundary means manual disconnect is needed.
- `electron/analyticsStore.ts` checkpoints via temporary file and rename. On a read or parse failure saving pauses to preserve the original. Close Pearl, back up the file, move it aside and reopen. Writes are synchronous and bounded by retention. Profile switching and performance under heavy load still need Windows testing.
- `electron/preload.ts` exposes read-only analytics snapshots. `src/global.d.ts` declares the bridge. `src/Dashboard.tsx` polls only while mounted on Live. History IPC omits historical chart arrays. `src/App.tsx` retains the existing controls, quick tests and activity log.
- The tracker is independent of credits and TTS. A manual disconnect creates a new analytics session even if reconnecting to the same room. No cross-session identity matching or cloud analytics.

## Checks and remaining work

Production Vite and Electron TypeScript compilation and renderer type checking passed on Linux with Node 24 and npm ci --ignore-scripts. These nine Node checks passed after building. The reconnect and updater test harnesses now include analytics.

```powershell
$checks = 'analytics','reconnect','updater','credits-manager','direct-tiktok','tikfinity','likes','gift-completion','tts-filters'
foreach ($check in $checks) {
  node "tests/$check.cjs"
  if ($LASTEXITCODE -ne 0) { throw "$check failed" }
}
```

A local Chromium smoke test with simulated IPC verified rendering at 940, 1180 and 1600 px, dashboard width and expandable history. It used a temporary harness. No installer was published. Full Electron, Windows installer and real broadcast tests are pending.

1. On Windows, check Quick test before and during a session. Confirm activity, sound and overlays still work without changing analytics.
2. Compare concurrent viewers with LIVE Studio at multiple points on both sources. Verify a reported zero, 60-second expiry, peak retention, shares and combo completion. Check whether providers replay shares.
3. Switch pages through more than 100 chats, interrupt the connection, then resume the same room. Verify totals survive and missing viewer time is excluded.
4. Disconnect, restart and inspect history. Check that a second broadcast is separate. Test a long stream and measure performance before release.
5. Future work includes verified gift values, historical comparisons, CSV export, Golden Moments integration and macOS packaging.

For the next handoff, record branch, baseline, changed behavior, checks run, known gaps and release status here. Keep package and lockfile versions aligned.
