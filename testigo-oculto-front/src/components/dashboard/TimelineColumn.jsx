import React from 'react';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';

const fmt = (n) => Number(n ?? 0).toFixed(2);

const formatDate = (d) => d
  ? new Date(d).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
  : '—';

export default function TimelineColumn({ transactions, loading, pagination, onPageChange, onShowAll }) {
  const SkeletonNode = () => (
    <div className="flex gap-4 animate-pulse">
      <div className="flex flex-col items-center">
        <div className="w-3.5 h-3.5 rounded-full bg-white/[0.06] mt-0.5 shrink-0" />
        <div className="flex-1 w-px bg-white/[0.03] mt-1 min-h-[2.5rem]" />
      </div>
      <div className="pb-6 flex-1 space-y-1.5 pt-0">
        <div className="h-3 w-2/3 bg-white/[0.05] rounded" />
        <div className="h-2 w-1/2 bg-white/[0.03] rounded" />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent animate-signal-pulse" />
          <h2 className="text-xs font-extrabold uppercase tracking-[0.3em] text-zinc-200 font-mono">
            Bitácora Personal
          </h2>
        </div>
        <div className="flex-1 h-px border-gradient-h" />
      </div>

      {/* Timeline */}
      <div className="relative pl-2">
        {loading ? (
          <div className="timeline-thread space-y-0">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonNode key={i} />)}
          </div>
        ) : transactions?.length > 0 ? (
          <div className="timeline-thread space-y-0">
            {transactions.map((tx, i) => {
              const isIngreso = (tx.type?.toLowerCase() ?? 'egreso') === 'ingreso';
              const isLast    = i === transactions.length - 1;
              return (
                <div key={tx.id ?? i} className="flex gap-4 group">
                  {/* Nodo + hilo */}
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-3.5 h-3.5 rounded-full mt-0.5 shrink-0 border transition-all ${
                        isIngreso
                          ? 'bg-green-500/20 border-green-500/50 group-hover:bg-green-500/40'
                          : 'bg-[#6C3E8A]/20 border-[#6C3E8A]/50 group-hover:bg-[#6C3E8A]/40'
                      }`}
                    />
                    {!isLast && (
                      <div className="flex-1 w-px mt-1 timeline-line-gradient" />
                    )}
                  </div>

                  {/* Contenido del nodo */}
                  <div className="pb-5 flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className={`text-[10px] font-black uppercase font-mono tracking-wider ${isIngreso ? 'text-signal' : 'text-accent'}`}>
                          {isIngreso ? '+' : '-'}{fmt(tx.amount)}
                        </span>
                        <p className="text-[10px] font-mono text-zinc-600 truncate mt-0.5" title={tx.counterpartName}>
                          {tx.counterpartName || 'Desconocido'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`inline-flex items-center gap-1 text-[9px] font-bold font-mono px-1.5 py-0.5 rounded-sm border ${
                          isIngreso
                            ? 'text-green-600 border-green-900/30 bg-green-950/15'
                            : 'text-[#6C3E8A] border-[#6C3E8A]/30 bg-[#6C3E8A]/10'
                        }`}>
                          {isIngreso ? <ArrowDownLeft size={8} /> : <ArrowUpRight size={8} />}
                          {isIngreso ? 'DEP' : 'CON'}
                        </span>
                        <p className="text-[9px] font-mono text-zinc-500 mt-1 text-right">{formatDate(tx.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-transparent rounded-sm p-8 text-center">
            <p className="text-xs text-zinc-700 italic">No hay rastros en el historial…</p>
          </div>
        )}
      </div>

      {/* Paginación / ver más */}
      {pagination.totalPages > 1 && (
        <div className="mt-2 flex items-center justify-between text-[9px] font-mono uppercase tracking-widest">
          <span className="text-zinc-500">PÁG {pagination.currentPage + 1}/{pagination.totalPages}</span>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(pagination.currentPage - 1)}
              disabled={pagination.isFirstPage || loading}
              className="px-2.5 py-1 rounded-sm bg-zinc-900/50 hover:bg-[#6C3E8A]/20 text-accent border border-accent/30 disabled:opacity-25 cursor-pointer transition-all focus-forensic"
            >← ANT</button>
            <button
              onClick={() => onPageChange(pagination.currentPage + 1)}
              disabled={pagination.isLastPage || loading}
              className="px-2.5 py-1 rounded-sm bg-zinc-900/50 hover:bg-[#6C3E8A]/20 text-accent border border-accent/30 disabled:opacity-25 cursor-pointer transition-all focus-forensic"
            >SIG →</button>
          </div>
        </div>
      )}

      <button
        onClick={onShowAll}
        className="mt-3 text-[10px] font-mono text-[#B5A27A] hover:text-[#c5b38a] transition-colors duration-200 ease-out uppercase tracking-widest text-right focus-forensic cursor-pointer"
      >
        Ver registro completo →
      </button>
    </div>
  );
}
