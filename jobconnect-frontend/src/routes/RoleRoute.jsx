import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';

export default function RoleRoute({ allowedRoles, children }) {
  const { user, getDashboardPath } = useAuth();

  return (
    <ProtectedRoute>
      {user && allowedRoles.includes(user.role) ? (
        children
      ) : (
        <Navigate to={getDashboardPath()} replace />
      )}
    </ProtectedRoute>
  );
}
