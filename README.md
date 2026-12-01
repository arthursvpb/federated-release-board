<div align="center">
  <h1>Federated Release Board</h1>
  <p><strong>A release board made of two React apps that build and deploy on their own and meet in the browser through Module Federation.</strong><br>The host is the page, the release list inside it is a remote app, and Zephyr Cloud deploys both and decides which remote version the host loads.</p>

[How the pieces fit](#how-the-pieces-fit) · [Run it locally](#run-it-locally) · [Deploy with Zephyr](#deploy-with-zephyr) · [Technologies](#technologies) · [License](#license)

![React 18 + Rspack 2](https://img.shields.io/badge/React_18-Rspack_2-149ECA)
![Nx 24 + Module Federation 2](https://img.shields.io/badge/Nx_24-Module_Federation_2-143055)
![Zephyr Cloud](https://img.shields.io/badge/deploy-Zephyr_Cloud-0a0a0b)
![Vitest 5](https://img.shields.io/badge/tests-Vitest_5-2EAD33)
![License: MIT](https://img.shields.io/badge/license-MIT-6b6e76)

</div>

<p align="center">
  <img src="docs/architecture.svg" alt="The system design. The Nx monorepo holds apps/host, apps/releases and libs/ui, which is compiled into both apps. Each app deploys to Zephyr Cloud as a version with its own URL, and the remote's URL goes into the host build. In the browser, the host page loads ReleaseList at runtime through remoteEntry.js, and both use one shared copy of react and react-dom." width="100%">
</p>

## How the pieces fit

**The host never imports the remote at build time.** It asks for `releases/ReleaseList` at runtime, and Module Federation fetches `remoteEntry.js` from the remote.

- React and react-dom are shared singletons. The remote uses the host's copy and never downloads its own.
- If the remote is down or slow, the host still renders. The status line says what happened and the error boundary shows a fallback.
- `libs/ui` (Card, Badge) is compiled into both apps. It is a workspace package, not a federated module.

## Run it locally

**Requires Node 24 and pnpm 12.**

```
pnpm install
pnpm serve
```

Open http://localhost:4302. The remote also runs alone on http://localhost:4301.

| Command          | What it does, through Nx                                   |
| ---------------- | ---------------------------------------------------------- |
| `pnpm build`     | production build, remote first, output in `apps/*/dist`    |
| `pnpm preview`   | build first, then serve both dist folders on 4301 and 4302 |
| `pnpm test`      | Vitest                                                     |
| `pnpm typecheck` | tsc, including the Rspack configs                          |

To see the failure handling, run the apps in two terminals, `pnpm nx serve releases` and `pnpm nx serve host`. Stop the remote and reload the host.

## Deploy with Zephyr

**Plain `build` and `serve` never load Zephyr.** Each app has a `deploy` script, `ZEPHYR=1 rspack build`. When `ZEPHYR` is `1`, the Rspack config loads `zephyr-rspack-plugin` and wraps itself with `withZephyr()`. That build uploads the output to Zephyr Cloud and creates an immutable version with its own URL.

For the host, Zephyr reads `zephyr:dependencies` in `apps/host/package.json`. The key `releases` matches the remote's name in the Module Federation config. The value `releases@workspace:*` asks for the latest `releases` version built from the same branch, by the same user, in the same CI context. Zephyr then replaces `http://localhost:4301/remoteEntry.js` in the host build with a Zephyr URL for that remote.

Zephyr needs the remote deployed before the host. Nx handles that: `deploy` depends on `^deploy`, and the host has an implicit dependency on `releases`.

Steps to do:

1. Create a Zephyr account at https://app.zephyr-cloud.io.
2. Create a GitHub repository, add it as `origin`, commit and push. Zephyr names the project after the repository and reads the branch and commit.
3. Deploy the remote: `pnpm nx run releases:deploy`. The first Zephyr build prints a login link and waits for Enter. The terminal prints the remote's URL.
4. Deploy the host: `pnpm nx run host:deploy --excludeTaskDependencies`. The terminal prints the host's URL. Open it.
5. Ship a new remote version: change `apps/releases`, bump its `version`, commit, then `pnpm nx run releases:deploy`. Reload the host URL.
6. Roll back the remote in the Zephyr dashboard and reload the host URL.

`pnpm nx run host:deploy` without the flag deploys the remote and then the host in one command.

## Technologies

- **Frontend:** [React 18](https://react.dev), [TypeScript 6](https://www.typescriptlang.org), [Tailwind CSS 4](https://tailwindcss.com)
- **Bundler:** [Rspack 2](https://rspack.dev)
- **Micro-frontends:** [Module Federation 2](https://module-federation.io)
- **Monorepo:** [Nx 24](https://nx.dev)
- **Runtime:** [Node 24](https://nodejs.org)
- **Package Manager:** [pnpm 12](https://pnpm.io)
- **Testing:** [Vitest 5](https://vitest.dev)
- **Deployment:** [Zephyr Cloud](https://zephyr-cloud.io)

## License

[MIT](LICENSE) (c) 2026 Arthur Vasconcellos.
