const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const TARGET_IOS = '15.1';

module.exports = function withIosFirebasePods(config) {
  return withDangerousMod(config, [
    'ios',
    async (cfg) => {
      const podfilePath = path.join(cfg.modRequest.platformProjectRoot, 'Podfile');
      let contents = fs.readFileSync(podfilePath, 'utf8');

      if (!contents.includes('use_modular_headers!')) {
        contents = contents.replace(
          /platform :ios.*\n/,
          (match) => `${match}use_modular_headers!\n`
        );
      }

      const hookSnippet = `
  installer.pods_project.targets.each do |target|
    target.build_configurations.each do |bc|
      current = bc.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_f
      if current == 0 || current < ${TARGET_IOS}
        bc.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '${TARGET_IOS}'
      end
    end
  end
`;

      if (contents.includes('post_install do |installer|')) {
        if (!contents.includes('IPHONEOS_DEPLOYMENT_TARGET')) {
          contents = contents.replace(
            /post_install do \|installer\|\n/,
            (match) => `${match}${hookSnippet}`
          );
        }
      } else {
        contents += `\npost_install do |installer|${hookSnippet}end\n`;
      }

      fs.writeFileSync(podfilePath, contents, 'utf8');
      return cfg;
    },
  ]);
};