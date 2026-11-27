module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    overrides: [
      {
        test: (filename) =>
          typeof filename === 'string' &&
          !/[/\\]node_modules[/\\]react-native-web[/\\]/.test(filename),
        presets: ['nativewind/babel'],
      },
    ],
  };
};
