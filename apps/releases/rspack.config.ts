import { ModuleFederationPlugin } from '@module-federation/enhanced/rspack';
import { defineConfig } from '@rspack/cli';
import { rspack } from '@rspack/core';
import pkg from './package.json' with { type: 'json' };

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
    new rspack.DefinePlugin({
      BUILD_INFO: JSON.stringify({
        name: pkg.name,
        version: pkg.version,
        builtAt: `${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`,
      }),
    }),
    new ModuleFederationPlugin({
      name: 'releases',
      filename: 'remoteEntry.js',
      exposes: {
        './ReleaseList': './src/ReleaseList.tsx',
      },
      shared: {
        react: { singleton: true },
        'react-dom': { singleton: true },
      },
      dts: false,
    }),
  ],
  devServer: {
    port: 4301,
  },
  lazyCompilation: false,
});

export default process.env.ZEPHYR === '1'
  ? (await import('zephyr-rspack-plugin')).withZephyr()(config)
  : config;
