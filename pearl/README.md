# Pearl Preview · Midnight

This folder builds the Pearl desktop app. The repository root also contains an independent StreamPulse Core project. Run Pearl commands inside `pearl/`. Check [package.json](package.json) for the version and [DEVELOPMENT.md](DEVELOPMENT.md) for the latest handoff, tests and release precautions.

## Pearl.20 · Stream intelligence

On **Live**, choose **Customize widgets and goals**. Drag the statistic cards or use the arrows, toggle visibility and choose Widen or Compact. Reset dashboard restores the default layout and goals. Preferences are saved locally and shared across the dashboard windows.

**Pop out dashboard** opens a second window you can move to another display. Closing it leaves collection running. The second window uses a read-only analytics bridge. Goal alerts appear on the dashboards for peak viewers, likes and follows. Set a threshold to zero to disable it. These are visual alerts only.

The viewer change compares the current reading to a sample about a minute ago. A missing comparison stays blank. The heatmap shows up to 60 minutes of observed interactions. Dark tiles may also mean a connection gap. Likes can dominate the count. Peak comparison uses the previous saved session, which may be a different account.

**Golden Moments → Automatic LIVE bookmarks** lists detected spikes by session. Open it again or choose Refresh bookmarks for new activity. Import the matching recording and enter the offset before jumping to a marker. For example, enter 90 if Pearl connected 90 seconds after recording started, or -30 if recording started 30 seconds after Pearl connected. Jump moves the preview playhead only. Review the lead-in before setting clip boundaries. No video is recorded or exported automatically.

## Live analytics

Open **Live**, choose your connection in Settings and click **Connect LIVE**. Keep TikFinity Desktop connected to the intended account when using TikFinity. Direct TikTok is experimental. A connected provider starts tracking. The dashboard refreshes every second and collection continues on other pages.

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
npm.cmd run dev
```

Close the running preview before launching another copy. Development and installed previews can share settings. Back up your profile before testing. The existing app ID is `com.pearl.preview`. Keep the parent resources folder for OCR, transcription and tunneling.

For a local Windows installer after rendering the icon and checking resources, run `npm.cmd run dist:win -- --publish never`. The configured output directory is still `release-pearl8`. Read the installer filename to identify its version. macOS packaging remains pending.

## Stream Credits Manager

Open Credits Manager in the sidebar. Collection starts when a LIVE connects. Confirmed room IDs separate broadcasts; reconnecting retains the current session. With no reported room boundary, use End collection and Start new livestream between broadcasts. Each saved livestream has its own title, viewers, ordering and exclusions in stream-credits.json, separate from settings backups. Completed gift units, observed chat/likes, new follows and explicit Super Fan entries are tracked. No full follower roster, gift coin value or inferred TikTok status is claimed. Supporters use the editor order; this is not TikTok's monetary leaderboard.

Edit names and sections, add viewers manually, move them up/down, exclude them or remove them. Removal stays effective against later events; re-add the username to restore it. Play/pause/restart and fullscreen control the preview. Save HTML outro creates a standalone animation snapshot for a browser or compatible local browser source, ending with xGOLDx / STAY GOLDEN. This does not encode an MP4.
