import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import FullScreenLoader from './ui/FullScreenLoader';

export default function GuestOnly({ children }) {
  const { isAuthenticated, initializing } = useAuth();

  if (initializing) return <FullScreenLoader />;

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
