// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");
const { withNativeWind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
// eslint-disable-next-line no-undef
const config = getDefaultConfig(__dirname);

process.env.EXPO_ROUTER_APP_ROOT = path.resolve(__dirname, "app");

module.exports = withNativeWind(config, {
  input: "./global.css",
  inlineRem: 16,
});
