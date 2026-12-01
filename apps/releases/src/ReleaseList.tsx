import { Badge, Card } from 'ui';
import { buildInfo } from './build-info';
import { releases } from './releases';
import './styles.css';

export default function ReleaseList() {
  return (
    <Card title="Releases">
      <p className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Badge tone="slate">
          {buildInfo.name} {buildInfo.version}
        </Badge>
        built {buildInfo.builtAt}
      </p>
      <ul className="mt-4 divide-y divide-slate-100">
        {releases.map((release) => (
          <li
            key={`${release.app}@${release.version}`}
            className="flex items-center justify-between gap-4 py-3"
          >
            <div>
              <p className="font-medium text-slate-900">
                {release.app} {release.version}
              </p>
              <p className="text-sm text-slate-500">{release.summary}</p>
            </div>
            <Badge tone={release.status === 'live' ? 'green' : 'amber'}>{release.status}</Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}
