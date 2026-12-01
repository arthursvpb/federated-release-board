import { getInstance } from '@module-federation/enhanced/runtime';
import { lazy } from 'react';
import { RemoteBoundary } from './RemoteBoundary';

const ReleaseList = lazy(() => import('releases/ReleaseList'));

function registeredEntry(name: string): string {
  const remote = getInstance()?.options.remotes.find((registered) => registered.name === name);
  return remote && 'entry' in remote ? remote.entry : 'an unknown address';
}

export function App() {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-6 py-5">
          <h1 className="text-xl font-semibold text-slate-900">Release board</h1>
          <p className="mt-1 text-sm text-slate-500">
            This page is the host. The list below is a separate app, loaded at runtime.
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-8">
        <RemoteBoundary name="releases" entry={registeredEntry('releases')}>
          <ReleaseList />
        </RemoteBoundary>
      </main>
    </>
  );
}
