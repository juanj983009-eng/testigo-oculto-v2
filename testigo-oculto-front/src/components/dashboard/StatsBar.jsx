import React, { useState, useEffect } from 'react';

const fmt = (n) => Number(n ?? 0).toFixed(2);

export default function StatsBar({ account, pagination, loading, balance: propBalance, totalAnalyzed: propTotalAnalyzed }) {
  const balance = propBalance !== undefined ? propBalance : (account?.balance ?? 0);
  const totalAnalyzed = propTotalAnalyzed !== undefined ? propTotalAnalyzed : (pagination?.totalPages ? pagination.totalPages * 5 : 0);

  // Estados locales para gatillar la animación de llenado tras montar
  const [essencePct, setEssencePct] = useState(0);
  const [analyzedPct, setAnalyzedPct] = useState(0);

  useEffect(() => {
    // Retrasar sutilmente para que la animación sea visible al usuario
    const t = setTimeout(() => {
      // Límites de escala representativos para visualización de barras
      const ePct = Math.min((balance / 100) * 100, 100);
      const aPct = Math.min((totalAnalyzed / 50) * 100, 100);
      setEssencePct(ePct);
      setAnalyzedPct(aPct);
    }, 150);
    return () => clearTimeout(t);
  }, [balance, totalAnalyzed]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 mb-16 shrink-0 w-full">
      {/* Contenedor Dominante (Esencia) */}
      <div
        className="col-span-12 xl:col-span-7 relative overflow-hidden bg-zinc-900/20 backdrop-blur-md border border-white/[0.05] border-t-white/[0.12] p-10 rounded-2xl min-h-[220px] flex flex-col justify-between"
      >
        {/* Detalle analógico superior */}
        <div className="flex justify-between items-center font-mono text-[10px] tracking-wider text-crt-green select-none">
          <span>// FLUJO BIDIRECCIONAL ACTIVO</span>
          <span className="text-zinc-500 font-normal">SISTEMA_OK</span>
        </div>

        {/* Balance de Esencia */}
        <div className="my-4 flex flex-col gap-3">
          <p className="text-6xl xl:text-7xl font-black tracking-tighter text-ivory-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.05)] leading-none">
            {loading ? <span className="animate-pulse">...</span> : fmt(balance)}
          </p>

          {/* Barra de progreso analógica con parpadeo suave */}
          <div className="mt-2 space-y-1.5">
            <div className="flex justify-between text-zinc-300 font-mono text-[9px] uppercase tracking-widest">
              <span>Nivel de Esencia</span>
              <span className="font-mono text-xs font-medium text-zinc-300">{fmt(essencePct)}%</span>
            </div>
            <div className="w-full bg-[#6C3E8A]/10 h-2 rounded-sm overflow-hidden border border-[#6C3E8A]/25 animate-[pulse_3s_infinite] opacity-90">
              <div
                className="bg-[#6C3E8A] h-full rounded-sm transition-all duration-1000 ease-out"
                style={{ width: `${essencePct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Detalle analógico inferior */}
        <div className="font-mono text-[10px] tracking-wider text-crt-green text-left select-none">
          REGISTROS_OK // ESENCIA_DISPONIBLE
        </div>
      </div>

      {/* Contenedor Secundario Compacto (Movimientos) */}
      <div
        className="col-span-12 xl:col-span-5 relative overflow-hidden bg-zinc-900/20 backdrop-blur-md border border-white/[0.05] border-t-white/[0.12] p-10 rounded-2xl min-h-[220px] flex flex-col justify-between"
      >
        {/* Detalle analógico superior */}
        <div className="flex justify-between items-center font-mono text-[10px] tracking-wider text-crt-green select-none">
          <span>// MOVIMIENTOS REGISTRADOS</span>
          <span className="text-zinc-500 font-normal">AUDITORÍA: ON</span>
        </div>

        {/* Movimientos */}
        <div className="my-4 flex flex-col gap-3">
          <p className="text-4xl font-extrabold tracking-tight text-ivory-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.05)] leading-none">
            {loading ? (
              <span className="animate-pulse">...</span>
            ) : (
              `${totalAnalyzed}`
            )}
          </p>

          {/* Barra de progreso de movimientos */}
          <div className="mt-2 space-y-1.5">
            <div className="flex justify-between text-zinc-300 font-mono text-[9px] uppercase tracking-widest">
              <span>Auditorías Completadas</span>
              <span className="font-mono text-xs font-medium text-zinc-300">{fmt(analyzedPct)}%</span>
            </div>
            <div className="w-full bg-[#6C3E8A]/10 h-2 rounded-sm overflow-hidden border border-[#6C3E8A]/25 animate-[pulse_3s_infinite] opacity-90">
              <div
                className="bg-[#6C3E8A] h-full rounded-sm transition-all duration-1000 ease-out"
                style={{ width: `${analyzedPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Detalle analógico inferior */}
        <div className="font-mono text-[10px] tracking-wider text-crt-green text-left select-none">
          REGISTROS_OK // AUDITORÍA_TRANSACCIONAL
        </div>
      </div>
    </div>
  );
}
