import React, { useRef, useEffect, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { AlertTriangle, Play, Pause, Volume2, VolumeX, X } from 'lucide-react';

export default function FloatingPlayer({ episode, token, onClose }) {
  const containerRef   = useRef(null);
  const waveSurferRef  = useRef(null);
  const [isPlaying,    setIsPlaying]   = useState(false);
  const [currentTime,  setCurrentTime] = useState(0);
  const [duration,     setDuration]    = useState(0);
  const [volume,       setVolume]      = useState(0.8);
  const [isMuted,      setIsMuted]     = useState(false);
  const [errorMsg,     setErrorMsg]    = useState('');

  const formatTime = (t) => {
    if (isNaN(t)) return '0:00';
    const m = Math.floor(t / 60), s = Math.floor(t % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  useEffect(() => {
    if (!containerRef.current || !episode) return;
    setErrorMsg('');
    let destroyed = false;
    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: 'rgba(124,58,237,0.35)',
      progressColor: 'var(--color-accent)',
      cursorColor: '#c084fc',
      barWidth: 2, barRadius: 3, responsive: true, height: 36,
      url: `/api/episodes/stream/${episode.id}?token=${token}`,
    });
    waveSurferRef.current = ws;
    ws.on('play',         ()  => { if (!destroyed) setIsPlaying(true); });
    ws.on('pause',        ()  => { if (!destroyed) setIsPlaying(false); });
    ws.on('ready',        ()  => { if (!destroyed) { setDuration(ws.getDuration()); ws.setVolume(volume); ws.play(); } });
    ws.on('audioprocess', ()  => { if (!destroyed) setCurrentTime(ws.getCurrentTime()); });
    ws.on('interaction',  ()  => { if (!destroyed) setCurrentTime(ws.getCurrentTime()); });
    ws.on('error',        (e) => {
      if (destroyed) return;
      const msg = (e?.message ?? String(e)).toLowerCase();
      if (msg.includes('abort')) {
        console.warn('WaveSurfer: carga interrumpida por desmontaje del componente.');
        return;
      }
      console.error('WaveSurfer error:', e);
      setErrorMsg('Error al conectar con la frecuencia de audio. Las sombras bloquean la señal.');
    });
    return () => {
      destroyed = true;
      waveSurferRef.current = null;
      ws.destroy();
    };
  }, [episode, token]);

  const togglePlay  = () => waveSurferRef.current?.playPause();
  const toggleMute  = () => { const m = !isMuted; setIsMuted(m); waveSurferRef.current?.setVolume(m ? 0 : volume); };
  const handleVol   = (e) => { const v = parseFloat(e.target.value); setVolume(v); waveSurferRef.current?.setVolume(isMuted ? 0 : v); };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t p-4 flex flex-col md:flex-row items-center gap-4 shadow-2xl floating-player-panel">
      {/* Info */}
      <div className="flex items-center gap-3 w-full md:w-1/4 min-w-0">
        <div className="p-2.5 rounded-lg shrink-0 player-info-icon-wrapper">
          <Play size={14} className="text-accent" />
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-extrabold text-zinc-100 truncate uppercase font-mono tracking-wider">{episode.title}</h4>
          <p className="text-[10px] text-zinc-500 truncate mt-0.5 font-mono">{episode.description}</p>
        </div>
      </div>

      {/* Controles + waveform */}
      <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-2/4">
        {errorMsg ? (
          <div className="flex items-center gap-2 text-red-400 text-[10px] font-mono w-full justify-center">
            <AlertTriangle size={14} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        ) : (
          <>
            <button onClick={togglePlay}
              className="p-3 rounded-full text-white transition-all active:scale-[0.92] cursor-pointer shrink-0 focus-forensic player-play-btn"
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <div className="w-full flex-1">
              <div ref={containerRef} className="w-full" />
              <div className="flex justify-between text-[9px] text-zinc-500 font-mono mt-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Volumen + cerrar */}
      <div className="flex items-center justify-end gap-4 w-full md:w-1/4">
        <div className="flex items-center gap-2">
          <button onClick={toggleMute} className="text-zinc-600 hover:text-zinc-100 transition-colors cursor-pointer focus-forensic">
            {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <input type="range" min="0" max="1" step="0.05" value={volume} onChange={handleVol}
            className="w-20 h-1 cursor-pointer accent-purple-500" />
        </div>
        <button onClick={onClose} className="text-zinc-700 hover:text-zinc-100 transition-colors p-1 cursor-pointer focus-forensic">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
