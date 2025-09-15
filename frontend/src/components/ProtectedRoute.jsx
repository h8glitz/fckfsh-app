import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children, requireAuth = true }) => {
  const { isAuthenticated, loading, isInitialized } = useAuth();
  const location = useLocation();

  // Показываем загрузчик, пока не завершилась первоначальная проверка
  if (!isInitialized || loading) {
    return <LoadingSpinner />;
  }

  // Логика для защищенных роутов
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Логика для публичных роутов (например, страница входа), которые не должны быть доступны авторизованным пользователям
  if (!requireAuth && isAuthenticated) {
    return <Navigate to="/profile" replace />;
  }

  return children;
};

export default ProtectedRoute;