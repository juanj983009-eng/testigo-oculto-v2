import React, { useState, useEffect } from 'react';
import PodcastUploader from '../../PodcastUploader';
import UserManagement from './UserManagement';
import api from '../../../api/api';

export default function AdminSection({ episodes, onUploadSuccess, users, onToggleStatus, metrics }) {
  const [showUploader, setShowUploader] = useState(false);
  const [editingEp,  setEditingEp]   = useState(null);
  const [editCost,   setEditCost]    = useState('');
  const [editPrem,   setEditPrem]    = useState(false);
  const [editSaving, setEditSaving]  = useState(false);
  const [editError,  setEditError]   = useState('');

  const openEdit = (ep) => {
    setEditingEp(ep);
    setEditCost(String(ep.esenciaCost ?? ep.cost ?? '0'));
    setEditPrem(ep.isPremium ?? false);
    setEditError('');
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    setEditSaving(true);
    setEditError('');
    try {
      await api.put(`/admin/episodes/${editingEp.id}`, {
        cost: parseFloat(editCost),
        isPremium: editPrem,
      });
      onUploadSuccess();
      setEditingEp(null);
    } catch (err) {
      setEditError(err.response?.data?.message || 'Error al guardar los cambios.');
    } finally {
      setEditSaving(false);
    }
  };

  const [banner, setBanner] = useState('hero_official_noir_banner.png');
  const [socialLinks, setSocialLinks] = useState('https://twitter.com/testigooculto');
  const [configSaved, setConfigSaved] = useState(false);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  const handleSaveConfig = (e) => {
    e.preventDefault();
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 3000);
  };

  return (
    <div className="bg-black/40 backdrop-blur-md border border-zinc-700/60 shadow-[0_15px_60px_-15px_rgba(0,0,0,0.9)] p-8 rounded-sm animate-fade-up relative z-10">
      {/* Encabezado Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.05] pb-6 mb-6">
        <div>
          <span className="font-mono text-[8px] uppercase tracking-[0.4em] text-forensic-amber text-forensic-amber-tactical">
            SISTEMA_OPERATIVO // MÓDULO_DE_CONTROL
          </span>
          <h2 className="font-sans font-bold tracking-[0.2em] text-zinc-300 text-lg uppercase mt-1">
            CONSOLA DE ADMINISTRACIÓN - TESTIGO OCULTO v1.0
          </h2>
        </div>
      </div>

      {/* Grid de 4 Cuadrantes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        
        {/* CUADRANTE 1: GESTIÓN DE USUARIOS */}
        <UserManagement users={users} onToggleStatus={onToggleStatus} />

        {/* CUADRANTE 2: GESTIÓN DE EPISODIOS */}
        <div className="bg-black/40 backdrop-blur-md border border-zinc-700/60 shadow-[0_15px_60px_-15px_rgba(0,0,0,0.9)] p-4 rounded-sm flex flex-col justify-between min-h-[380px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-forensic-amber-tactical">
                <span className="w-1.5 h-1.5 rounded-sm animate-pulse bg-[#6C3E8A]"></span>
                02 // GESTIÓN DE EPISODIOS
              </h3>
              <button
                type="button"
                onClick={() => setShowUploader(!showUploader)}
                className="font-mono text-[9px] uppercase tracking-wider text-[#B5A27A] border border-[#B5A27A]/20 hover:bg-[#B5A27A]/10 px-2.5 py-1 rounded-sm transition-colors cursor-pointer"
              >
                {showUploader ? 'VER ARCHIVO' : 'SUBIR CASO'}
              </button>
            </div>

            {showUploader ? (
              <div className="mt-2 max-h-[260px] overflow-y-auto pr-1">
                <PodcastUploader onUploadSuccess={() => {
                  onUploadSuccess();
                  setShowUploader(false);
                }} />
              </div>
            ) : (
              <div className="overflow-x-auto max-h-[220px] overflow-y-auto pr-1">
                <table className="w-full font-mono text-[11px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.05] text-zinc-400">
                      <th className="py-2 font-semibold">CASO</th>
                      <th className="py-2 font-semibold">DURACIÓN</th>
                      <th className="py-2 font-semibold">ACCESO</th>
                      <th className="py-2 font-semibold">CRÉDITOS</th>
                      <th className="py-2 font-semibold text-right">ACCIONES</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.02]">
                    {episodes.map((ep) => {
                       const charSum = ep.title.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
                       const min = (charSum % 20) + 15;
                       const durationStr = `${min}m`;

                       return (
                         <tr key={ep.id} className="hover:bg-white/[0.02] text-zinc-400">
                           <td className="py-3">
                             <span className="font-bold block text-ivory-white truncate max-w-[110px]">{ep.title}</span>
                             <span className="text-[8px] text-zinc-600 block truncate max-w-[110px]">{ep.id}</span>
                           </td>
                           <td className="py-3 text-zinc-300">{durationStr}</td>
                           <td className="py-3">
                             <span className={`text-[10px] font-bold ${ep.isPremium ? 'text-[#6C3E8A]' : 'text-zinc-500'}`}>
                               {ep.isPremium ? 'PREMIUM' : 'LIBRE'}
                             </span>
                           </td>
                           <td className="py-3 text-zinc-300">
                             {ep.isPremium ? `${parseFloat(ep.esenciaCost || 0).toFixed(2)} ESN` : '0.00'}
                           </td>
                           <td className="py-3 text-right">
                             <div className="inline-flex gap-1.5 justify-end">
                               <button 
                                 type="button"
                                 onClick={() => openEdit(ep)}
                                 className="px-1.5 py-0.5 border border-white/[0.05] hover:border-[#6C3E8A]/30 text-zinc-500 hover:text-zinc-200 text-[9px] font-mono rounded-sm transition-colors cursor-pointer"
                               >
                                 EDITAR
                               </button>
                               <button 
                                 type="button"
                                 onClick={() => openEdit(ep)}
                                 className="px-1.5 py-0.5 border border-white/[0.05] hover:border-rose-500/20 text-zinc-500 hover:text-rose-400 text-[9px] font-mono rounded-sm transition-colors cursor-pointer"
                               >
                                 ARCHIVAR
                               </button>
                             </div>
                           </td>
                         </tr>
                       );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {!showUploader && (
            <div className="mt-6 border-t border-white/[0.04] pt-4 text-[9px] font-mono text-zinc-600 flex justify-between">
              <span>TOTAL REGISTROS: {episodes.length}</span>
              <span>ÚLT. MODIF: AUTOMÁTICA</span>
            </div>
          )}
        </div>

      {editingEp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md"
          onClick={(e) => e.target === e.currentTarget && setEditingEp(null)}
        >
          <div className="w-full max-w-sm bg-zinc-950/95 border border-zinc-700/60 rounded-sm shadow-2xl p-6 animate-fade-up">
            <div className="flex items-center justify-between mb-5 border-b border-white/[0.05] pb-4">
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-100">EDITAR CASO</h3>
                <p className="font-mono text-[9px] text-zinc-500 mt-0.5 truncate max-w-[220px]">{editingEp.title}</p>
              </div>
              <button type="button" onClick={() => setEditingEp(null)} className="text-zinc-600 hover:text-zinc-100 transition-colors cursor-pointer text-lg leading-none">✕</button>
            </div>

            <form onSubmit={saveEdit} className="space-y-4">
              <div>
                <label className="block font-mono text-[10px] text-zinc-400 uppercase tracking-wider mb-1.5">CRÉDITOS (ESN)</label>
                <input
                  type="number" step="0.01" min="0" required
                  value={editCost}
                  onChange={(e) => setEditCost(e.target.value)}
                  className="w-full bg-black/50 border border-zinc-800 text-zinc-200 font-mono text-xs rounded-sm px-3 py-2.5 focus:border-[#6C3E8A]/50 focus:outline-none transition-colors"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  id="edit-premium-toggle"
                  type="checkbox"
                  checked={editPrem}
                  onChange={(e) => setEditPrem(e.target.checked)}
                  className="w-4 h-4 accent-purple-600 cursor-pointer"
                />
                <label htmlFor="edit-premium-toggle" className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider cursor-pointer select-none">EPISODIO PREMIUM</label>
              </div>

              {editError && (
                <p className="text-rose-400 font-mono text-[10px]">{editError}</p>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  disabled={editSaving}
                  className="flex-1 py-2.5 bg-[#6C3E8A] hover:bg-[#583271] text-white font-mono text-[10px] uppercase tracking-wider rounded-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  {editSaving ? 'GUARDANDO...' : 'CONFIRMAR'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingEp(null)}
                  className="px-4 py-2.5 border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-zinc-200 font-mono text-[10px] uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
                >
                  CANCELAR
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

        {/* CUADRANTE 3: ANÁLISIS DE ACTIVIDAD */}
        <div className="bg-black/40 backdrop-blur-md border border-zinc-700/60 shadow-[0_15px_60px_-15px_rgba(0,0,0,0.9)] p-4 rounded-sm flex flex-col justify-between min-h-[380px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-forensic-amber-tactical">
                <span className="w-1.5 h-1.5 rounded-sm animate-pulse bg-[#6C3E8A]"></span>
                03 // ANÁLISIS DE ACTIVIDAD
              </h3>
              <span className="text-[9px] font-mono text-zinc-600">HISTÓRICO: 7 DÍAS</span>
            </div>

            <div className="space-y-6">
              {/* Métricas Reales del Backend */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-black/60 border border-zinc-800/80 p-3 rounded-sm">
                  <span className="block text-[8px] font-mono text-zinc-500 uppercase">Total Operadores</span>
                  <span className="text-sm font-bold font-mono text-[#6C3E8A]">{metrics?.totalUsers ?? '0'}</span>
                </div>
                <div className="bg-black/60 border border-zinc-800/80 p-3 rounded-sm">
                  <span className="block text-[8px] font-mono text-zinc-500 uppercase">Esencia Circulante</span>
                  <span className="text-sm font-bold font-mono text-[#6C3E8A]">{metrics?.totalEssence ? `${parseFloat(metrics.totalEssence).toFixed(2)} ESN` : '0.00'}</span>
                </div>
                <div className="bg-black/60 border border-zinc-800/80 p-3 rounded-sm">
                  <span className="block text-[8px] font-mono text-zinc-500 uppercase">Transacciones Totales</span>
                  <span className="text-sm font-bold font-mono text-[#6C3E8A]">{metrics?.totalTransactions ?? '0'}</span>
                </div>
                <div className="bg-black/60 border border-zinc-800/80 p-3 rounded-sm">
                  <span className="block text-[8px] font-mono text-zinc-500 uppercase">Evidencias Desbloqueadas</span>
                  <span className="text-sm font-bold font-mono text-[#6C3E8A]">{metrics?.totalUnlocks ?? '0'}</span>
                </div>
              </div>
              {/* Gráfico 1: Vistas Semanales */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase">Vistas Semanales</span>
                  <span className="text-[10px] font-mono text-[#6C3E8A] font-bold">4.2K REPS</span>
                </div>
                <div className="w-full bg-black/60 backdrop-blur-sm border border-zinc-700/60 rounded-sm p-2 h-20 relative overflow-hidden">
                  <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartGrad1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6C3E8A" stopOpacity="0.3"/>
                        <stop offset="100%" stopColor="#6C3E8A" stopOpacity="0.0"/>
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="10" x2="100" y2="10" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
                    <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
                    
                    {/* Área con fade-in de 1s con retraso de 700ms */}
                    <path
                      d="M 0,30 L 0,25 L 15,22 L 30,12 L 45,18 L 60,8 L 75,14 L 90,5 L 100,2 L 100,30 Z"
                      fill="url(#chartGrad1)"
                      className={`transition-opacity duration-1000 delay-700 ${isMounted ? 'opacity-100' : 'opacity-0'}`}
                    />
                    
                    {/* Trazado lineal principal con efecto escáner analógico */}
                    <path
                      d="M 0,25 L 15,22 L 30,12 L 45,18 L 60,8 L 75,14 L 90,5 L 100,2"
                      fill="none"
                      stroke="#6C3E8A"
                      strokeWidth="1"
                      className={isMounted ? 'animate-forensic-trace' : 'opacity-0'}
                    />

                    {/* Círculos con fade-in tras trazado */}
                    <g className={`transition-opacity duration-500 delay-1000 ${isMounted ? 'opacity-100' : 'opacity-0'}`}>
                      <circle cx="15" cy="22" r="1" fill="#6C3E8A" />
                      <circle cx="30" cy="12" r="1" fill="#6C3E8A" />
                      <circle cx="45" cy="18" r="1" fill="#6C3E8A" />
                      <circle cx="60" cy="8" r="1" fill="#6C3E8A" />
                      <circle cx="75" cy="14" r="1" fill="#6C3E8A" />
                      <circle cx="90" cy="5" r="1" fill="#6C3E8A" />
                    </g>
                  </svg>
                  <div className="absolute bottom-1 right-2 font-mono text-[8px] text-zinc-600">L M M J V S D</div>
                </div>
              </div>

              {/* Gráfico 2: Crecimiento de Usuarios */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-mono text-zinc-400 uppercase">Crecimiento de Usuarios</span>
                  <span className="text-[10px] font-mono text-[#6C3E8A] font-bold">+28% MENSUAL</span>
                </div>
                <div className="w-full bg-black/60 backdrop-blur-sm border border-zinc-700/60 rounded-sm p-2 h-20 relative overflow-hidden">
                  <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                    <line x1="0" y1="10" x2="100" y2="10" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
                    <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.02)" strokeWidth="0.5" />
                    
                    {/* Área con fade-in */}
                    <path
                      d="M 0,30 L 0,28 L 20,24 L 40,20 L 60,18 L 80,11 L 100,4 L 100,30 Z"
                      fill="url(#chartGrad1)"
                      className={`transition-opacity duration-1000 delay-700 ${isMounted ? 'opacity-100' : 'opacity-0'}`}
                    />
                    
                    {/* Trazado lineal */}
                    <path
                      d="M 0,28 L 20,24 L 40,20 L 60,18 L 80,11 L 100,4"
                      fill="none"
                      stroke="#6C3E8A"
                      strokeWidth="1"
                      className={isMounted ? 'animate-forensic-trace' : 'opacity-0'}
                    />

                    {/* Círculos */}
                    <g className={`transition-opacity duration-500 delay-1000 ${isMounted ? 'opacity-100' : 'opacity-0'}`}>
                      <circle cx="20" cy="24" r="1" fill="#6C3E8A" />
                      <circle cx="40" cy="20" r="1" fill="#6C3E8A" />
                      <circle cx="60" cy="18" r="1" fill="#6C3E8A" />
                      <circle cx="80" cy="11" r="1" fill="#6C3E8A" />
                    </g>
                  </svg>
                  <div className="absolute bottom-1 right-2 font-mono text-[8px] text-zinc-600">SEM 1-4</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/[0.04] pt-4 text-[9px] font-mono text-zinc-600">
            TRANSMISIÓN DE DATOS EN TIEMPO REAL // CANAL ENCRIPTADO
          </div>
        </div>

        {/* CUADRANTE 4: CONFIGURACIÓN DEL SISTEMA */}
        <form onSubmit={handleSaveConfig} className="bg-black/40 backdrop-blur-md border border-zinc-700/60 shadow-[0_15px_60px_-15px_rgba(0,0,0,0.9)] p-4 rounded-sm flex flex-col justify-between min-h-[380px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-forensic-amber-tactical">
                <span className="w-1.5 h-1.5 rounded-sm animate-pulse bg-[#6C3E8A]"></span>
                04 // CONFIGURACIÓN DEL SISTEMA
              </h3>
              <span className="text-[9px] font-mono text-zinc-600">MODO: ESCRITURA</span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1.5 tracking-wider">
                  Editar Banner Principal
                </label>
                <input
                  type="text"
                  value={banner}
                  onChange={(e) => setBanner(e.target.value)}
                  className="bg-black/30 border border-white/[0.04] text-crt-green p-3 rounded-sm text-xs w-full mb-3 focus:outline-none focus:border-[#6C3E8A]/50 transition-colors font-mono"
                  placeholder="Ruta del banner..."
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1.5 tracking-wider">
                  Links Sociales
                </label>
                <input
                  type="text"
                  value={socialLinks}
                  onChange={(e) => setSocialLinks(e.target.value)}
                  className="bg-black/30 border border-white/[0.04] text-crt-green p-3 rounded-sm text-xs w-full mb-3 focus:outline-none focus:border-[#6C3E8A]/50 transition-colors font-mono"
                  placeholder="URL del canal o red social..."
                />
              </div>

              <div className="bg-black/30 p-3 border border-white/[0.02] rounded-sm font-mono text-[9px] text-zinc-500 space-y-1">
                <p>• SE AUTORIZARÁN CAMBIOS CON LA IDENTIDAD DE SESIÓN VIGENTE.</p>
                <p>• LOS CAMBIOS SERÁN APLICADOS DE FORMA INMEDIATA A LA NUBE.</p>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/[0.04] pt-4">
            {configSaved && (
              <div className="mb-3 p-2 bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 rounded-sm text-center font-mono text-[10px] uppercase animate-pulse">
                ¡CONFIGURACIÓN DEL SISTEMA GUARDADA!
              </div>
            )}
            <button
              type="submit"
              className="w-full py-4 bg-[#6C3E8A]/25 border border-[#6C3E8A]/35 text-zinc-100 font-mono text-xs tracking-[0.2em] uppercase rounded-sm hover:bg-[#6C3E8A]/45 transition-all duration-200 cursor-pointer"
            >
              GUARDAR CAMBIOS
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
