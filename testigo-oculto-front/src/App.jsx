import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import './index.css';

/**
 * ProtectedRoute — Escudo de acceso del búnker.
 * Valida la presencia del token JWT antes de renderizar la ruta protegida.
 * Sin token → redirección inmediata a /login (no se puede sortear manualmente).
 */
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* El Home redirige al Login */}
        <Route path="/" element={<Navigate to="/login" />} />

        <Route path="/login" element={
          <div className="flex min-h-screen w-full items-center justify-center bg-[#0a0a0a] p-4">
            <Login />
          </div>
        } />

        {/* Ruta protegida: requiere token JWT válido */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;