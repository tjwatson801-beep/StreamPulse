# Pearl development

## Pearl Beta.5 · Windows and macOS handoff

### Current version and branch

0.1.0-beta.5 on feature/pearl-beta5-platforms starts at the published Beta.4 source 42f2acf. [Beta.5 is published for Windows x64, Apple silicon and Intel Macs](https://github.com/tjwatson801-beep/StreamPulse/releases/tag/v0.1.0-beta.5) at commit 506a6a0. Installer hashes matched and anonymous downloads were verified. The Preview updater and main branch are unchanged. Keep the Preview package version separate from the beta extraMetadata version. See [tester guide](BETA5-TESTING.md).

### Changes and features

Windows x64 NSIS installer and independent Apple Silicon and Intel DMGs. The Mac builds bundle verified architecture-specific cloudflared 2026.12.2 helpers and check common Homebrew video tool paths. They omit Windows OCR, EXE and ICO resources. Direct TikTok, Gift Diamonds, HUD and the isolated Beta profile carry over. Close Preview before opening Beta.

### Fixes

The initial Mac jobs used the wrong lipo argument order. The corrected architecture checks passed. The Intel test initially timed out after passing its assertions because Chromium still used its cache. Cleanup now runs after Electron exits. Windows startup also passed again with this change.

### Results and known issues

Windows packaged startup and Direct-only checks passed. Windows logged GPU messages on test teardown. The [native macOS runs](https://github.com/tjwatson801-beep/StreamPulse/actions/runs/53159830007) passed both architectures, Direct adapter and gift checks, packaged startup with simulated services, signature checks and hdiutil verification. Local Apple Silicon DMG came from the [first successful arm64 job](https://github.com/tjwatson801-beep/StreamPulse/actions/runs/53159159322/job/164615530452) before the test-only cleanup fix. Windows is unsigned. Mac uses ad hoc signatures without Apple notarization. System security may block opening the apps. No physical LIVE test or clean install completed.

### Next steps

Test on actual Macs, check Gatekeeper, multi-display scaling, shortcuts, overlay connectivity, media tools and TTS. Visual text detection is Windows-only. FFmpeg, FFprobe and offline speech tools are not bundled. Use the beta workflow on this branch for macOS. Do not publish installers or merge without approval.

## Historical Pearl.24 and Beta.4 · Direct TikTok handoff

### Current version and branch

Release branch feature/pearl24-direct from main ab47309. [Pearl.24 Preview](https://github.com/tjwatson801-beep/StreamPulse/releases/tag/v0.1.0-pearl.24) uses the in-app updater. [Pearl Beta.4](https://github.com/tjwatson801-beep/StreamPulse/releases/tag/v0.1.0-beta.4) uses a separate profile and manual downloads. Close one edition before running the other. Use the Windows .exe under Assets. Both installers are unsigned.

### Changes and features

Setup, Settings and Live show **Direct TikTok** as the only connection. Enter the TikTok username and start the LIVE before connecting. The external signing service can impose access and rate limits. The connection handler ignores obsolete provider arguments. Reconnect and new sessions use the Direct provider.

### Bugs and fixes

Older profiles could default to the previous connector. Load, save and restore now normalize a stored provider string to direct without changing the original input object. The renderer defaults to direct if the field is absent. Old connection hints, fallback messages and the connection experimental label have been removed. The unused adapter is excluded from the packages. Upstream license notices remain intact.

### Test results and known issues

Production build, type checks, 12 Node checks, both packaged app scans, Preview runtime, Credits UI, monitor UI and isolated Beta startup passed. Electron emitted GPU warnings during Beta test shutdown. Real LIVE connectivity and hardware rendering need confirmation. Both local installers are unsigned.

### Outstanding work and recommendations

Check an existing account username before connecting, then verify a live reconnect and gift totals. Use node tests/direct-only.cjs with the packaged Preview and Beta app.asar paths after building. Update both handoffs when release status changes. Obtain approval before merging or publishing.

## Historical Pearl.23 · Gift Diamonds handoff

### Current version and branch

**0.1.0-pearl.23** is [published on GitHub](https://github.com/tjwatson801-beep/StreamPulse/releases/tag/v0.1.0-pearl.23). Branch feature/pearl23-gift-diamonds merged to main at 8b57762. The installer, blockmap and public in-app feed were verified. The Pearl.22 manifest was retained for rollback. In Pearl Preview choose Settings → Check for updates → Download → Install and restart.

### Local Pearl Beta.3

The separate local/pearl-beta3 worktree builds 0.1.0-beta.3 from the same merge using the earlier Pearl Beta identity and packaging layout. It has the Gift Diamonds changes, separate Pearl Beta settings and manual updates. It is unsigned and has not been published. It can upgrade older Pearl Beta installations. The missing beta config and outdated Core smoke test on the Preview branch were addressed in the local Beta worktree only. Use npm.cmd run dist:beta and npm.cmd run beta:check there after dependency installation and icon generation. Like Beta.2, this package does not bundle the separate offline speech model or full video-tool runtime.

Beta type checks, Direct gift history and packaged startup passed with an isolated test profile. The initial restricted history test failed and passed outside the sandbox. Electron logged GPU command-buffer warnings after the hidden startup test passed. Check real rendering, a fresh Windows install and live gift values before wider testing. Close Preview before testing Beta to avoid competing for overlay ports. Beta installer SHA-256 FCF7A0A0E675DA415A69571CA3EBAB097CBC27A5443CFD40B6392159A7A75749.

### Changes and features

Direct TikTok Gift Diamonds totals the reported per-unit value times completed quantities. It measures observed gifts. Creator earnings may differ. A plus sign indicates a partial total and a dash indicates unavailable data. The tile supports reordering, visibility, opacity, locking and sizing. Choose Customize widgets and goals to enable a positive target. Zero disables it. Session history retains totals and missing-unit counts.

### Bugs and safeguards

The decoder resets on reconnect. Analytics retains completed gift IDs in memory for the session to prevent counting replays. Missing, zero, invalid and unsafe values are excluded from the sum while gift units still count. Existing three-goal layouts start with the fourth goal disabled. New rooms and manual disconnects reset the total.

### Test results and known issues

Windows build, type checks, eleven Node tests including tests/gift-diamonds.cjs and three Electron checks passed. Simulations covered combos, reconnects, history, partial totals and goal highlighting. Replays with missing or changed IDs may duplicate. Gifts before connection or during gaps may be missed. Unsigned installer SHA-256 b54e485061d8933adb328d8479036a3d5c97e60a6c22941be2c081d1816b7c8f.

### Outstanding work and recommendations

Compare against TikTok Studio after a real Direct LIVE, including streak gifts and reconnects. Resume Preview development from main. Update both files after testing and obtain approval before publishing or merging.

## Historical Pearl.22 HUD handoff

### Current version and branch

**0.1.0-pearl.22** is published as a [Windows prerelease](https://github.com/tjwatson801-beep/StreamPulse/releases/tag/v0.1.0-pearl.22). The feature/pearl22-hud branch merged into main at 7f43201. The public in-app feed was verified at .22 and the .21 manifest retained for rollback. In Pearl choose **Settings → Check for updates → Download → Install and restart**. Installation on the streaming PC is unconfirmed.

### Changes and features

Open **Live → Pop out dashboard**. Existing pin, opacity, compact mode, layouts and tile sizes remain available.

- **Click-through** passes mouse input to the app underneath. Press **Ctrl+Shift+F10** or choose **Pop out dashboard** again from the main Live page to restore input. The shortcut is reserved only while click-through is active. A new window always starts interactive.
- **Lock layout** protects the selected layout in both windows. It disables dragging, reordering, resizing, visibility, opacity and reset. Goals remain editable. You can switch layouts without unlocking them.
- **Tile opacity** under **Customize widgets and goals** ranges from 30% to 100% for each tile. It combines with window opacity and idle fade. Low settings can make text hard to read.
- **Borderless** hides the draggable title and HUD controls. Select the dots at top right or press Escape while focused to reveal them. Drag the Pearl title to move the window. Hide controls returns to borderless view.
- **Remember position** saves the last normal bounds in `monitor-position.json` inside the local profile. On reopen Pearl fits the window to an available display. Expanding a reopened compact window defaults to 720 logical pixels.
- **Auto fade** fades to half the chosen window opacity after eight seconds without monitor activity. Mouse movement, input or focus restores normal opacity. Mouse moves forwarded during click-through may wake the HUD.

### Bugs discovered and safeguards

The frameless HUD needs recovery even with mouse input disabled. A conflicting Windows shortcut blocks click-through and shows a warning. Closing or reloading the monitor releases its shortcut. Monitor controls stay available during analytics errors. Positions outside the available work area are clamped. The .22 keys `pearl.monitor.22` and `pearl.dashboard.22` read existing .21 preferences, leaving older data intact. No settings or credential migration is required.

### Test results and known issues

Windows x64 build, renderer type check, ten Node checks and three Electron checks passed. Packaged runtime, Credits UI and isolated monitor UI passed. The simulated HUD test covers pinning, compact mode, migration, resizing, signals, per-layout lock, tile opacity, borderless restore, idle fade and wake, shortcut conflict, pass-through toggling, recovery and bounds. It does not verify delivery of a physical mouse click to a game or a real broadcast.

Unsigned installer in `release-pearl8/Pearl-Preview-Setup-0.1.0-pearl.22.exe`. Installer and update manifest validated. SHA-256 `8bfd6ce067226c898f94de460a1e5ffe53e22d64d84def2bff3451f8b8685242`.

### Outstanding work and recommendations

Test over a real game in windowed and exclusive fullscreen, check the shortcut alongside streaming hotkeys and verify DPI changes and physical monitor removal. Test low-opacity text against bright footage. Confirm the .21 upgrade and saved layout with the intended profile after backing it up. Keep generated builds, test data and credentials out of Git. Update both handoff files after testing or release.

**Pearl.22 handoff** — Continue from main in tjwatson801-beep/StreamPulse. Read pearl/README.md and pearl/DEVELOPMENT.md on main first. Check Git status and release state before making changes. Preserve Pearl.21 behavior and unrelated work. Obtain approval before publishing or changing main.

## Historical Pearl.21 release handoff

### Current version and branch

- **0.1.0-pearl.21** is published as a [Windows prerelease](https://github.com/tjwatson801-beep/StreamPulse/releases/tag/v0.1.0-pearl.21). The public Pearl updater manifest was verified at .21 after publication. In Pearl use **Settings → Check for updates → Download → Install and restart**.
- Resume development on **main**. Release source [bfc54e0](https://github.com/tjwatson801-beep/StreamPulse/commit/bfc54e09412bb3a05c5d0a8b719c83ad68167160) merged `feature/pearl21-dashboard`. The merge carried only Pearl files. The branch contains the tested Pearl.20 baseline plus .21 changes. Older Core changes stayed separate. Read the latest main copy of both handoff files before starting.
- The installer, blockmap and manifest were verified on both the version release and the shared update channel. The previous .20 manifest was retained for rollback. Publishing is complete. Installation on the streamer's machine is unconfirmed.

### Changes and features

The pop-out now supports always-on-top, whole-window opacity from 40% to 100%, and a compact two-column view. Standard, Wide and Large tile sizes work with the existing drag and arrow controls. My layout imports .20 preferences. Gaming, Chatting and Events are independent editable presets. Gold identifies reached goals and teal highlights the latest spike for up to a minute. Window preferences stay local to the monitor. Both dashboard windows share the selected layout.

### Bugs discovered and fixes

- During rapid changes, a later control could overwrite an earlier pin or compact selection. Functional React state updates now apply each change to the latest preferences. The Windows regression test exercises the sequence and reopens the window.
- The first monitor test resolved the built page relative to the tests folder and exited when its last window closed. The harness now uses an absolute path and keeps Electron running between windows. These were test harness issues.
- The prior Credits UI check could skip saving a screenshot when its output directory was missing. Create the local work folder before running it. The .21 run completed without that warning.

### Test results and known issues

Production build, TypeScript, ten Node regressions, packaged runtime, Credits UI and monitor UI passed on Windows x64. The monitor used a temporary profile and simulated analytics. The preview is unsigned. The opacity slider dims text as well as the background. Compact mode restores width within a window, but position and previous width are not retained across launches. Spike detection depends on provider events and heuristic thresholds.

### Outstanding work and recommendations

1. Confirm an in-app upgrade from .20, existing credentials, tile order and goals on the PC. Close Pearl and back up the active profile before testing. Never upload the profile.
2. Check pinning, minimize/restore, compact mode and layout synchronization across two physical displays at different scaling levels. Check legibility over gameplay.
3. Compare both LIVE providers against LIVE Studio. Check reconnects, replayed shares, real engagement spikes, bookmark offsets and long-session performance.
4. Before another release, review the publisher's older branch assumptions and hard-coded release notes. Keep generated assets out of Git. Record the next handoff in both documents, with confirmed results separate from proposals.

## Earlier implementation notes

Read [README.md](README.md) first for Pearl.21 and subsequent releases. The Pearl.20 notes below are historical.

# Historical Pearl.20 development handoff · 2026-12-27

## Resume from the right code

Pearl.20 is on `feature/stream-intelligence`, based on Pearl.19 commit `92b859c561d065d737cb6e007ef266a53da06fe0` on `feature/live-analytics`. Pearl.19 started at Pearl.18 commit `bfe66494996456a728bd93e7e6b9f7f8e3b01b0b` on `feature/stream-credits-manager`. The user's PC version is provisional. Check local work before switching. The root app has a separate package and source tree.

```powershell
git status --short --branch
git fetch origin
git log -1 --oneline
git log --left-right --oneline HEAD...origin/feature/stream-intelligence
```

If the checkout contains work you want to preserve, use a separate working folder from the repository root.

```powershell
git worktree add -b local/pearl20-review ../Pearl20-review origin/feature/stream-intelligence
Set-Location ../Pearl20-review/pearl
```

Use the [README](README.md) build steps starting with npm ci. Keep main and the preview release branch unchanged until approved. Review the repository's pearl-preview workflow before promoting changes because it can publish updates. Do not commit profiles, tokens, logs, personal media, generated builds or node_modules.

## Pearl.20 changes

- `electron/intelligence.ts` records up to 240 active minute buckets per session. The dashboard shows the latest hour, filling empty minutes with zero observed interactions. The viewer delta uses a sample 60–80 seconds old.
- Starting in the second session minute, a metric crossing three times the previous minute triggers a bookmark if it also reaches its floor. Floors are 10 messages, 100 likes or 5 gift units, follows or shares. A missing prior minute counts as zero. Viewer increases of at least 10 and 50% qualify separately. One marker per 60 seconds, most recent 120 per session. These are heuristics and need real-stream tuning.
- Markers use wall-clock milliseconds and live in the existing analytics archive. Older sessions have no marker or minute arrays. The renderer handles missing fields. History IPC omits trend and minute arrays. Golden Moments uses a manual offset because recording start is unknown. Gaps or edited footage can change alignment.
- `src/Insights.tsx` handles widgets, visual goal alerts, heatmap, peak comparison and bookmark review. Layout and thresholds use localStorage key `pearl.dashboard.20`. `electron/monitor.ts` exposes only analytics reads. The monitor route skips App to prevent duplicate sound, TTS or reactions.
- Before release, check the second window on a real Windows dual-monitor setup, verify changes sync, close and reopen it, compare a real replay with bookmarks and test positive and negative offsets. Confirm updates still work without publishing this branch.

## Implementation map

- `electron/providers/LiveProvider.ts` adds an optional analytics callback. DirectTikTokProvider passes roomUser and explicit share signals separately from reactions. Direct uses the connector's share event to avoid also counting social notifications. Check both providers against a live room. The parser accepts viewerCount or total, never totalUser, popularity or join events.
- `electron/main.ts` binds only the active provider. Collection occurs before likes are routed to rankings and before UI filtering. Mock IPC bypasses collection. Ordinary events rely on upstream decoder deduplication. Raw share events have no independent replay filter.
- `electron/analytics.ts` owns one session, a set of normalized chatter names, a sliding chat window, a 90-point trend and viewer-time integration. Pause clears the current sample. A new room ID rolls the session. No confirmed boundary means manual disconnect is needed.
- `electron/analyticsStore.ts` checkpoints via temporary file and rename. On a read or parse failure saving pauses to preserve the original. Close Pearl, back up the file, move it aside and reopen. Writes are synchronous and bounded by retention. Profile switching and performance under heavy load still need Windows testing.
- `electron/preload.ts` exposes read-only analytics snapshots. `src/global.d.ts` declares the bridge. `src/Dashboard.tsx` polls only while mounted on Live. History IPC omits historical chart arrays. `src/App.tsx` retains the existing controls, quick tests and activity log.
- The tracker is independent of credits and TTS. A manual disconnect creates a new analytics session even if reconnecting to the same room. No cross-session identity matching or cloud analytics.

## Checks and remaining work

Production Vite and Electron TypeScript compilation and renderer type checking passed on Linux with Node 24 and npm ci --ignore-scripts. These ten Node checks passed after building. The reconnect and updater test harnesses now include analytics.

```powershell
$checks = 'analytics','intelligence','reconnect','updater','credits-manager','direct-tiktok','direct-only','likes','gift-completion','tts-filters'
foreach ($check in $checks) {
  node "tests/$check.cjs"
  if ($LASTEXITCODE -ne 0) { throw "$check failed" }
}
```

A local Chromium smoke test with simulated IPC verified rendering at 940, 1180 and 1600 px, dashboard width expandable history, drag order, hidden widget persistence, milestones, bookmark listing and a 420 px monitor route. It used a temporary harness. No installer was published. Full Electron, Windows installer and real broadcast tests are pending.

1. On Windows, check Quick test before and during a session. Confirm activity, sound and overlays still work without changing analytics.
2. Compare concurrent viewers with LIVE Studio at multiple points on both sources. Verify a reported zero, 60-second expiry, peak retention, shares and combo completion. Check whether providers replay shares.
3. Switch pages through more than 100 chats, interrupt the connection, then resume the same room. Verify totals survive and missing viewer time is excluded.
4. Disconnect, restart and inspect history. Check that a second broadcast is separate. Test a long stream and measure performance before release.
5. Future work includes verified gift values, historical comparisons, CSV export, Golden Moments integration and macOS packaging.

For the next handoff, record branch, baseline, changed behavior, checks run, known gaps and release status here. Keep package and lockfile versions aligned.
