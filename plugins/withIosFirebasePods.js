const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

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
        fs.writeFileSync(podfilePath, contents, 'utf8');
      }
      return cfg;
    },
  ]);
};