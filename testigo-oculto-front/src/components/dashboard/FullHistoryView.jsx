import React from 'react';
import cassetteImg from '../../assets/cassette_manila.png';
import thumbnailImg from '../../assets/noir_thumbnail.png';

export default function FullHistoryView({ transactions, episodes, loading, pagination, onPageChange, onPlay }) {
  const formatStrictDate = (dateStr) => {
    if (!dateStr) return 'FECHA: -- -- ---- --:--';
    const date = new Date(dateStr);
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const day = String(date.getDate()).padStart(2, '0');
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `FECHA: ${day} ${month} ${year} ${hours}:${minutes}`;
  };

  const handleHistoryPlay = (tx, episodeTitle) => {
    const ep = episodes?.find(e => e.id === tx.toAccountId);
    if (ep) {
      onPlay(ep);
    } else {
      onPlay({
        id: tx.toAccountId,
        title: episodeTitle,
        description: 'Audición del caso registrado.'
      });
    }
  };

  return (
    <div className="bg-zinc-900/20 backdrop-blur-md border border-white/[0.05] p-8 rounded-2xl shadow-2xl flex-1 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.04] pb-4">
        <h2 className="text-sm font-extrabold uppercase tracking-widest text-zinc-300 font-sans">
          HISTORIAL DE REPRODUCCIÓN - AUDITORÍA DETALLADA
        </h2>
        {transactions?.length > 0 && (
          <span className="font-mono text-[10px] text-zinc-500">
            REGISTROS ENCONTRADOS: {transactions.length}
          </span>
        )}
      </div>

      {/* Lista de Registros */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 bg-zinc-950/40 border border-white/[0.03] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : transactions?.length > 0 ? (
          <div className="flex flex-col gap-4">
            {transactions.map((tx, i) => {
              const isCompleted = i % 2 === 0;
              const statusLabel = isCompleted ? 'VISTA COMPLETA (23m)' : 'PARCIAL (15m of 20m)';
              const isIngreso = tx.type?.toLowerCase() === 'ingreso';

              // If it's a deposit, the details can reflect dynamic transaction type
              const episodeTitle = tx.counterpartName || (isIngreso ? 'Recarga de Esencia' : 'Episodio Desconocido');
              const caseLabel = isIngreso ? 'TRANSACCIÓN DETECTADA' : `CASO_${tx.id?.slice(0, 6).toUpperCase() ?? '------'}`;

              // Selección estricta de la miniatura según el episodio real
              const ep = episodes?.find(e => e.id === tx.toAccountId);
              const isFeatured = ep && episodes && episodes.length > 0 && ep.id === episodes[0].id;
              const cardImg = isFeatured ? cassetteImg : thumbnailImg;

              return (
                <div
                  key={tx.id || i}
                  className="flex flex-col md:flex-row items-start md:items-center justify-between p-5 bg-zinc-950/60 border border-white/[0.03] rounded-xl hover:border-deep-purple/40 transition-all duration-200 gap-4"
                >
                  {/* Left Side: Thumbnail and details */}
                  <div className="flex items-center gap-5 min-w-0">
                    <img
                      src={cardImg}
                      alt="Miniatura de episodio"
                      className="w-14 h-14 rounded-lg object-cover flex-none border border-white/5"
                    />

                    <div className="min-w-0">
                      <h4 className="font-bold text-lg text-zinc-100 tracking-tight leading-snug line-clamp-1">
                        {episodeTitle}
                      </h4>
                      <p className="text-zinc-500 font-mono text-xs mt-0.5 uppercase tracking-wider">
                        {caseLabel}
                      </p>
                      
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[10px] text-zinc-400 font-mono">
                        <span className="text-deep-purple font-bold">{statusLabel}</span>
                        <span className="w-1 h-1 rounded-full bg-zinc-700 hidden sm:inline" />
                        <span className="text-zinc-500">{formatStrictDate(tx.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Actions */}
                  <div className="shrink-0 self-end md:self-center">
                    {isCompleted ? (
                      <button
                        onClick={() => handleHistoryPlay(tx, episodeTitle)}
                        className="border border-white/[0.08] hover:border-white/20 text-zinc-300 hover:text-white font-mono text-xs px-4 py-2 rounded bg-zinc-950 hover:bg-zinc-800 transition-all cursor-pointer"
                      >
                        REPRODUCIR DE NUEVO
                      </button>
                    ) : (
                      <button
                        onClick={() => handleHistoryPlay(tx, episodeTitle)}
                        className="border border-deep-purple hover:border-purple-400 text-purple-300 hover:text-white font-mono text-xs px-4 py-2 rounded bg-zinc-950 hover:bg-purple-950/20 transition-all cursor-pointer"
                      >
                        REANUDAR REPRODUCCIÓN
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center border border-dashed border-white/5 rounded-xl">
            <p className="text-zinc-600 font-mono text-xs">// NO SE HAN REGISTRADO EVIDENCIAS EN EL HISTORIAL</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-2 pt-4 border-t border-white/[0.04] text-[9px] uppercase font-mono tracking-widest text-zinc-500">
          <span>PÁGINA {pagination.currentPage + 1} DE {pagination.totalPages}</span>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(pagination.currentPage - 1)}
              disabled={pagination.isFirstPage || loading}
              className="px-3 py-1.5 rounded border border-white/[0.08] hover:border-purple-500/30 text-zinc-300 hover:text-white disabled:opacity-20 transition-all cursor-pointer"
            >
              ← Anterior
            </button>
            <button
              onClick={() => onPageChange(pagination.currentPage + 1)}
              disabled={pagination.isLastPage || loading}
              className="px-3 py-1.5 rounded border border-white/[0.08] hover:border-purple-500/30 text-zinc-300 hover:text-white disabled:opacity-20 transition-all cursor-pointer"
            >
              Siguiente →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
