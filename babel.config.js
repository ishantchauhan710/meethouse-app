module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    // Production builds strip console.log/info/debug calls so no
    // debug output (which may include user data) ships in releases.
    // Errors and warnings are kept for diagnostics.
    env: {
      production: {
        plugins: [
          ["transform-remove-console", { exclude: ["error", "warn"] }],
        ],
      },
    },
  };
};