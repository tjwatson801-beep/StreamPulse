const { build } = require("./package.json");

module.exports = {
  ...build,
  appId: "com.pearl.beta",
  productName: "Pearl Beta",
  directories: { ...build.directories, output: "release-pearl-beta5" },
  win: { ...build.win, artifactName: "Pearl-Beta-Setup-${version}.${ext}" },
  mac: { category: 'public.app-category.entertainment', icon: 'assets/pearl-icon.png', identity: null },
  extraResources: process.platform === 'darwin' ? [
    {from:'mac-tools/cloudflared',to:'cloudflared'},
    {from:'../resources/transcribe.py',to:'transcribe.py'}
  ] : build.extraResources,
  publish: null,
  extraMetadata: { name: "pearl-beta", version: "0.1.0-beta.5" }
};
