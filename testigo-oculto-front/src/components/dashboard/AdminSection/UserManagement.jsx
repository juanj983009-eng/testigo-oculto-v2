import React, { useState } from 'react';

export default function UserManagement({ users, onToggleStatus }) {
  const [selectedUser, setSelectedUser] = useState(null);

  const toggleUserStatus = () => {
    if (!selectedUser) return;
    onToggleStatus(selectedUser.id);
    // Actualizar selectedUser localmente para reflejar el cambio
    setSelectedUser(prev => prev ? { ...prev, status: prev.status === 'ACTIVO' ? 'SUSPENDIDO' : 'ACTIVO' } : null);
  };

  return (
    <div className="bg-black/40 backdrop-blur-md border border-zinc-700/60 shadow-[0_15px_60px_-15px_rgba(0,0,0,0.9)] p-4 rounded-xl flex flex-col justify-between min-h-[380px]">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-forensic-amber-tactical">
            <span className="w-1.5 h-1.5 rounded-full animate-pulse bg-deep-purple"></span>
            01 // GESTIÓN DE USUARIOS
          </h3>
          <span className="text-[9px] font-mono text-zinc-600">DB_STATUS: CONECTADO</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full font-mono text-[11px] text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.05] text-zinc-400">
                <th className="py-2 font-semibold">SWITCH</th>
                <th className="py-2 font-semibold">USUARIO</th>
                <th className="py-2 font-semibold">ROL</th>
                <th className="py-2 font-semibold">ÚLT. CONEXIÓN</th>
                <th className="py-2 font-semibold text-right">ESTADO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.02]">
              {users.map((u) => {
                const isSelected = selectedUser?.id === u.id;
                return (
                  <tr 
                    key={u.id}
                    onClick={() => setSelectedUser(u)}
                    className={`cursor-pointer hover:bg-white/[0.02] transition-colors ${isSelected ? 'bg-zinc-800/30 text-white' : 'text-zinc-400'}`}
                  >
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleStatus(u.id);
                          if (selectedUser?.id === u.id) {
                            setSelectedUser(prev => prev ? { ...prev, status: prev.status === 'ACTIVO' ? 'SUSPENDIDO' : 'ACTIVO' } : null);
                          }
                        }}
                        className={`w-7 h-4 rounded-full p-0.5 transition-colors duration-200 cursor-pointer flex items-center ${
                          u.status === 'ACTIVO' ? 'bg-deep-purple' : 'bg-zinc-600'
                        }`}
                      >
                        <div
                          className={`w-3 h-3 rounded-full bg-white transition-transform duration-200 ${
                            u.status === 'ACTIVO' ? 'translate-x-3' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </td>
                    <td className="py-3 font-semibold text-ivory-white">{u.username}</td>
                    <td className="py-3 text-[10px] text-zinc-500">{u.role}</td>
                    <td className="py-3 text-[10px] text-zinc-500">{u.lastSeen}</td>
                    <td className="py-3 text-right">
                      <span 
                        className={`inline-flex items-center gap-1.5 font-mono text-[9px] uppercase font-bold ${
                          u.status === 'ACTIVO' ? 'text-status-active' : 'text-status-suspended'
                        }`}
                      >
                        <span 
                          className={`w-1.5 h-1.5 rounded-full ${
                            u.status === 'ACTIVO' ? 'bg-status-active' : 'bg-status-suspended'
                          }`} 
                        />
                        {u.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 border-t border-white/[0.04] pt-4 flex flex-col gap-2">
        {selectedUser ? (
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 bg-white/[0.01] p-2 rounded border border-white/[0.03]">
            <span>Seleccionado: <strong className="text-zinc-200">{selectedUser.username}</strong></span>
            <span className="text-zinc-500">[{selectedUser.status}]</span>
          </div>
        ) : (
          <span className="text-[10px] font-mono text-zinc-600 text-center py-2">
            Selecciona un operador de la lista para administrar su acceso
          </span>
        )}
        <button
          type="button"
          onClick={toggleUserStatus}
          disabled={!selectedUser}
          className={`w-full py-2.5 font-mono text-xs uppercase tracking-wider rounded border transition-all active:scale-[0.98] ${
            !selectedUser 
              ? 'border-white/[0.04] text-zinc-600 cursor-not-allowed'
              : 'border-zinc-700 bg-zinc-800/20 hover:bg-zinc-800/40 text-forensic-amber cursor-pointer'
          }`}
        >
          SUSPENDER/ACTIVAR
        </button>
      </div>
    </div>
  );
}
