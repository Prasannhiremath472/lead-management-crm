import React from 'react';
import { AuthProvider } from './services/authContext';
import { AppRoutes } from './routes/AppRoutes';

/** Student portal + admin CRM + console (everything behind sign-in). */
const CrmApp: React.FC = () => (
  <AuthProvider>
    <AppRoutes />
  </AuthProvider>
);

export default CrmApp;
