export default {
  mode: 'production',
  entry: './web/main.js',
  output: {
    filename: 'game.js'
  },
  module: {
    rules: [
      { test: /\.(svg|png)$/, type: 'asset/inline' }
    ]
  }
};
