import React, { useState, useEffect } from 'react';
import { Lock, X, CheckCircle2, AlertTriangle, Loader2, Unlock } from 'lucide-react';
import api from '../../api/api';

export default function TransferModal({ isOpen, onClose, onSuccess, prefilledCase }) {
  const [toAccountId, setToAccountId] = useState('');
  const [amount,      setAmount]      = useState('');
  const [status,      setStatus]      = useState('idle');
  const [errorMsg,    setErrorMsg]    = useState('');

  useEffect(() => {
    if (isOpen) {
      setToAccountId(prefilledCase?.id   || '');
      setAmount(prefilledCase?.cost      || '');
      setStatus('idle');
      setErrorMsg('');
    }
  }, [isOpen, prefilledCase]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');
    try {
      await api.post('/transactions/transfer', {
        toAccountId:  toAccountId.trim(),
        amount:       parseFloat(amount),
        description:  'Desbloqueo de evidencias - Caso ' + toAccountId.trim(),
      });
      setStatus('success');
      setTimeout(() => { onSuccess(toAccountId.trim()); onClose(); }, 1400);
    } catch (err) {
      setStatus('error');
      const data = err.response?.data;
      setErrorMsg(
        data?.message || data?.mensaje || (typeof data === 'string' ? data : null) ||
        'Error desconocido. Las sombras no responden.'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && status !== 'loading' && onClose()}
    >
      <div className="w-full max-w-md bg-zinc-950/90 backdrop-blur-xl border border-white/[0.06] border-t-white/[0.15] rounded-sm shadow-[0_25px_60px_-15px_rgba(0,0,0,0.95)] relative z-10 animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/[0.05]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-zinc-900/50 border border-white/[0.05] rounded-sm">
              <Lock size={16} className="text-zinc-400" />
            </div>
            <div>
              <h3 className="text-zinc-100 font-black tracking-wider text-base uppercase">DESBLOQUEAR EVIDENCIAS</h3>
              <p className="font-mono text-[9px] text-[#B5A27A] font-semibold tracking-[0.2em] mt-0.5">PROTOCOLO DE ESENCIA</p>
            </div>
          </div>
          <button onClick={onClose} disabled={status === 'loading'} className="text-zinc-500 hover:text-zinc-100 transition-colors disabled:opacity-40 cursor-pointer focus-forensic">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6">
          {status === 'success' ? (
            <div className="flex flex-col items-center gap-4 py-8">
              <CheckCircle2 size={48} className="text-signal animate-pulse" />
              <p className="text-signal font-mono text-sm text-center">
                Evidencias desbloqueadas con éxito.<br />La verdad comienza a revelarse.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {[
                { id: 'transfer-to-account-id', label: 'UUID DEL CASO', type: 'text',   placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', value: toAccountId, onChange: setToAccountId },
                { id: 'transfer-amount',         label: 'CRÉDITOS REQUERIDOS',   type: 'number', placeholder: '0.00', value: amount, onChange: setAmount },
              ].map((f) => (
                <div key={f.id}>
                  <label className="block font-mono text-[11px] text-zinc-400 tracking-wider uppercase mb-1.5">{f.label}</label>
                  <input
                    id={f.id} type={f.type} required disabled={status === 'loading'}
                    placeholder={f.placeholder} value={f.value}
                    onChange={(e) => f.onChange(e.target.value)}
                    min={f.type === 'number' ? '0.01' : undefined}
                    step={f.type === 'number' ? '0.01' : undefined}
                    className="w-full bg-black/50 border border-zinc-800 text-[#4F6D56] placeholder-[#4F6D56]/50 font-mono text-xs focus:border-[#6C3E8A]/50 focus:ring-0 rounded-sm px-4 py-3 focus:outline-none transition-colors duration-200"
                  />
                </div>
              ))}

              {status === 'error' && (
                <div className="flex items-start gap-2 p-3 rounded-sm bg-red-950/15 border border-red-800/30">
                  <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0" />
                  <p className="text-red-400 text-[11px] font-mono leading-snug">{errorMsg}</p>
                </div>
              )}

              <button
                id="transfer-submit-btn" type="submit" disabled={status === 'loading'}
                className="w-full py-4 bg-[#6C3E8A] hover:bg-[#583271] border border-[#6C3E8A]/35 text-[#FAFAFA] font-mono text-sm font-medium tracking-wide uppercase rounded-sm cursor-pointer transition-colors duration-200 flex items-center justify-center gap-2"
              >
                {status === 'loading'
                  ? <><Loader2 size={14} className="animate-spin" />Invocando servicio…</>
                  : <><Unlock size={14} />CONFIRMAR DESBLOQUEO</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
