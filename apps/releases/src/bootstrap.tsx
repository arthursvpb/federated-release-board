import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import ReleaseList from './ReleaseList';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="mx-auto max-w-3xl px-6 py-10">
      <ReleaseList />
    </main>
  </StrictMode>,
);
