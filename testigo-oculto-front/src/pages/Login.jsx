import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';

function Login() {
  const [ownerName, setOwnerName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Inicializamos el navegador de rutas
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Petición al búnker de Java
      const response = await api.post('/auth/login', { ownerName, password });
      const token = response.data.token;
      
      // Almacenamos la llave JWT
      localStorage.setItem('token', token);
      
      // Redirección inmediata a la consola de operaciones
      navigate('/dashboard');
      
    } catch (err) {
      setError('Credenciales inválidas. Las sombras no te reconocen.');
      console.error("Fallo de autenticación:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-[#0f0f0f] border border-purple-900/30 rounded-2xl backdrop-blur-md w-full max-w-md shadow-2xl shadow-purple-900/20">
      <h2 className="text-2xl font-black text-white mb-6 tracking-widest uppercase italic">
        Identificación <span className="text-purple-600 font-mono text-sm not-italic ml-2">[Required]</span>
      </h2>
      
      <form onSubmit={handleSubmit} className="w-full space-y-4">
        <div>
          <label className="block text-[10px] uppercase text-gray-500 mb-1 ml-1 font-mono tracking-tighter">Sujeto / Usuario</label>
          <input
            type="text"
            className="w-full bg-black/50 border border-purple-900/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-600 transition-all placeholder:text-gray-800"
            placeholder="Introduce tu nombre de dueño..."
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            required
          />
        </div>
        
        <div>
          <label className="block text-[10px] uppercase text-gray-500 mb-1 ml-1 font-mono tracking-tighter">Código de Acceso</label>
          <input
            type="password"
            className="w-full bg-black/50 border border-purple-900/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-600 transition-all placeholder:text-gray-800"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && (
          <div className="bg-red-900/10 border-l-2 border-red-600 p-2 mt-2">
            <p className="text-red-500 text-[10px] font-mono leading-tight">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-purple-700 hover:bg-purple-600 text-white font-black py-4 rounded-lg mt-4 transition-all active:scale-95 disabled:opacity-50 uppercase tracking-[0.2em] text-xs shadow-lg shadow-purple-900/40"
        >
          {loading ? 'Sincronizando...' : 'Reclamar Esencia'}
        </button>
      </form>
    </div>
  );
}

export default Login;