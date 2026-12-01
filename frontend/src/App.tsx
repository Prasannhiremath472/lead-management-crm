import React, { Suspense, lazy } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { SITE_PATHS } from './site/siteConfig';

// One codebase, two deployments (selected at build time with VITE_APP_MODE):
//   site -> public website only          (digixpertsinstitute.com)
//   crm  -> student portal + admin only   (crm.digixpertsinstitute.com)
//   unset -> both, for local development (site pages at /, /courses, /about, /contact)
// Because the mode is a build-time constant, the unused half is not shipped in a production bundle.
const MODE = import.meta.env.VITE_APP_MODE;

// The conditionals below are folded at build time, so a "site" bundle contains no CRM code and vice versa.
const Excluded: React.FC = () => null;
const SiteRoutes = MODE === 'crm' ? Excluded : lazy(() => import('./site/SiteRoutes'));
const CrmApp = MODE === 'site' ? Excluded : lazy(() => import('./CrmApp'));

const Loading: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center text-sm text-text-secondary" role="status">
    Loading…
  </div>
);

const Combined: React.FC = () => {
  const { pathname } = useLocation();
  return SITE_PATHS.includes(pathname) ? <SiteRoutes /> : <CrmApp />;
};

export const App: React.FC = () => (
  <BrowserRouter>
    <Suspense fallback={<Loading />}>
      {MODE === 'site' ? <SiteRoutes /> : MODE === 'crm' ? <CrmApp /> : <Combined />}
    </Suspense>
    <Toaster position="top-right" richColors closeButton />
  </BrowserRouter>
);

export default App;
