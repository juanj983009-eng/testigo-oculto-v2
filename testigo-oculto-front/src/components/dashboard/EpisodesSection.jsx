import React from 'react';
import { Play, Pause, Unlock, Star, Clock, Lock } from 'lucide-react';
import cassetteImg from '../../assets/cassette_manila.png';
import thumbnailImg from '../../assets/noir_thumbnail.png';

const fmt = (n) => Number(n ?? 0).toFixed(2);

export function FreeEpisodeCard({ ep, isPlaying, onPlay, large = false }) {
  return (
    <article
      aria-label={`Bitácora libre: ${ep.title}`}
      className={`relative overflow-hidden group select-none transition-all duration-300 ${
        large ? 'p-8 rounded-xl' : 'p-6 rounded-lg'
      } bg-zinc-900/60 backdrop-blur-md border border-white/[0.08] border-t-white/[0.16] shadow-[0_8px_32px_rgba(0,0,0,0.5)]`}
    >
      {/* Carpeta manila: pestaña decorativa */}
      <div className="absolute top-0 left-6 -translate-y-1/2 bg-zinc-800/80 border-t border-x border-white/[0.08] px-2.5 py-0.5 rounded-t text-[8px] font-mono text-zinc-400 tracking-widest uppercase">
        FÓLDER // LIBRE
      </div>

      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
              CASO_{ep.id?.slice(0, 6).toUpperCase() ?? '------'}
            </span>
            <h3
              className={`font-black tracking-tight uppercase leading-tight mt-1 line-clamp-1 transition-colors ${
                large ? 'text-2xl' : 'text-lg'
              } ${isPlaying ? 'text-crt-green font-bold' : 'text-ivory-white'}`}
              title={ep.title}
            >
              {ep.title}
            </h3>
            <p className="text-xs font-sans font-medium text-zinc-300 leading-relaxed mt-2 line-clamp-2">
              {ep.description || 'Sin descripción disponible.'}
            </p>
          </div>

          {/* Cinta de casete decorativa */}
          <div className="shrink-0 flex items-center justify-center pt-2">
            <svg viewBox="0 0 100 60" className="w-12 h-7 text-zinc-600 fill-current opacity-60" xmlns="http://www.w3.org/2000/svg">
              <rect x="5" y="5" width="90" height="50" rx="4" stroke="currentColor" strokeWidth="2.5" fill="none" />
              <rect x="15" y="12" width="70" height="26" rx="2" stroke="currentColor" strokeWidth="1" fill="none" />
              <circle cx="35" cy="25" r="6" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <circle cx="65" cy="25" r="6" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <rect x="44" y="20" width="12" height="10" stroke="currentColor" strokeWidth="1" fill="none" />
            </svg>
          </div>
        </div>

        {/* Footer/Acción */}
        <div className="flex items-center justify-between border-t border-white/[0.04] pt-4 mt-2">
          <span className="text-[8px] font-mono uppercase tracking-[0.25em] text-zinc-500">
            ACCESO_LIBRE // SIN_COSTO
          </span>

          <button
            onClick={() => onPlay(ep)}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-950/80 hover:bg-zinc-900 border border-white/[0.08] hover:border-white/20 text-zinc-300 hover:text-white font-mono font-black text-[9px] uppercase tracking-widest rounded cursor-pointer select-none transition-all duration-300 ease-out hover:scale-105 active:scale-[0.98]"
          >
            {isPlaying ? <Pause size={10} className="text-crt-green" /> : <Play size={10} />}
            <span>{isPlaying ? 'PAUSAR' : 'ESCUCHAR AHORA'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function PremiumEpisodeCard({ ep, isPlaying, onPlay, onUnlock, large = false }) {
  const isLocked = ep.status === 'Bloqueado';

  return (
    <article
      aria-label={`Expediente ${isLocked ? 'clasificado' : 'disponible'}: ${ep.title}`}
      className={`relative overflow-hidden group select-none transition-all duration-300 ${
        large ? 'p-8 rounded-xl' : 'p-6 rounded-lg'
      } bg-zinc-900/60 backdrop-blur-md border border-white/[0.08] border-t-white/[0.16] shadow-[0_8px_32px_rgba(0,0,0,0.5)]`}
    >
      {/* Carpeta manila tab */}
      <div className="absolute top-0 left-6 -translate-y-1/2 bg-red-950/80 border-t border-x border-red-800/20 px-2.5 py-0.5 rounded-t text-[8px] font-mono text-red-400 tracking-widest uppercase">
        FÓLDER // CLASIFICADO
      </div>

      {/* Sello CLASIFICADO */}
      <div className="absolute right-6 top-6 border-2 border-red-800/40 text-red-500/40 font-mono text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded rotate-[2deg] select-none pointer-events-none">
        CLASIFICADO
      </div>

      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
              CASO_{ep.id?.slice(0, 6).toUpperCase() ?? '------'}
            </span>
            <h3
              className={`font-black tracking-tight uppercase leading-tight mt-1 line-clamp-1 transition-colors ${
                large ? 'text-2xl' : 'text-lg'
              } ${isLocked ? 'text-zinc-500/65' : isPlaying ? 'text-crt-green font-bold' : 'text-ivory-white'}`}
              title={ep.title}
            >
              {isLocked ? '█████ ' + ep.title.slice(6) : ep.title}
            </h3>
            <p className="text-xs font-sans font-medium text-zinc-400 leading-relaxed mt-2 line-clamp-2">
              {isLocked
                ? 'Archivo clasificado. Se requiere autorización de nivel superior.'
                : ep.description}
            </p>
          </div>
        </div>

        {/* Metadatos forenses en tipografía monoespaciada pegados al borde */}
        <div className="font-mono text-[8px] text-zinc-500 tracking-wider text-left -mt-2">
          EXP_ID: {ep.id?.toUpperCase() || 'UNKNOWN'} // TS: 2026-06-07 // VAL: 99.9%
        </div>

        {/* Footer/Acción */}
        <div className="flex items-center justify-between border-t border-white/[0.04] pt-4">
          <div className="flex items-center gap-1.5">
            <Star size={9} className="text-deep-purple" />
            <span className="text-[8px] font-black font-mono uppercase tracking-widest text-deep-purple">
              {fmt(ep.esenciaCost)} ESENCIA
            </span>
          </div>

          {isLocked ? (
            <button
              onClick={() => onUnlock(ep)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#6C3E8A] hover:bg-[#5a3273] text-zinc-100 font-mono text-sm font-medium tracking-wide uppercase rounded-sm cursor-pointer select-none transition-colors duration-200"
            >
              <Unlock size={12} />
              <span>DESBLOQUEAR</span>
            </button>
          ) : (
            <button
              onClick={() => onPlay(ep)}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-950/80 hover:bg-zinc-900 border border-white/[0.08] hover:border-white/20 text-zinc-300 hover:text-white font-mono font-black text-[9px] uppercase tracking-widest rounded-sm cursor-pointer select-none transition-all duration-300 ease-out hover:scale-105 active:scale-[0.98]"
            >
              {isPlaying ? <Pause size={10} className="text-crt-green" /> : <Play size={10} />}
              <span>{isPlaying ? 'PAUSAR' : 'ESCUCHAR AHORA'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function EpisodesSection({ filteredFree, filteredPremium, selectedCategory, currentPlayingId, onPlay, onUnlock, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full" aria-busy="true">
        {/* Left skeleton */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="h-8 w-64 bg-zinc-800/40 rounded animate-pulse" />
          <div className="h-[148px] bg-zinc-900/90 border border-white/[0.06] rounded-xl animate-pulse" />
        </div>
        {/* Right skeleton */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="h-8 w-40 bg-zinc-800/40 rounded animate-pulse" />
          <div className="flex flex-col gap-4">
            <div className="h-[96px] bg-zinc-900/40 border border-white/[0.03] rounded-xl animate-pulse" />
            <div className="h-[96px] bg-zinc-900/40 border border-white/[0.03] rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  const allEpisodes = [...filteredFree, ...filteredPremium];
  const featuredEpisode = allEpisodes[0] || null;
  const recentEpisodes = allEpisodes.slice(1);

  const sectionTitle = selectedCategory === 'TODOS'
    ? <>CASOS <span className="text-[#6C3E8A]">SIN RESOLVER</span></>
    : <>ARCHIVOS // <span className="text-[#6C3E8A]">{selectedCategory}</span></>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
      {/* BLOQUE IZQUIERDO (Caso Destacado - 5 Columnas) */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black tracking-tighter uppercase text-zinc-100 leading-none">
            {sectionTitle}
          </h2>
        </div>

        {featuredEpisode ? (
          (() => {
            const isLocked = featuredEpisode.isPremium && featuredEpisode.status === 'Bloqueado';
            const isPlaying = currentPlayingId === featuredEpisode.id;
            const handleClick = () => {
              if (isLocked) {
                onUnlock(featuredEpisode);
              } else {
                onPlay(featuredEpisode);
              }
            };

            return (
              <div
                onClick={handleClick}
                className="group bg-zinc-900/20 backdrop-blur-md border border-white/[0.06] shadow-2xl p-6 rounded-xl cursor-pointer hover:border-purple-500/30 transition-all duration-300"
              >
                <div className="flex items-center gap-6">
                  {/* Left: Square cassette image */}
                  <div className="w-24 h-24 rounded-lg overflow-hidden flex-none bg-zinc-950 border border-white/5 relative">
                    <img
                      src={cassetteImg}
                      alt="Cinta analógica"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {isPlaying && (
                      <div className="absolute inset-0 bg-purple-950/60 backdrop-blur-[1px] flex items-center justify-center">
                        <Pause size={24} className="text-purple-400 animate-pulse" />
                      </div>
                    )}
                  </div>

                  {/* Right: details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                    <div>
                      <span className="font-mono text-[10px] tracking-widest text-zinc-500 uppercase block font-bold">
                        CASO 001:
                      </span>
                      <h3 className="font-black text-base xl:text-lg text-zinc-100 uppercase tracking-tight line-clamp-2 mt-0.5 leading-snug group-hover:text-purple-300 transition-colors">
                        {featuredEpisode.title.toUpperCase()}
                      </h3>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-deep-purple font-mono font-black text-[10px] tracking-widest uppercase group-hover:text-purple-300 transition-colors">
                      {isLocked ? (
                        <>
                          <Lock size={12} />
                          <span>DESBLOQUEAR EXPEDIENTE</span>
                        </>
                      ) : isPlaying ? (
                        <>
                          <Pause size={12} className="animate-pulse" />
                          <span>TRANSMITIENDO...</span>
                        </>
                      ) : (
                        <>
                          <Play size={12} className="fill-deep-purple stroke-deep-purple" />
                          <span>ESCUCHAR AHORA</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="py-14 text-center border border-dashed border-white/10 rounded-xl bg-zinc-900/40">
            <p className="text-zinc-500 font-mono text-xs">// NO SE HAN ENCONTRADO CASOS</p>
          </div>
        )}
      </div>

      {/* BLOQUE DERECHA (Lista de Recientes - 7 Columnas) */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black tracking-tighter uppercase text-white leading-none">
            RECIENTES
          </h2>
        </div>

        <div className="flex flex-col gap-4">
          {recentEpisodes.length > 0 ? (
            recentEpisodes.map((ep, idx) => {
              const isLocked = ep.isPremium && ep.status === 'Bloqueado';
              const isPlaying = currentPlayingId === ep.id;
              const handleBtnClick = (e) => {
                e.stopPropagation();
                if (isLocked) {
                  onUnlock(ep);
                } else {
                  onPlay(ep);
                }
              };

              return (
                <div
                  key={ep.id}
                  onClick={handleBtnClick}
                  className="flex items-center justify-between p-4 bg-zinc-900/20 backdrop-blur-md border border-white/[0.03] rounded-xl hover:border-purple-500/30 transition-all duration-200 cursor-pointer group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                     {/* Thumbnail left */}
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-none bg-zinc-950 border border-white/5 relative">
                      <img
                        src={thumbnailImg}
                        alt="Noir thumbnail"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {isPlaying && (
                        <div className="absolute inset-0 bg-purple-950/60 backdrop-blur-[1px] flex items-center justify-center">
                          <Pause size={16} className="text-purple-400 animate-pulse" />
                        </div>
                      )}
                    </div>

                    {/* Central texts */}
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-zinc-100 uppercase tracking-tight line-clamp-1 group-hover:text-purple-300 transition-colors">
                        {isLocked ? '█████ ' + ep.title.slice(6) : ep.title}
                      </h4>
                      <div className="flex items-center gap-3 mt-1.5 text-zinc-500 font-mono text-[9px]">
                        <span>07/JUN/2026</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
                        <div className="flex items-center gap-1">
                          <Clock size={10} className="text-zinc-600" />
                          <span>24:00 MIN</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Button right */}
                  <button
                    onClick={handleBtnClick}
                    className="shrink-0 px-4 py-2 border border-deep-purple hover:border-purple-400 bg-transparent text-white font-mono font-black text-[9px] uppercase tracking-widest rounded-sm transition-all duration-300 ease-out hover:scale-105 active:scale-[0.98] cursor-pointer"
                  >
                    {isLocked ? 'DESBLOQUEAR' : isPlaying ? 'PAUSAR' : 'REPRODUCIR'}
                  </button>
                </div>
              );
            })
          ) : (
            <div className="py-14 text-center border border-dashed border-white/5 rounded-xl">
              <p className="text-zinc-600 font-mono text-xs">// NO SE HAN REGISTRADO OTROS EXPEDIENTES</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
