export interface Release {
  app: string;
  version: string;
  summary: string;
  status: 'live' | 'rolled back';
}

export const releases: Release[] = [
  {
    app: 'releases',
    version: '1.0.0',
    summary: 'This list, exposed to the host as releases/ReleaseList.',
    status: 'live',
  },
  {
    app: 'host',
    version: '1.0.0',
    summary: 'The shell. It shows a fallback when a remote is down.',
    status: 'live',
  },
  {
    app: 'releases',
    version: '0.1.0',
    summary: 'Sample entry for a version that was rolled back.',
    status: 'rolled back',
  },
];
