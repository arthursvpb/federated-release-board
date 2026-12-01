import { Component, Suspense, type ReactNode } from 'react';
import { Badge, Card, type BadgeTone } from 'ui';

type RemoteState = 'loading' | 'loaded' | 'unavailable';

interface RemoteProps {
  name: string;
  entry: string;
}

const tones: Record<RemoteState, BadgeTone> = {
  loading: 'slate',
  loaded: 'green',
  unavailable: 'red',
};

function RemoteStatus({ name, entry, state }: RemoteProps & { state: RemoteState }) {
  return (
    <p role="status" className="mb-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
      Remote <strong className="text-slate-900">{name}</strong> from{' '}
      <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{entry}</code>{' '}
      <Badge tone={tones[state]}>{state}</Badge>
    </p>
  );
}

export class RemoteBoundary extends Component<RemoteProps & { children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    const { name, entry, children } = this.props;

    if (this.state.failed) {
      return (
        <>
          <RemoteStatus name={name} entry={entry} state="unavailable" />
          <Card title={`${name} is unavailable`}>
            <p className="text-sm text-slate-600">
              The host could not load this remote. The rest of the page still works. Reload the
              page to try again.
            </p>
          </Card>
        </>
      );
    }

    return (
      <Suspense fallback={<RemoteStatus name={name} entry={entry} state="loading" />}>
        <RemoteStatus name={name} entry={entry} state="loaded" />
        {children}
      </Suspense>
    );
  }
}
