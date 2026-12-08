import { Navigate, createBrowserRouter } from 'react-router';
import SiteLayout from './components/SiteLayout';
import Home from './pages/Home';
import SafeNavCase from './pages/SafeNavCase';
import CurriculumVitae from './pages/CurriculumVitae';

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export const router = createBrowserRouter(
  [
    {
      path: '/',
      Component: SiteLayout,
      children: [
        { index: true, Component: Home },
        { path: 'work/safenav', Component: SafeNavCase },
        { path: 'cv', Component: CurriculumVitae },
        { path: '*', element: <Navigate replace to="/" /> },
      ],
    },
  ],
  { basename },
);
