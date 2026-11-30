import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './services/authContext';
import { AppRoutes } from './routes/AppRoutes';
import { Toaster } from 'sonner';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" richColors closeButton />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
