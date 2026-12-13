import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../store.jsx';

// Keeps each portal to its own role. This is a demo-level check in the browser:
// the server must enforce roles again once it is connected.
export default function RequireRole({ role, children }) {
  const { role: current } = useStore();
  const { pathname, search } = useLocation();
  if (current === role) return children;
  const login = role === 'admin' ? '/admin/login' : '/login';
  return <Navigate to={login} replace state={{ from: pathname + search, role }} />;
}
