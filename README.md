<div align="center">
  <h1>Federated Release Board</h1>
  <p><strong>A release board made of two React apps that build and deploy on their own and meet in the browser through Module Federation.</strong> The host is the page, the release list inside it is a remote app, and Zephyr Cloud deploys both and decides which remote version the host loads.</p>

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

Only the `deploy` scripts load Zephyr. They upload each build as a new version, and Zephyr points the host at the remote's URL.

> [!TIP]
> Using a coding agent? Run `npx skills add ZephyrCloudIO/skills` in your clone to install [Zephyr Skills](https://github.com/ZephyrCloudIO/skills). They are not in the docs yet: [zephyr-documentation#295](https://github.com/ZephyrCloudIO/zephyr-documentation/issues/295), [PR #296](https://github.com/ZephyrCloudIO/zephyr-documentation/pull/296).

1. Create an account at [app.zephyr-cloud.io](https://app.zephyr-cloud.io). Fork this repo on GitHub and clone your fork: Zephyr names the project after its `origin`.

2. Deploy the remote. The first run asks you to log in.

   ```sh
   pnpm nx run releases:deploy
   ```

   The scripts set `ZE_FAIL_BUILD=true`, so the deploy fails when the upload fails. Without it, a local build ends green ([zephyr-packages#688](https://github.com/ZephyrCloudIO/zephyr-packages/issues/688)).

3. Deploy the host and open the URL it prints.

   ```sh
   pnpm nx run host:deploy --excludeTaskDependencies
   ```

4. Ship a new remote version: change `apps/releases`, bump its `version`, then deploy it and reload the host.

   ```sh
   pnpm nx run releases:deploy
   ```

5. Roll back in the dashboard: `releases` → DevOps → Redeployment, Redeploy the older version. Reload the host.

> [!TIP]
> The host loads whatever version the remote's tag points to. Steps 4 and 5 showed up in the host in under 5 seconds here, without a host rebuild.

Live host: https://contato-2-host-federated-release-board-arthursvpb-8ff11e2c3-ze.zephyrcloud.app/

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
