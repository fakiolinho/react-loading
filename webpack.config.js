const { resolve } = require('path');
const webpack = require('webpack');

function UmdSelfRootPlugin() {}

UmdSelfRootPlugin.prototype.apply = function apply(compiler) {
  compiler.plugin('emit', (compilation, callback) => {
    const filename = 'react-loading.js';
    const asset = compilation.assets[filename];

    if (!asset) {
      callback();
      return;
    }

    const source = asset
      .source()
      .replace(
        '})(this, function(',
        "})(typeof self !== 'undefined' ? self : this, function(",
      );

    compilation.assets[filename] = {
      source() {
        return source;
      },
      size() {
        return source.length;
      },
    };

    callback();
  });
};

// Guard every `process.env.NODE_ENV` read so a plain browser (no `process`
// global) does not throw. Where `process` exists, the real NODE_ENV is used,
// so development warnings still run. The replacement is parenthesised so it
// stays one expression next to !== and ===.
const nodeEnv =
  '(typeof process!=="undefined"&&process.env&&process.env.NODE_ENV||"production")';

module.exports = {
  entry: './lib/react-loading.jsx',
  output: {
    filename: 'react-loading.js',
    path: resolve(__dirname, './dist'),
    publicPath: '/',
    libraryTarget: 'umd',
    library: 'Loading',
  },
  // react-dom is listed even though this package never imports it, so a
  // future import cannot be bundled by accident. prop-types stays bundled:
  // it is only a peerDependency, and npm 6 / Yarn 1 do not install peers, so
  // making it external would crash installs that work today.
  externals: {
    react: {
      root: 'React',
      commonjs2: 'react',
      commonjs: 'react',
      amd: 'react',
    },
    'react-dom': {
      root: 'ReactDOM',
      commonjs2: 'react-dom',
      commonjs: 'react-dom',
      amd: 'react-dom',
    },
  },
  node: false,
  devtool: 'source-map',
  plugins: [
    new webpack.DefinePlugin({
      'process.env.NODE_ENV': nodeEnv,
    }),
    // Webpack 3.8 points the UMD root at `this`. The 2.0.3 file on npm uses
    // `self` when it exists, which still works in a classic script and also
    // when `this` is undefined. Keep that wrapper.
    new UmdSelfRootPlugin(),
  ],
  resolve: {
    extensions: ['*', '.js', '.jsx', '.json'],
  },
  module: {
    rules: [
      {
        test: /\.jsx?$/,
        use: 'babel-loader',
        exclude: /node_modules/,
      },
      {
        test: /\.svg$/,
        use: 'raw-loader',
      },
    ],
  },
};
