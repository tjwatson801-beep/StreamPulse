# Pearl Preview · Midnight

This folder builds the Pearl desktop app. The repository root also contains an independent StreamPulse Core project. Run Pearl commands inside `pearl/`. Check [package.json](package.json) for the version and [DEVELOPMENT.md](DEVELOPMENT.md) for the analytics implementation history.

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

## Pearl.21 · PC and phone handoff

**Start here.** Read this file on the feature branch before planning or editing. The PC and phone chats may have different histories. Check the branch and package version first. If you see Pearl.20 at the top, ask for the current README or branch link. Use [DEVELOPMENT.md](DEVELOPMENT.md) for the earlier analytics design and test plan.

| Checkpoint | Source | Status |
| --- | --- | --- |
| Pearl.19 | `feature/live-analytics` at `92b859c` | Added live analytics and session history. Built on Windows. |
| Pearl.20 | `feature/stream-intelligence` at `da79513` | Added movable tiles, pop-out, goals, heatmap and Golden Moments bookmarks. Published to the Pearl update channel. |
| Pearl.21 | `feature/pearl21-dashboard` | Windows preview based on Pearl.20. Merged to main and published through the in-app channel. |

### What changed and how to try it

The streamer liked rearranging tiles in the pop-out. Keep drag and drop and the arrow controls working in both windows. Open **Live → Pop out dashboard**.

1. **Always on top** pins just the monitor. Toggle again to unpin.
2. **Tile sizes** are under **Customize widgets and goals**. Standard uses one cell, Wide spans two columns, and Large spans two columns and two rows with a bigger value. These are discrete sizes.
3. **Layouts** switch between My layout, Gaming, Chatting and Events. Each saves its own tile order, visibility, sizes and goals automatically. Both windows share the active selection. Reset selected layout clears only that selection to the standard grid and default goals.
4. **Opacity** ranges from 40% to 100% in 5% steps. It affects the entire pop-out, including text. Use 100% for maximum contrast.
5. **Color cues** use gold for a reached goal and teal for the latest engagement spike for up to 60 seconds while online. Text identifies each event. Spike color takes priority when both apply. No alert audio is triggered.
6. **Compact mode** narrows the monitor to 354 logical pixels and hides the trend, heatmap and history. The two-column grid still honors large tiles. Toggle off to restore the previous width in the current window. The main dashboard stays full.

### Implementation and compatibility

- `src/Insights.tsx` reads the Pearl.20 layout into My layout until the first Pearl.21 layout change. It leaves `pearl.dashboard.20` intact. The new library uses `pearl.dashboard.21` and browser storage events. Changes made in Pearl.21 do not sync back to Pearl.20.
- `src/Dashboard.tsx`, `src/main.tsx` and `src/dashboard.css` handle monitor controls and compact rendering. Pin, opacity and compact mode persist in `pearl.monitor.21`. Window position and previous width are not saved across launches.
- `electron/main.ts`, `electron/monitor.ts`, `electron/monitorWindow.ts` and `src/global.d.ts` connect the isolated monitor to native window controls. Only the current monitor may change its appearance. Analytics remain read-only. No second provider, sound or TTS pipeline is started.
- Existing settings, credentials, analytics and credits formats are unchanged. Never commit profiles, logs, tokens, personal media or generated installers. Existing PC checkouts have uncommitted work. Inspect `git status --short --branch` and `git worktree list` first. Use a separate worktree and preserve local changes.

### Verification and next steps

Windows x64, Node 24.22.1. Production build and renderer type check passed. All ten Node tests passed (analytics, intelligence, reconnect, updater, credits-manager, direct-tiktok, legacy adapter, likes, gift-completion, tts-filters). Packaged runtime, Credits UI and monitor UI passed. The installer was built with publishing disabled, then validated separately. No live profile was used for the monitor test.

