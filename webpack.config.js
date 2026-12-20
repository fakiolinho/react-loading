const { resolve } = require('path');
const webpack = require('webpack');

// Read NODE_ENV only when `process` exists. A bare `process.env` reference
// throws "process is not defined" in a plain browser (#64). When `process`
// exists, the value is the real NODE_ENV, so development prop-type warnings
// still run and production builds still skip them.
const nodeEnv =
  '(typeof process!=="undefined"&&process.env&&process.env.NODE_ENV)';

module.exports = {
  entry: './lib/react-loading.jsx',
  output: {
    filename: 'react-loading.js',
    path: resolve(__dirname, './dist'),
    publicPath: '/',
    libraryTarget: 'umd',
    library: 'Loading',
  },
  // The component renders with the host app's React. react-dom is listed so a
  // future import cannot be bundled by accident; this file does not import it.
  // prop-types stays inside the bundle: 2.0.3 already inlines it, npm 6 and
  // Yarn 1 never install peer dependencies, and the UMD build would otherwise
  // require a PropTypes global that script-tag pages do not have.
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
