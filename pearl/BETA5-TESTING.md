# Pearl Beta.5 tester guide

Choose the matching installer. In the Apple menu, open About This Mac. A Chip entry with an Apple M-series name means arm64. An Intel processor means x64.

| Computer | File |
| --- | --- |
| Windows x64 | Pearl-Beta-Setup-0.1.0-beta.5.exe |
| Mac with Apple silicon | Pearl-Beta-0.1.0-beta.5-arm64.dmg |
| Mac with Intel processor | Pearl-Beta-0.1.0-beta.5-x64.dmg |

Close Pearl Preview and any older Beta first. On Mac, open the DMG, drag Pearl Beta into Applications, eject the image and launch from Applications. On Windows, run the EXE. This is a test build. The Windows installer is unsigned. The Mac apps use ad hoc signatures and have no Apple notarization. If your system blocks installation, record the exact message and stop. Leave device security settings enabled.

Pearl Beta uses its own profile. It can reuse settings from a previous Beta on the same computer. Updates are manual.

## First test without broadcasting

1. Confirm Pearl Beta opens and shows Direct TikTok as its only connection. Check for version 0.1.0-beta.5 in Settings.
2. Open Live and pop out the dashboard. Try rearranging, resizing and locking a tile. Adjust opacity and leave the pointer still for eight seconds with Auto fade enabled.
3. Test click-through with a harmless window behind Pearl. Select Pop out dashboard again from the main window to restore input. The shortcut is Command+Shift+F10 on Mac or Ctrl+Shift+F10 on Windows. Some keyboards require Fn.
4. Move the pop-out to another display. Restart Pearl and check the saved position. Test with your preferred game and check your streaming software's preview before going live.
5. Try Quick test and confirm sound and overlays. Test activity does not count toward live analytics.

Visual text search requires Windows OCR. Video editing needs FFmpeg and FFprobe. Offline caption tools and speech models are not bundled. A real LIVE is needed to compare viewer counts and Gift Diamonds with TikTok. Gift values are not verified earnings.

Report your OS version, processor, display setup, steps, expected result and actual behavior. Remove personal details, credentials and private overlay URLs from screenshots.
