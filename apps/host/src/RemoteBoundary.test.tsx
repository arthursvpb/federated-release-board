import { cleanup, render, screen } from '@testing-library/react';
import { lazy } from 'react';
import { afterEach, expect, test } from 'vitest';
import { RemoteBoundary } from './RemoteBoundary';

const entry = 'http://localhost:4301/remoteEntry.js';

afterEach(cleanup);

test('renders the remote once it loads', async () => {
  const Remote = lazy(async () => ({ default: () => <p>remote content</p> }));

  render(
    <RemoteBoundary name="releases" entry={entry}>
      <Remote />
    </RemoteBoundary>,
  );

  expect(await screen.findByText('remote content')).toBeTruthy();
  expect(screen.getByRole('status').textContent).toContain('loaded');
});

test('shows a fallback instead of crashing when the remote cannot be loaded', async () => {
  // React in development reports caught errors again as window errors. Cancelling them keeps the output clean.
  window.addEventListener('error', (event) => event.preventDefault());
  const Remote = lazy(() => Promise.reject(new Error('remoteEntry.js returned 404')));

  render(
    <RemoteBoundary name="releases" entry={entry}>
      <Remote />
    </RemoteBoundary>,
  );

  expect(await screen.findByText('releases is unavailable')).toBeTruthy();
  expect(screen.getByRole('status').textContent).toContain(entry);
});
