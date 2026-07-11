import React, { useState, useEffect } from 'react';
import { useDashboard } from '../hooks/useDashboard';
import Sidebar from '../components/dashboard/Sidebar';
import StatsBar from '../components/dashboard/StatsBar';
import EpisodesSection from '../components/dashboard/EpisodesSection';
import TimelineColumn from '../components/dashboard/TimelineColumn';
import FullHistoryView from '../components/dashboard/FullHistoryView';
import TransferModal from '../components/dashboard/TransferModal';
import FloatingPlayer from '../components/dashboard/FloatingPlayer';
import MobileNav from '../components/dashboard/MobileNav';
import AdminSection from '../components/dashboard/AdminSection/AdminSection';
import boardBackground from '../assets/board_background.webp';
import portadaImg from '../assets/portada.webp';
import { Play, Pause, Unlock } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════
   DASHBOARD PAGE — Orquestador de presentación
   Toda la lógica reside en el hook custom useDashboard.js
═══════════════════════════════════════════════════════════════ */
function DashboardPage() {
  const fullText = "Un archivo de investigaciones que el sistema intentó borrar. Cada bitácora contiene transmisiones de onda corta, análisis forenses y documentos clasificados. Solo aquellos con suficiente Esencia acceden a los niveles más profundos.";
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let index = 0;
    setDisplayedText("");
    const timer = setInterval(() => {
      if (index < fullText.length) {
        setDisplayedText(fullText.slice(0, index + 1));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 20); // Intervalo de 20ms para una velocidad analógica fluida

    return () => clearInterval(timer); // Cleanup crucial para evitar fugas de memoria
  }, []);

  const {
    // Identidad
    token, username, isAdmin,
    // Datos
    account, freeEpisodes, premiumEpisodes, filteredFree, filteredPremium, activeEpisode, pagination,
    // Filtros
    CATEGORIES, selectedCategory, setSelectedCategory, searchTerm, setSearchTerm,
    // Datos de administración
    users, metrics, handleToggleUserStatus,
    // UI
    loading, activeTab, setActiveTab, modalOpen, prefilledCase,
    // Handlers
    handlePageChange, handleOpenUnlockModal, handleUnlockSuccess,
    handlePlayClick, handleClosePlayer, handleLogout,
    setModalOpen, fetchData,
  } = useDashboard();

  const TRAILER_ID = 'b734b07c-b7dc-25d8-345e-b8ee8f8871e8';
  const allEpisodes = [...freeEpisodes, ...premiumEpisodes];

  return (
    <>
      {/* Modal de Desbloqueo */}
      <TransferModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleUnlockSuccess}
        prefilledCase={prefilledCase}
      />

      {/* Layout raíz */}
      <div className="flex min-h-screen text-zinc-300 pb-28 md:pb-0 relative overflow-hidden">
        {/* Fondo Cork/Tablero con Filtro de Intensificación */}
        <div 
          className="absolute inset-0 pointer-events-none bg-cover bg-center bg-fixed z-0"
          style={{
            backgroundImage: `url(${boardBackground})`,
            filter: 'contrast(1.1) brightness(0.8) saturate(0.9)',
          }}
        />
        {/* Capa de Viñeta y Lámpara de Mesa */}
        <div className="absolute inset-0 pointer-events-none bunker-lamp-light" />
        
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          categories={CATEGORIES}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative z-10 py-10 pr-12 pl-10">

          {/* Header */}
          <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12 shrink-0">
            <div>
              <p className="font-mono text-[8px] uppercase tracking-[0.4em] mb-2 text-zinc-500">
                ESTACIÓN_FORENSE // ID_OPERADOR: {username || account.ownerName || '—'}
              </p>
              <h2 className="font-black uppercase tracking-tighter leading-none consola-header-title">
                Consola de Operaciones
              </h2>
              <p className="font-mono text-[8px] mt-2 uppercase tracking-[0.3em] text-purple-500/40">
                RANGO: {isAdmin ? 'ADMINISTRADOR' : 'OYENTE'} — STATUS: {loading ? 'SINCRONIZANDO…' : 'ONLINE'}
              </p>
            </div>
            <button
              id="open-transfer-modal-btn"
              onClick={() => handleOpenUnlockModal(null)}
              className="flex items-center gap-2 font-black uppercase tracking-widest text-[11px] text-white transition-all active:scale-[0.97] shrink-0 cursor-pointer focus-forensic btn-unlock-evidences animate-fade-in"
            >
              <Unlock size={14} />
              Desbloquear Evidencias
            </button>
          </header>

          {/* Contenido condicional por pestaña activa */}
          {activeTab === 'admin' && isAdmin ? (
            <div className="flex-1 animate-fade-up">
              <AdminSection 
                episodes={allEpisodes} 
                onUploadSuccess={() => fetchData(0)} 
                users={users}
                onToggleStatus={handleToggleUserStatus}
                metrics={metrics}
              />
            </div>

          ) : activeTab === 'historial' ? (
            <div className="flex-1 min-h-0 animate-fade-up">
              <FullHistoryView
                transactions={account.transactions}
                episodes={allEpisodes}
                loading={loading}
                pagination={pagination}
                onPageChange={handlePageChange}
                onPlay={handlePlayClick}
              />
            </div>

          ) : (
            /* Vista de Oyente (resumen) */
            <div className="flex-1 flex flex-col gap-10 animate-fade-up">

              {/* Portada Oficial del Podcast - Hero Dinámico */}
              <div className="relative w-full min-h-[360px] flex items-end overflow-hidden rounded-xl border border-white/[0.08] mb-8 z-10 shadow-2xl">
                <img 
                  src={portadaImg} 
                  alt="Portada Testigo Oculto" 
                  className="absolute inset-0 w-full h-full object-cover z-0 filter brightness-[0.7] contrast-[1.1]" 
                  loading="lazy"
                />
                
                {/* Capa de Degradado (Vignette) */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-1" />

                {/* Contenido Narrativo */}
                <div className="relative z-10 p-8 w-full flex flex-col md:flex-row justify-between items-end gap-6">
                  <p className="max-w-2xl text-zinc-200 text-sm md:text-base leading-relaxed font-light italic cursor-terminal-blink">
                    "{displayedText}"
                  </p>
                  
                  <button
                    id="hero-trailer-btn"
                    onClick={() => handlePlayClick({
                      id:          TRAILER_ID,
                      title:       'Tráiler Oficial — Testigo Oculto',
                      description: 'Sinopsis oficial del podcast. Las sombras guardan verdades que el sistema intentó borrar.',
                    })}
                    className="flex items-center gap-3 px-6 py-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-full hover:bg-white/10 transition-all group cursor-pointer font-mono text-xs tracking-wider text-zinc-100 shrink-0 select-none animate-fade-in"
                  >
                    {activeEpisode?.id === TRAILER_ID ? (
                      <Pause size={12} className="text-red-500 animate-pulse" />
                    ) : (
                      <Play size={12} className="fill-zinc-300 stroke-zinc-300 ml-0.5" />
                    )}
                    <span>TRÁILER OFICIAL // CALIBRAR RECEPTORES</span>
                  </button>
                </div>
              </div>

              {/* StatsBar */}
              <StatsBar
                account={account}
                pagination={pagination}
                loading={loading}
              />

              {/* Grid 12 columnas: 7 muro de investigaciones + 5 bitácora */}
              <div className="grid grid-cols-12 gap-8 flex-1">

                {/* Muro de investigaciones: columnas 1-7 */}
                <div className="col-span-12 xl:col-span-7 flex flex-col">
                  <EpisodesSection
                    filteredFree={filteredFree}
                    filteredPremium={filteredPremium}
                    selectedCategory={selectedCategory}
                    currentPlayingId={activeEpisode?.id}
                    onPlay={handlePlayClick}
                    onUnlock={handleOpenUnlockModal}
                    loading={loading}
                  />
                </div>

                {/* Bitácora Personal: columnas 8-12 */}
                <div className="col-span-12 xl:col-span-5 flex flex-col bg-zinc-900/20 backdrop-blur-sm border border-white/[0.04] p-6 rounded-2xl relative z-10">
                  <TimelineColumn
                    transactions={account.transactions}
                    loading={loading}
                    pagination={pagination}
                    onPageChange={handlePageChange}
                    onShowAll={() => setActiveTab('historial')}
                  />
                </div>

              </div>
            </div>
          )}

          {/* Nav móvil */}
          <MobileNav
            activeTab={activeTab}
            onTabChange={setActiveTab}
            isAdmin={isAdmin}
            onLogout={handleLogout}
          />

        </main>
      </div>

      {/* Reproductor flotante */}
      {activeEpisode && (
        <FloatingPlayer
          episode={activeEpisode}
          token={token}
          onClose={handleClosePlayer}
        />
      )}
    </>
  );
}

export default DashboardPage;