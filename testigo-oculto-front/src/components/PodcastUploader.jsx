import { useState } from 'react';
import { Upload, FileAudio, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import api from '../api/api';

function PodcastUploader({ onUploadSuccess }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('0.00');
  const [isPremium, setIsPremium] = useState(false);
  const [file, setFile] = useState(null);

  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setErrorMsg('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg('Debes seleccionar un archivo de audio para continuar.');
      return;
    }

    setStatus('loading');
    setProgress(0);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('cost', parseFloat(cost) || 0);
    formData.append('isPremium', isPremium);
    formData.append('file', file);

    try {
      await api.post('/episodes', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setProgress(pct);
          }
        },
      });

      setStatus('success');
      // Reset form
      setTitle('');
      setDescription('');
      setCost('0.00');
      setIsPremium(false);
      setFile(null);

      setTimeout(() => {
        setStatus('idle');
        setProgress(0);
        if (onUploadSuccess) {
          onUploadSuccess();
        }
      }, 2000);
    } catch (err) {
      console.error(err);
      setStatus('error');
      const data = err.response?.data;
      const msg = data?.message || data?.mensaje || (typeof data === 'string' ? data : null);
      setErrorMsg(msg || 'Error al subir el episodio. Las sombras se resisten.');
    }
  };

  return (
    <div className="rounded-2xl bg-black/40 backdrop-blur-md border border-zinc-700/60 shadow-[0_15px_60px_-15px_rgba(0,0,0,0.9)] p-6 font-mono text-xs">
      <h3 className="text-sm font-bold text-[#B5A27A] mb-6 uppercase tracking-widest flex items-center gap-2" style={{ textShadow: '0 0 5px rgba(181, 162, 122, 0.4)' }}>
        <div className="w-2.5 h-2.5 bg-[#6C3E8A] rounded-full animate-pulse" />
        Cargar Nueva Evidencia (Podcast)
      </h3>

      {status === 'success' ? (
        <div className="flex flex-col items-center gap-4 py-12 border border-dashed border-green-950/40 rounded-sm bg-green-950/5">
          <CheckCircle2 size={48} className="text-green-500 animate-bounce" />
          <p className="text-green-400 font-bold text-center uppercase tracking-wider">
            ¡Episodio subido con éxito!
          </p>
          <p className="text-gray-600 text-[10px] text-center">
            Sincronizando el catálogo criminal...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Fila 1: Título */}
          <div>
            <label className="block text-[10px] uppercase text-[#A1A1AA] mb-1.5 font-bold tracking-widest">
              Título del Episodio
            </label>
            <input
              type="text"
              required
              disabled={status === 'loading'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Caso 105: Sombras en la Niebla"
              className="w-full bg-black/50 border border-zinc-800/80 text-[#FAFAFA] font-mono text-xs focus:border-purple-500/30 focus:ring-0 rounded-sm px-4 py-3 placeholder:text-zinc-700 focus:outline-none transition-colors duration-200"
            />
          </div>

          {/* Fila 2: Descripción */}
          <div>
            <label className="block text-[10px] uppercase text-[#A1A1AA] mb-1.5 font-bold tracking-widest">
              Descripción del Caso
            </label>
            <textarea
              rows={3}
              required
              disabled={status === 'loading'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalla los hechos, pistas y relatos encontrados..."
              className="w-full bg-black/50 border border-zinc-800/80 text-[#FAFAFA] font-sans text-xs focus:border-purple-500/30 focus:ring-0 rounded-sm px-4 py-3 placeholder:text-zinc-700 focus:outline-none transition-colors duration-200 resize-none"
            />
          </div>

          {/* Fila 3: Costo de Esencia & Tipo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase text-[#A1A1AA] mb-1.5 font-bold tracking-widest">
                Costo de Esencia (Monto)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                disabled={status === 'loading' || !isPremium}
                value={isPremium ? cost : '0.00'}
                onChange={(e) => setCost(e.target.value)}
                placeholder="0.00"
                className="w-full bg-black/50 border border-zinc-800/80 text-[#FAFAFA] font-mono text-xs focus:border-purple-500/30 focus:ring-0 rounded-sm px-4 py-3 placeholder:text-zinc-700 focus:outline-none transition-colors duration-200 disabled:opacity-30"
              />
            </div>
            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-sm border border-zinc-800/80 bg-black/30 hover:bg-black/50 transition-colors select-none">
                <input
                  type="checkbox"
                  disabled={status === 'loading'}
                  checked={isPremium}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIsPremium(checked);
                    if (!checked) setCost('0.00');
                  }}
                  className="w-4 h-4 accent-[#6C3E8A] cursor-pointer disabled:opacity-50"
                />
                <div>
                  <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">
                    Contenido Premium
                  </span>
                  <p className="text-[8px] text-gray-600">Requiere desbloqueo previo</p>
                </div>
              </label>
            </div>
          </div>

          {/* Fila 4: Archivo de Audio */}
          <div>
            <label className="block text-[10px] uppercase text-[#A1A1AA] mb-1.5 font-bold tracking-widest">
              Archivo de Audio (.mp3)
            </label>
            <div className="relative group">
              <input
                type="file"
                accept="audio/mpeg, audio/mp3"
                required
                disabled={status === 'loading'}
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
              />
              <div className="w-full border border-dashed border-zinc-800/80 rounded-sm p-6 flex flex-col items-center gap-2 text-center group-hover:border-purple-500/30 transition-colors bg-black/30">
                <Upload size={24} className="text-purple-400 group-hover:text-purple-300 transition-colors" />
                {file ? (
                  <div className="flex items-center gap-2 text-white text-xs">
                    <FileAudio size={14} className="text-purple-400 shrink-0" />
                    <span className="truncate max-w-[200px] font-bold">{file.name}</span>
                    <span className="text-[9px] text-gray-600">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                  </div>
                ) : (
                  <>
                    <p className="text-gray-400 text-xs">Arrastra o selecciona el archivo de audio</p>
                    <p className="text-[9px] text-gray-600">Solo formato MPEG Audio (.mp3)</p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Progreso y Errores */}
          {status === 'loading' && (
            <div className="space-y-2">
              <div className="flex justify-between text-[9px] text-zinc-300 font-mono font-medium">
                <span>ENVIANDO SEÑALES...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-[#6C3E8A]/10 h-2 rounded-sm overflow-hidden border border-[#6C3E8A]/25 animate-[pulse_3s_infinite] opacity-90">
                <div
                  className="bg-[#6C3E8A] h-full rounded-sm transition-all duration-1000 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="flex items-start gap-2 p-3 rounded-sm bg-red-900/10 border border-red-800/40">
              <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0" />
              <p className="text-red-400 text-[11px] leading-snug font-mono">{errorMsg}</p>
            </div>
          )}

          {/* Botón de Enviar */}
          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full py-4 bg-[#6C3E8A]/25 border border-[#6C3E8A]/35 text-zinc-100 font-mono text-xs tracking-[0.2em] uppercase rounded-sm hover:bg-[#6C3E8A]/45 transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {status === 'loading' ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Subiendo evidencia...
              </>
            ) : (
              <>
                <Upload size={14} />
                Subir Episodio
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default PodcastUploader;
