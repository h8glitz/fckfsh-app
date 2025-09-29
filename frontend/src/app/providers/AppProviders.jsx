import { AuthProvider } from '@/features/auth';
import { DataProvider } from '../../context/DataContextMigration';
import { DataCacheProvider } from '@/features/data-cache';
import { SettingsProvider } from '../../context/SettingsContextMigration';
import { ModelProvider } from '../../context/ModelContextMigration';
import { ModelsProvider } from '@/features/3d-models';
import { SettingsProvider as AppSettingsProvider } from '@/features/app-settings';

const AppProviders = ({ children }) => (
  <AuthProvider>
    <AppSettingsProvider>
      <ModelsProvider>
        <DataCacheProvider>
          <DataProvider>
            <SettingsProvider>
              <ModelProvider>
                {children}
              </ModelProvider>
            </SettingsProvider>
          </DataProvider>
        </DataCacheProvider>
      </ModelsProvider>
    </AppSettingsProvider>
  </AuthProvider>
);

export default AppProviders;