/**
 * Hardens the generated AndroidManifest.xml at prebuild time:
 *
 * - android:allowBackup="false": the app was backup-eligible with no
 *   backup rules, so Android Auto Backup could copy app-private data
 *   (including auth state) to the user's Google Drive.
 * - android:exported="false" overrides for components that ship
 *   exported="true" from their libraries but are only ever launched
 *   internally: expo.modules.clipboard.ClipboardFileProvider and
 *   com.canhub.cropper.CropImageActivity.
 *
 * The library components do not exist in the base manifest (they arrive
 * via manifest merging at build time), so the overrides are added as
 * entries with tools:replace="android:exported", which makes the
 * manifest merger prefer the app's value while keeping the library's
 * other attributes (authorities, theme, ...).
 */
const { withAndroidManifest } = require("@expo/config-plugins");

// Library components that ship exported="true" but are only ever launched
// from inside the app, so they must not be reachable by other apps.
const NON_EXPORTED_COMPONENTS = [
  { kind: "provider", name: "expo.modules.clipboard.ClipboardFileProvider" },
  { kind: "activity", name: "com.canhub.cropper.CropImageActivity" },
];

// Forces one manifest component to android:exported="false": updates the
// entry in place when it already exists, otherwise adds an override entry
// that the manifest merger prefers over the library's exported="true".
function forceNotExported(application, kind, name) {
  const components = application[kind] || [];
  const existing = components.find(
    (component) => component.$ && component.$["android:name"] === name
  );

  if (existing) {
    existing.$["android:exported"] = "false";
  } else {
    components.push({
      $: {
        "android:name": name,
        "android:exported": "false",
        "tools:replace": "android:exported",
      },
    });
  }

  application[kind] = components;
}

// Config plugin entry point: applies the hardening to the manifest Expo
// generates at prebuild time. See the file header for the rationale.
module.exports = function withAndroidManifestHardening(config) {
  return withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults.manifest;
    const application = manifest.application && manifest.application[0];

    if (!application) {
      return modConfig;
    }

    application.$["android:allowBackup"] = "false";

    for (const { kind, name } of NON_EXPORTED_COMPONENTS) {
      forceNotExported(application, kind, name);
    }

    return modConfig;
  });
};
