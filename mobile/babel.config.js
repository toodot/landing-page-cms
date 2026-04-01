module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['.'],
        extensions: ['.tsx', '.ts', '.js', '.jsx', '.json'],
        alias: {
          '@': '.',
          '@components': './components',
          '@screens': './screens',
          '@services': './services',
          '@utils': './utils',
          '@assets': './assets',
          '@types': './types.ts',
        },
      },
    ],
  ],
};