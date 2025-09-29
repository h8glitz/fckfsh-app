import { BrowserRouter } from 'react-router-dom';
import AppProviders from '../providers/AppProviders';
import AppRoutes from './AppRoutes';

const AppRouter = () => (
  <BrowserRouter>
    <AppProviders>
      <AppRoutes />
    </AppProviders>
  </BrowserRouter>
);

export default AppRouter;