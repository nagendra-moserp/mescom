/**
 * Metro configuration for React Native
 * https://github.com/facebook/react-native
 *
 * @format
 */

const exclusionList = require('metro-config/src/defaults/exclusionList');

module.exports = {
  resolver: {
    blockList: exclusionList([
      /android[/\\]app[/\\]build[/\\].*/,
      /android[/\\]build[/\\].*/,
      /android[/\\]\.gradle[/\\].*/,
      /ios[/\\]build[/\\].*/,
      /\.git[/\\].*/,
      /\.bundle[/\\].*/,
    ]),
  },
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};
