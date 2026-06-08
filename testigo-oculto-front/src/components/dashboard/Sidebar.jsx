import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Receipt, LogOut, Sliders
} from 'lucide-react';
import { decodeJwt } from '../../hooks/useDashboard';

// Helper to detect admin role from the current token in localStorage
function detectAdmin() {
  const token = localStorage.getItem('token') || '';
  if (!token) return false;
  try {
    const decoded = decodeJwt(token);
    if (!decoded) return false;
    const val = decoded.role || decoded.roles || decoded.authorities || decoded.authority;
    if (!val) return false;
    const ADMIN_VALUES = new Set(['ROLE_ADMIN', 'ADMIN']);
    if (typeof val === 'string') return ADMIN_VALUES.has(val.trim().toUpperCase());
    if (Array.isArray(val)) {
      return val.some(item => {
        const s = typeof item === 'string' ? item : (item?.authority ?? '');
        return ADMIN_VALUES.has(s.trim().toUpperCase());
      });
    }
  } catch {}
  return false;
}

export default function Sidebar({ activeTab, setActiveTab, categories, selectedCategory, onSelectCategory }) {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(detectAdmin);

  useEffect(() => {
    const handleLogin = () => {
      setIsAdmin(detectAdmin());
    };
    window.addEventListener('onLoginSuccess', handleLogin);
    return () => window.removeEventListener('onLoginSuccess', handleLogin);
  }, []);

  const onLogout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  const navItems = [
    { id: 'resumen',   icon: <LayoutDashboard size={16} />, label: 'Resumen'  },
    { id: 'historial', icon: <Receipt          size={16} />, label: 'Historial'},
    ...(isAdmin ? [{ id: 'admin', icon: <Sliders size={16} />, label: 'Administración' }] : []),
  ];

  return (
    <aside className="relative z-10 hidden md:flex w-60 shrink-0 flex-col border-r bg-zinc-950/95 backdrop-blur-md sidebar-bunker-metal">
      {/* Logo */}
      <div className="px-6 py-7 border-b border-forensic-amber-dim">
        <h1 className="text-sm font-black tracking-widest uppercase leading-none font-mono text-forensic-amber-tactical">
          TESTIGO OCULTO
        </h1>
        <p className="text-[8px] font-mono uppercase tracking-[0.35em] mt-1.5 text-crt-green">
          Consola de Inteligencia v2.0
        </p>
      </div>

      {/* Nav */}
      <nav aria-label="Navegación principal" className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              aria-selected={active}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-sm
                text-xs font-semibold uppercase tracking-wider transition-all duration-200
                focus-forensic cursor-pointer border group font-mono
                ${active
                  ? 'bg-deep-purple border-deep-purple text-ivory-white shadow-[0_2px_10px_rgba(108,62,138,0.2)]'
                  : 'bg-transparent border-transparent text-zinc-400 hover:text-[#B5A27A] hover:border-zinc-700 hover:bg-white/[0.01]'
                }
              `}
              style={{
                transitionTimingFunction: 'var(--ease-hover)',
              }}
            >
              <span className={active ? 'text-ivory-white' : 'text-zinc-400 group-hover:text-[#B5A27A] transition-colors'}>{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Categorías de Archivo */}
      {activeTab?.toLowerCase() === 'resumen' && categories && categories.length > 0 && (
        <div className="px-4 pb-4 border-t border-forensic-amber-dim animate-fade-in">
          <p className="font-mono text-[8px] uppercase tracking-[0.35em] text-zinc-600 py-3">
            // FILTRAR ARCHIVO
          </p>
          <div className="flex flex-col gap-1.5">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`w-full text-left px-4 py-3 font-mono text-[10px] transition-all uppercase rounded-sm border cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#B5A27A] text-zinc-950 border-[#B5A27A] font-bold shadow-[0_0_10px_rgba(181,162,122,0.3)]'
                    : 'bg-zinc-900/40 text-zinc-400 border-zinc-800/60 hover:text-[#B5A27A] hover:border-zinc-700 transition-colors duration-200'
                }`}
              >
                {cat === 'TODOS' ? 'VER TODO EL ARCHIVO' : cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Logout */}
      <div className="p-4 border-t border-forensic-amber-dim">
        <button
          id="sidebar-logout-btn"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-sm text-xs font-semibold uppercase tracking-wider text-dry-blood hover:text-dry-blood-hover hover:bg-red-950/10 transition-colors duration-200 cursor-pointer focus-forensic font-mono group border border-transparent hover:border-red-900/35"
        >
          <LogOut size={16} className="text-dry-blood group-hover:text-dry-blood-hover transition-colors duration-200" />
          Desconectar
        </button>
      </div>
    </aside>
  );
}
