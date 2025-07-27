const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Add support for TensorFlow model files (.bin and .json).
config.resolver.assetExts.push("bin", "json");

module.exports = withNativeWind(config, { input: "./app/globals.css" });
