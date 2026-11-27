const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

const nativewindConfig = withNativewind(config, { inlineRem: 16 });
const nwResolveRequest = nativewindConfig.resolver.resolveRequest;

nativewindConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    moduleName === 'react-native' &&
    context.originModulePath.includes('expo-asset')
  ) {
    return context.resolveRequest(context, moduleName, platform);
  }
  return nwResolveRequest(context, moduleName, platform);
};

module.exports = nativewindConfig;
