const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

const appDirectory = __dirname;

// Packages that need to be transpiled (React Native + community packages)
const compileNodeModules = [
  'react-native',
  'react-native-web',
  'react-native-gesture-handler',
  'react-native-reanimated',
  'react-native-screens',
  'react-native-safe-area-context',
  '@react-navigation',
  '@react-native-async-storage',
  'react-native-vector-icons',
].map(m => path.resolve(appDirectory, `node_modules/${m}`));

const babelLoaderConfiguration = {
  test: /\.(ts|tsx|js|jsx)$/,
  include: [
    path.resolve(appDirectory, 'index.web.js'),
    path.resolve(appDirectory, 'App.tsx'),
    path.resolve(appDirectory, 'src'),
    ...compileNodeModules,
  ],
  use: {
    loader: 'babel-loader',
    options: {
      cacheDirectory: true,
      presets: [
        ['module:@react-native/babel-preset', {useTransformReactJSXExperimental: true}],
      ],
      plugins: [
        'react-native-web',
        ['@babel/plugin-transform-react-jsx', {runtime: 'automatic'}],
      ],
    },
  },
};

const imageLoaderConfiguration = {
  test: /\.(gif|jpe?g|png|svg)$/,
  use: {
    loader: 'url-loader',
    options: {
      name: '[name].[ext]',
      esModule: false,
    },
  },
};

module.exports = {
  entry: path.resolve(appDirectory, 'index.web.js'),
  output: {
    path: path.resolve(appDirectory, 'dist'),
    filename: 'bundle.web.js',
    publicPath: '/',
  },
  resolve: {
    extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js'],
    alias: {
      'react-native$': 'react-native-web',
      // Mock native-only modules
      'react-native-vision-camera': path.resolve(appDirectory, 'src/mocks/vision-camera.js'),
      'vision-camera-pose-detector': path.resolve(appDirectory, 'src/mocks/empty.js'),
      'react-native-worklets-core': path.resolve(appDirectory, 'src/mocks/worklets-core.js'),
      'react-native-worklets': path.resolve(appDirectory, 'src/mocks/empty.js'),
      '@react-three/fiber': path.resolve(appDirectory, 'src/mocks/react-three-fiber.js'),
      '@react-three/drei': path.resolve(appDirectory, 'src/mocks/react-three-drei.js'),
      'expo-gl': path.resolve(appDirectory, 'src/mocks/empty.js'),
      'expo-three': path.resolve(appDirectory, 'src/mocks/empty.js'),
    },
  },
  module: {
    rules: [babelLoaderConfiguration, imageLoaderConfiguration],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: path.resolve(appDirectory, 'web/index.html'),
    }),
  ],
  devServer: {
    static: path.resolve(appDirectory, 'dist'),
    port: 8080,
    hot: true,
    historyApiFallback: true,
  },
};
