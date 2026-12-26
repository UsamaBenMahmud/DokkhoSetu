import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AppProvider, useApp } from './data/store';
import { AboutPage } from './pages/AboutPage';
import { CoachPage } from './pages/CoachPage';
import { CurriculumPage } from './pages/CurriculumPage';
import { DemandPage } from './pages/DemandPage';
import { EmployerPage } from './pages/EmployerPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { HomePage } from './pages/HomePage';
import { LaunchPage } from './pages/LaunchPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OutcomesPage } from './pages/OutcomesPage';
import { TestingPage } from './pages/TestingPage';

const AppRoutes: React.FC = () => {
  const { pathname } = useApp();

  switch (pathname) {
    case '/':
      return <HomePage />;
    case '/demand':
      return <DemandPage />;
    case '/employer':
      return <EmployerPage />;
    case '/curriculum':
      return <CurriculumPage />;
    case '/coach':
      return <CoachPage />;
    case '/outcomes':
      return <OutcomesPage />;
    case '/launch':
      return <LaunchPage />;
    case '/features':
      return <FeaturesPage />;
    case '/testing':
      return <TestingPage />;
    case '/about':
      return <AboutPage />;
    default:
      return <NotFoundPage />;
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Layout>
          <AppRoutes />
        </Layout>
      </AppProvider>
    </ErrorBoundary>
  );
}
