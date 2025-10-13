import { AuthProvider } from '@/features/auth';
import { DataCacheProvider } from '@/features/data-cache';
import { ModelsProvider } from '@/features/3d-models';
import { SettingsProvider as AppSettingsProvider } from '@/features/app-settings';

const AppProviders = ({ children }) => (
  <AuthProvider>
    <AppSettingsProvider>
      <ModelsProvider>
        <DataCacheProvider>
          {children}
        </DataCacheProvider>
      </ModelsProvider>
    </AppSettingsProvider>
  </AuthProvider>
);

export default AppProviders;