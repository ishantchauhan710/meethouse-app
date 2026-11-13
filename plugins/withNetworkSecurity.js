/**
 * withNetworkSecurity — Android manifest + network security config.
 *
 * - Installs a network security config that forbids cleartext traffic
 *   (L-01). Local development hosts (localhost, the emulator's
 *   10.0.2.2) stay exempt so Metro keeps working; devices on a LAN IP
 *   need HTTPS or a local override.
 * - Removes the SYSTEM_ALERT_WINDOW permission merged in from
 *   libraries; the app never draws overlays (L-05).
 * - Disables Firebase Analytics and Crashlytics collection by default
 *   on Android; collection is enabled at runtime only after the user
 *   opts in from Settings (L-04). iOS relies on the runtime setters.
 *
 * This plugin is intentionally separate from PR #2's manifest
 * hardening plugin (allowBackup / exported overrides): each owns
 * different manifest entries and they compose on merge.
 */
const { withAndroidManifest, withDangerousMod } = require("@expo/config-plugins");
const fs = require("fs");
const path = require("path");

const NETWORK_SECURITY_CONFIG_XML = `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <base-config cleartextTrafficPermitted="false">
    <trust-anchors>
      <certificates src="system" />
    </trust-anchors>
  </base-config>
  <!-- Local development tooling (Metro over adb reverse / emulator). -->
  <domain-config cleartextTrafficPermitted="true">
    <domain includeSubdomains="true">localhost</domain>
    <domain includeSubdomains="true">10.0.2.2</domain>
  </domain-config>
</network-security-config>
`;

module.exports = function withNetworkSecurity(config) {
  config = withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults.manifest;

    manifest.$ = manifest.$ || {};
    if (!manifest.$["xmlns:tools"]) {
      manifest.$["xmlns:tools"] = "http://schemas.android.com/tools";
    }

    const application = manifest.application && manifest.application[0];

    if (application) {
      application.$ = application.$ || {};
      application.$["android:networkSecurityConfig"] =
        "@xml/network_security_config";

      const metadata = application["meta-data"] || [];
      // Adds or updates one <meta-data> entry in the application tag.
      const upsertMetaData = (name, value) => {
        const existing = metadata.find(
          (entry) => entry.$ && entry.$["android:name"] === name
        );
        if (existing) {
          existing.$["android:value"] = value;
        } else {
          metadata.push({
            $: { "android:name": name, "android:value": value },
          });
        }
      };

      upsertMetaData("firebase_analytics_collection_enabled", "false");
      upsertMetaData("firebase_crashlytics_collection_enabled", "false");
      application["meta-data"] = metadata;
    }

    // Remove SYSTEM_ALERT_WINDOW merged in from libraries.
    removePermission(manifest, "android.permission.SYSTEM_ALERT_WINDOW");

    return modConfig;
  });

  config = withDangerousMod(config, [
    "android",
    async (modConfig) => {
      const resDir = path.join(
        modConfig.modRequest.platformProjectRoot,
        "app",
        "src",
        "main",
        "res",
        "xml"
      );
      fs.mkdirSync(resDir, { recursive: true });
      fs.writeFileSync(
        path.join(resDir, "network_security_config.xml"),
        NETWORK_SECURITY_CONFIG_XML
      );
      return modConfig;
    },
  ]);

  return config;
};

// Marks a permission for removal in the merged manifest, adding the
// entry if no library declared it. The tools:node="remove" marker
// wins over any library that merges the permission in.
function removePermission(manifest, permissionName) {
  const permissions = manifest["uses-permission"] || [];
  const existing = permissions.find(
    (entry) => entry.$ && entry.$["android:name"] === permissionName
  );
  if (existing) {
    existing.$["tools:node"] = "remove";
  } else {
    permissions.push({
      $: { "android:name": permissionName, "tools:node": "remove" },
    });
  }
  manifest["uses-permission"] = permissions;
}
