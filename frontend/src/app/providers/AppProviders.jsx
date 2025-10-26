import { AuthProvider } from '@/features/auth';
import { DataCacheProvider } from '@/features/data-cache';
import { ModelsProvider } from '@/features/3d-models';
import { SettingsProvider as AppSettingsProvider } from '@/features/app-settings';
import { ThemeProvider } from './ThemeProvider';

const AppProviders = ({ children }) => (
  <ThemeProvider>
    <AuthProvider>
      <AppSettingsProvider>
        <ModelsProvider>
          <DataCacheProvider>{children}</DataCacheProvider>
        </ModelsProvider>
      </AppSettingsProvider>
    </AuthProvider>
  </ThemeProvider>
);

export default AppProviders;
