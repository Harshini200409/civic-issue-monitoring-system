import { Outlet } from 'react-router';
import { AuthProvider } from '../contexts/AuthContext';
import { DataProvider } from '../contexts/DataContext';
import { LanguageProvider } from '../contexts/LanguageContext';
import { Toaster } from '../components/ui/sonner';

export default function Root() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <DataProvider>
          <Outlet />
          <Toaster />
        </DataProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}