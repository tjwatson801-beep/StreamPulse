const { build } = require("./package.json");

module.exports = {
  ...build,
  appId: "com.pearl.beta",
  productName: "Pearl Beta",
  directories: { ...build.directories, output: "release-pearl-beta4" },
  win: { ...build.win, artifactName: "Pearl-Beta-Setup-${version}.${ext}" },
  publish: null,
  extraMetadata: { name: "pearl-beta", version: "0.1.0-beta.4" }
};