- Installer SHA-256 `b56bffb255ff420e4152d6ff75c4ddcce7b6a3e86a9b575f0a4b28eca53e3675`. Unsigned Windows preview. The installer has not been run against a live profile.
- Release record for [Pearl.21](https://github.com/tjwatson801-beep/StreamPulse/releases/tag/v0.1.0-pearl.21) and [current updater manifest](https://github.com/tjwatson801-beep/StreamPulse/releases/download/pearl-preview-updates/pearl.yml). Check the feed for the currently offered version. Source integration starts at main `0a3129b` with only the tested Pearl folder. Older unrelated Core changes and the legacy branch workflow stay on their original branches.

- A rapid pin, compact and opacity sequence initially lost the pin choice. Functional state updates fixed it. The monitor test covers this sequence, Pearl.20 migration, saved sizes, layout switching, goal and spike cues, narrow width and reopening.
- Next, test on two physical monitors with different Windows scaling. Check dragging and layout sync in both directions, minimizing the main app, opacity against gameplay, and following a real broadcast on both providers. Compare spikes and replay offsets against LIVE Studio. This pass used simulated activity.
- Use the Pearl in-app updater for approved releases to avoid keeping separate installer downloads. The updater may still use temporary space. Do not publish, change the shared feed, or merge into main without explicit approval. The legacy workflow on the earlier branch targets `feature/stream-credits-manager` and the publisher has older release notes. Review both before any release.
- For the next PC or phone session, update this section with the branch, baseline, decisions, files changed, checks and failures, remaining questions and release status. Keep proposed features separate from completed work.

### Historical Pearl.21 prompt

> Continue Pearl development in tjwatson801-beep/StreamPulse. Read pearl/README.md on main first, then pearl/DEVELOPMENT.md for background. Confirm the latest version, branch and release status. Preserve local work, settings and credentials. Work in pearl/ and keep Core separate. Update the README handoff before finishing. Ask before publishing a future version or changing main.

## Pearl.20 · Stream intelligence

On **Live**, choose **Customize widgets and goals**. Drag the statistic cards or use the arrows, toggle visibility and select a tile size. Reset selected layout restores the standard grid and goals. Preferences are saved locally and shared across the dashboard windows.

**Pop out dashboard** opens a second window you can move to another display. Closing it leaves collection running. The second window uses a read-only analytics bridge. Goal alerts appear on the dashboards for peak viewers, likes and follows. Set a threshold to zero to disable it. These are visual alerts only.

The viewer change compares the current reading to a sample about a minute ago. A missing comparison stays blank. The heatmap shows up to 60 minutes of observed interactions. Dark tiles may also mean a connection gap. Likes can dominate the count. Peak comparison uses the previous saved session, which may be a different account.

**Golden Moments → Automatic LIVE bookmarks** lists detected spikes by session. Open it again or choose Refresh bookmarks for new activity. Import the matching recording and enter the offset before jumping to a marker. For example, enter 90 if Pearl connected 90 seconds after recording started, or -30 if recording started 30 seconds after Pearl connected. Jump moves the preview playhead only. Review the lead-in before setting clip boundaries. No video is recorded or exported automatically.

## Live analytics

Open **Live** and click **Connect LIVE**. Direct TikTok starts tracking when connected. The dashboard refreshes every second and collection continues on other pages.

| Reading | Interpretation |
| --- | --- |
| Viewers now and peak | Latest and highest concurrent counts supplied by the connection. A dash means unavailable. Zero is a valid count. |
| Average viewers | Each count is weighted by how long it was current, up to 60 seconds. Coverage shows the total measured time. |
| Trend | Latest sample per ten-second interval over roughly 15 minutes. Hover over a point for its time and value. |
| Messages and unique chatters | Session chat events and distinct normalized handles seen in chat. Chat pace counts messages in the trailing 60 seconds. |
| Likes, follows and shares | Observed like increments, follow events and explicit share events. Zero can mean no events were delivered. |
| Gift units | Quantities from completed gifts and combos. No payout, diamond balance or monetary estimate is inferred. |

The timer measures elapsed session time from connection, including reconnect gaps once resumed. Quick tests leave analytics unchanged. The provider can omit events, especially when joining midstream. Compare with LIVE Studio before relying on totals.

**Session history** expands beneath the chart. Manual disconnect, confirmed stream end, closing Pearl or a different confirmed room finishes a session. Automatic reconnects preserve the session. If the provider misses a stream boundary, disconnect and reconnect between broadcasts. Credits controls affect credits independently.

Up to 30 aggregate sessions are kept locally in `live-analytics.json` under the active Electron userData directory (normally `%APPDATA%\\Pearl Preview` on Windows). Pearl checkpoints every 30 seconds. After a crash the last checkpoint appears in history. The in-memory set of chatter handles is discarded at session end. This file stores no handles, chat text or credentials. To clear analytics, close Pearl and move that file out of the profile. Settings and credits use separate files.

## Windows development

From a clean checkout with Node.js 24 and npm installed, run in PowerShell from the repository root.

```powershell
Set-Location pearl
npm.cmd ci
npx.cmd electron scripts/render-pearl-icon.cjs
npm.cmd run build
npx.cmd tsc --noEmit
node tests/analytics.cjs
node tests/intelligence.cjs
npx.cmd electron tests/monitor-ui.cjs
npm.cmd run dev
```

Close the running preview before launching another copy. Development and installed previews can share settings. Back up your profile before testing. The existing app ID is `com.pearl.preview`. Keep the parent resources folder for OCR, transcription and tunneling.

For a local Windows installer after rendering the icon and checking resources, run `npm.cmd run dist:win -- --publish never`. The configured output directory is still `release-pearl8`. Read the installer filename to identify its version. macOS packaging remains pending.

## Stream Credits Manager

Open Credits Manager in the sidebar. Collection starts when a LIVE connects. Confirmed room IDs separate broadcasts; reconnecting retains the current session. With no reported room boundary, use End collection and Start new livestream between broadcasts. Each saved livestream has its own title, viewers, ordering and exclusions in stream-credits.json, separate from settings backups. Completed gift units, observed chat/likes, new follows and explicit Super Fan entries are tracked. No full follower roster, gift coin value or inferred TikTok status is claimed. Supporters use the editor order; this is not TikTok's monetary leaderboard.

Edit names and sections, add viewers manually, move them up/down, exclude them or remove them. Removal stays effective against later events; re-add the username to restore it. Play/pause/restart and fullscreen control the preview. Save HTML outro creates a standalone animation snapshot for a browser or compatible local browser source, ending with xGOLDx / STAY GOLDEN. This does not encode an MP4.
