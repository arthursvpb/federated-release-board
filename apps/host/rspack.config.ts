import { ModuleFederationPlugin } from '@module-federation/enhanced/rspack';
import { defineConfig } from '@rspack/cli';
import { rspack } from '@rspack/core';

const config = defineConfig({
  context: import.meta.dirname,
  entry: './src/main.ts',
  output: {
    publicPath: 'auto',
    clean: true,
  },
  resolve: {
    extensions: ['...', '.ts', '.tsx'],
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        loader: 'builtin:swc-loader',
        options: {
          jsc: {
            parser: { syntax: 'typescript', tsx: true },
            transform: { react: { runtime: 'automatic' } },
          },
        },
      },
      {
        test: /\.css$/,
        use: ['@tailwindcss/webpack'],
        type: 'css',
      },
    ],
  },
  plugins: [
    new rspack.HtmlRspackPlugin({ template: './index.html' }),
    new ModuleFederationPlugin({
      name: 'host',
      remotes: {
        releases: 'releases@http://localhost:4301/remoteEntry.js',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      shareStrategy: 'loaded-first',
      dts: false,
    }),
  ],
  devServer: {
    port: 4302,
    client: { overlay: { runtimeErrors: false } },
  },
  lazyCompilation: false,
});

export default process.env.ZEPHYR === '1'
  ? (await import('zephyr-rspack-plugin')).withZephyr()(config)
  : config;
