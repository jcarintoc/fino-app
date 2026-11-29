import type { ConfigContext, ExpoConfig } from 'expo/config';

const IS_DEV = process.env.APP_VARIANT === 'development';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: IS_DEV ? 'Fino Dev' : (config.name ?? 'Fino'),
  slug: config.slug ?? 'fino-app',
  android: {
    ...config.android,
    package: IS_DEV ? 'com.jcarintoc.finoapp.dev' : config.android?.package,
  },
});
