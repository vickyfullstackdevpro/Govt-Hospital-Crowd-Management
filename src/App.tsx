/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GlobalProvider, useGlobalContext } from './context/GlobalContext';
import { Layout } from './components/Layout';
import { PatientView } from './components/patient/PatientView';
import { HospitalView } from './components/hospital/HospitalView';
import { ErrorBoundary } from './components/ErrorBoundary';

const AppContent = () => {
  const { viewMode } = useGlobalContext();

  return (
    <Layout>
      {viewMode === 'patient' ? <PatientView /> : <HospitalView />}
    </Layout>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <GlobalProvider>
        <AppContent />
      </GlobalProvider>
    </ErrorBoundary>
  );
}
