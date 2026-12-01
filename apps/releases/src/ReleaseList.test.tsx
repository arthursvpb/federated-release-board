import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import ReleaseList from './ReleaseList';
import { releases } from './releases';

vi.mock('./build-info', () => ({
  buildInfo: { name: 'releases', version: '9.9.9', builtAt: '2026-01-01 00:00 UTC' },
}));

test('lists every release and names the build that served it', () => {
  render(<ReleaseList />);

  expect(screen.getAllByRole('listitem')).toHaveLength(releases.length);
  expect(screen.getByText('releases 9.9.9')).toBeTruthy();
  expect(screen.getByText(/built 2026-01-01 00:00 UTC/)).toBeTruthy();
});
