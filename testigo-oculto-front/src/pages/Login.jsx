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
      
      // Dispatch custom event to notify listeners
      window.dispatchEvent(new CustomEvent('onLoginSuccess', { detail: { token } }));
      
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
    <div 
      className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        backgroundImage: `
          radial-gradient(ellipse 120% 120% at 50% 50%, transparent 20%, rgba(0, 0, 0, 0.95) 100%),
          linear-gradient(180deg, rgba(30, 28, 25, 0.65) 0%, rgba(10, 10, 12, 0.85) 100%),
          radial-gradient(circle at 20% 30%, rgba(181, 162, 122, 0.18) 0%, transparent 80%),
          linear-gradient(to right, rgba(255, 255, 255, 0.02), transparent 95%)
        `,
        backgroundColor: '#0c0c0f'
      }}
    >
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-700 p-8 rounded-none relative shadow-[0_25px_60px_-15px_rgba(0,0,0,0.95)] z-10">
        {/* Remaches de terminal militar de control antiguo */}
        <div className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-zinc-800 border border-zinc-950 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]" />
        <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-zinc-800 border border-zinc-950 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]" />
        <div className="absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full bg-zinc-800 border border-zinc-950 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]" />
        <div className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-zinc-800 border border-zinc-950 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]" />
        
        <h2 className="text-2xl font-black mb-6 tracking-widest uppercase font-mono text-center" style={{ color: '#B5A27A', textShadow: '0 0 5px rgba(181, 162, 122, 0.4)' }}>
          Identificación <span className="text-zinc-500 text-xs ml-1 font-sans font-medium uppercase tracking-normal">[Required]</span>
        </h2>
        
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          <div>
            <label className="block text-[10px] uppercase text-[#A1A1AA] mb-1.5 ml-1 font-mono tracking-widest font-bold">Sujeto / Usuario</label>
            <input
              type="text"
              className="w-full bg-black border border-zinc-800 text-[#4F6D56] font-mono text-xs focus:border-zinc-600 focus:ring-0 rounded-none px-4 py-3 placeholder:text-zinc-800 focus:outline-none transition-colors"
              placeholder="Introduce tu nombre de dueño..."
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              required
            />
          </div>
          
          <div>
            <label className="block text-[10px] uppercase text-[#A1A1AA] mb-1.5 ml-1 font-mono tracking-widest font-bold">Código de Acceso</label>
            <input
              type="password"
              className="w-full bg-black border border-zinc-800 text-[#4F6D56] font-mono text-xs focus:border-zinc-600 focus:ring-0 rounded-none px-4 py-3 placeholder:text-zinc-800 focus:outline-none transition-colors"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="bg-red-950/15 border-l-2 border-red-600 p-2 mt-2">
              <p className="text-red-500 text-[10px] font-mono leading-tight">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#B5A27A] hover:bg-[#c5b38a] text-zinc-950 font-bold py-4 rounded-none mt-4 hover:shadow-[0_0_15px_rgba(181,162,122,0.3)] transition-all duration-300 active:scale-95 disabled:opacity-50 uppercase tracking-[0.2em] text-xs cursor-pointer"
          >
            {loading ? 'Sincronizando...' : 'Reclamar Esencia'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;