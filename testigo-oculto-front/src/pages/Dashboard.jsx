import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Receipt, Wallet, LogOut,
  TrendingUp, ArrowUpRight, ArrowDownLeft, Send,
  X, AlertTriangle, Loader2, CheckCircle2
} from 'lucide-react';
import api from '../api/api';

// ─── Modal de Transferencia ───────────────────────────────────────────────────
function TransferModal({ isOpen, onClose, onSuccess, currentAccountId }) {
  const [toAccountId, setToAccountId] = useState('');
  const [amount, setAmount]           = useState('');
  const [status, setStatus]           = useState('idle'); // idle | loading | success | error
  const [errorMsg, setErrorMsg]       = useState('');

  // Limpiar estado al abrir/cerrar
  useEffect(() => {
    if (isOpen) {
      setToAccountId('');
      setAmount('');
      setStatus('idle');
      setErrorMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMsg('');

    try {
      await api.post('/transactions/transfer', {
        fromAccountId: currentAccountId,
        toAccountId:   toAccountId.trim(),
        amount:        parseFloat(amount),
      });
      setStatus('success');
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1400);
    } catch (err) {
      setStatus('error');
      const serverMessage = err.response?.data?.message || err.response?.data;
      setErrorMsg(
        typeof serverMessage === 'string'
          ? serverMessage
          : 'Error desconocido. Las sombras no responden.'
      );
    }
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => e.target === e.currentTarget && status !== 'loading' && onClose()}
    >
      {/* Panel */}
      <div
        className="w-full max-w-md rounded-2xl border border-purple-900/40 shadow-2xl shadow-purple-900/30 relative"
        style={{ background: '#0d0d0d' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-purple-900/20">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-900/30 border border-purple-700/30">
              <Send size={18} className="text-purple-400" />
            </div>
            <div>
              <h3 className="text-white font-bold uppercase tracking-widest text-sm">
                Nueva Transferencia
              </h3>
              <p className="text-gray-600 font-mono text-[10px] mt-0.5">PROTOCOLO DE ESENCIA</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={status === 'loading'}
            className="text-gray-600 hover:text-white transition-colors disabled:opacity-40"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6">
          {status === 'success' ? (
            <div className="flex flex-col items-center gap-4 py-8">
              <CheckCircle2 size={48} className="text-green-500 animate-pulse" />
              <p className="text-green-400 font-mono text-sm text-center">
                La esencia ha fluido con éxito<br />a través de las sombras.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] uppercase text-gray-500 mb-1.5 font-mono tracking-widest">
                  UUID de Destino
                </label>
                <input
                  id="transfer-to-account-id"
                  type="text"
                  required
                  value={toAccountId}
                  onChange={(e) => setToAccountId(e.target.value)}
                  disabled={status === 'loading'}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  className="w-full rounded-lg px-4 py-3 text-white text-sm font-mono
                             placeholder:text-gray-700 disabled:opacity-50
                             focus:outline-none focus:ring-1 focus:ring-purple-600 transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(139,92,246,0.2)',
                  }}
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-gray-500 mb-1.5 font-mono tracking-widest">
                  Monto (USD)
                </label>
                <input
                  id="transfer-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={status === 'loading'}
                  placeholder="0.00"
                  className="w-full rounded-lg px-4 py-3 text-white text-sm font-mono
                             placeholder:text-gray-700 disabled:opacity-50
                             focus:outline-none focus:ring-1 focus:ring-purple-600 transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(139,92,246,0.2)',
                  }}
                />
              </div>

              {status === 'error' && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-900/10 border border-red-800/40">
                  <AlertTriangle size={14} className="text-red-500 mt-0.5 shrink-0" />
                  <p className="text-red-400 text-[11px] font-mono leading-snug">{errorMsg}</p>
                </div>
              )}

              <button
                id="transfer-submit-btn"
                type="submit"
                disabled={status === 'loading'}
                className="w-full py-3.5 rounded-lg font-black uppercase tracking-[0.15em] text-xs
                           text-white transition-all active:scale-95 disabled:opacity-50
                           flex items-center justify-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, #7c3aed, #4f1d96)',
                  boxShadow: '0 0 24px rgba(124,58,237,0.25)',
                }}
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Ejecutando protocolo...
                  </>
                ) : (
                  <>
                    <Send size={14} />
                    Transferir Esencia
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Ingreso/Egreso: ahora lo provee el backend en tx.type
const getTxDirection = (tx) => {
  return tx.type ? tx.type.toLowerCase() : 'egreso';
};

// ─── Componente de Tabla de Historial ─────────────────────────────────────────
function TransactionsTable({ transactions, loading }) {
  return (
    <div id="historial" className="w-full h-full flex flex-col">
      <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-widest flex items-center gap-2">
        <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse" />
        Historial de Movimientos
      </h3>

      <div
        className="rounded-xl overflow-hidden flex-1"
        style={{
          background: '#0a0a0a',
          border: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <div className="overflow-x-auto w-full h-full">
          <table className="w-full text-left border-collapse whitespace-nowrap min-w-[600px]">
            <thead>
              <tr
                className="text-[10px] uppercase tracking-[0.18em] text-gray-600"
                style={{ background: 'rgba(255,255,255,0.03)' }}
              >
                <th className="p-4 font-medium w-28">Tipo</th>
                <th className="p-4 font-medium">Monto</th>
                <th className="p-4 font-medium">Contraparte</th>
                <th className="p-4 font-medium text-right">Fecha</th>
              </tr>
            </thead>
            <tbody className="text-sm font-mono text-gray-400">
              {transactions?.length > 0 ? (
                transactions.map((tx, i) => {
                  const direction = getTxDirection(tx);
                  const isIngreso = direction === 'ingreso';

                  return (
                    <tr
                      key={tx.id ?? i}
                      className="border-t hover:bg-white/[0.025] transition-colors"
                      style={{ borderColor: 'rgba(255,255,255,0.04)' }}
                    >
                      {/* Badge Tipo */}
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isIngreso
                              ? 'bg-green-900/20 text-green-400 border border-green-800/30'
                              : 'bg-red-900/20 text-red-400 border border-red-800/30'
                          }`}
                        >
                          {isIngreso
                            ? <ArrowDownLeft size={10} />
                            : <ArrowUpRight size={10} />
                          }
                          {isIngreso ? 'Ingreso' : 'Egreso'}
                        </span>
                      </td>

                      {/* Monto */}
                      <td className={`p-4 font-black ${isIngreso ? 'text-green-400' : 'text-red-400'}`}>
                        {isIngreso ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                      </td>

                      {/* Contraparte */}
                      <td className="p-4 text-gray-600 text-[11px] max-w-[200px] truncate">
                        <span title={tx.counterpartName} className="font-bold uppercase tracking-wider text-gray-300">
                          {tx.counterpartName || 'Desconocido'}
                        </span>
                      </td>

                      {/* Fecha */}
                      <td className="p-4 text-right text-gray-700 text-[11px]">
                        {tx.createdAt
                          ? new Date(tx.createdAt).toLocaleString('es-ES', {
                              day: '2-digit', month: 'short',
                              hour: '2-digit', minute: '2-digit',
                            })
                          : '—'}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-gray-700 italic font-sans text-sm">
                    {loading
                      ? 'Recuperando registros del abismo...'
                      : 'No hay rastros detectados en el historial...'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard Principal ──────────────────────────────────────────────────────
function Dashboard() {
  const [account, setAccount]       = useState({ id: '', balance: 0, ownerName: '', transactions: [] });
  const [loading, setLoading]       = useState(true);
  const [modalOpen, setModalOpen]   = useState(false);
  const [activeTab, setActiveTab]   = useState('resumen'); // 'resumen' | 'historial'
  const navigate = useNavigate();

  const fetchDashboardData = useCallback(async () => {
    try {
      const [accountRes, historyRes] = await Promise.all([
        api.get('/accounts/me'),
        api.get('/transactions/history'),
      ]);
      setAccount({
        ...accountRes.data,
        transactions: historyRes.data ?? [],
      });
    } catch (err) {
      console.error('Error al recuperar datos del búnker', err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('token');
        navigate('/login', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  return (
    <>
      <TransferModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchDashboardData}
        currentAccountId={account.id}
      />

      <div className="flex min-h-screen bg-[#050505] text-gray-300">
        {/* ── Sidebar ─────────────────────────────────────────────── */}
        <aside className="relative z-10 hidden md:flex w-64 shrink-0 flex-col bg-[#0a0a0a] border-r border-purple-900/20 p-6">
          <div className="mb-10">
            <h1 className="text-xl font-black text-purple-500 tracking-tighter uppercase">
              Testigo<span className="text-white">Oculto</span>
              <span className="text-purple-600">_</span>
            </h1>
            <p className="text-[9px] font-mono text-gray-700 uppercase tracking-widest mt-1">
              Motor de Esencia v2.0
            </p>
          </div>

          <nav className="flex-1 space-y-2">
            <button
              onClick={() => setActiveTab('resumen')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                activeTab === 'resumen'
                  ? 'text-purple-300 bg-purple-950/30 border border-purple-900/40'
                  : 'text-gray-500 hover:text-white border border-transparent hover:bg-white/[0.03]'
              }`}
            >
              <LayoutDashboard size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Resumen</span>
            </button>
            <button
              onClick={() => setActiveTab('historial')}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                activeTab === 'historial'
                  ? 'text-purple-300 bg-purple-950/30 border border-purple-900/40'
                  : 'text-gray-500 hover:text-white border border-transparent hover:bg-white/[0.03]'
              }`}
            >
              <Receipt size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Historial</span>
            </button>
          </nav>

          <button
            id="sidebar-logout-btn"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 text-red-900 hover:text-red-500 transition-colors mt-auto p-3 rounded-xl hover:bg-red-900/10"
          >
            <LogOut size={18} />
            <span className="text-xs font-bold uppercase tracking-wider">Desconectar</span>
          </button>
        </aside>

        {/* ── Contenido Principal ──────────────────────────────────── */}
        <main className="flex-1 flex flex-col p-6 md:p-10 min-w-0 h-screen overflow-y-auto z-0">

          {/* Header */}
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10 shrink-0">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white uppercase tracking-tight">
                Consola de Operaciones
              </h2>
              <p className="text-gray-600 font-mono text-[10px] mt-1">
                ID_SUJETO: {account.ownerName?.toUpperCase() || '—'} //
                STATUS: {loading ? 'SINCRONIZANDO...' : 'ONLINE'}
              </p>
            </div>
            {/* Botón Nueva Transferencia */}
            <button
              id="open-transfer-modal-btn"
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-2 px-5 py-3 rounded-xl font-black uppercase
                         tracking-widest text-xs text-white transition-all active:scale-95
                         hover:shadow-lg hover:shadow-purple-900/40 shrink-0"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #4f1d96)',
                border: '1px solid rgba(139,92,246,0.3)',
              }}
            >
              <Send size={15} />
              Nueva Transferencia
            </button>
          </header>

          {/* Renderizado Condicional */}
          {activeTab === 'resumen' ? (
            <div className="flex-1 flex flex-col gap-10">
              {/* Cards de métricas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 shrink-0">
                {/* Saldo */}
                <div
                  className="relative overflow-hidden rounded-2xl p-6 group"
                  style={{
                    background: '#0a0a0a',
                    border: '1px solid rgba(139,92,246,0.15)',
                    boxShadow: '0 0 40px rgba(124,58,237,0.05)',
                  }}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-25 transition-opacity">
                    <Wallet size={72} className="text-purple-600" />
                  </div>
                  <p className="text-[10px] font-mono uppercase text-purple-400 mb-2 tracking-widest">
                    Esencia Disponible
                  </p>
                  <h3 className="text-4xl md:text-5xl font-black text-white">
                    {loading ? '...' : `$${Number(account.balance ?? 0).toFixed(2)}`}
                  </h3>
                </div>

                {/* Transacciones totales */}
                <div
                  className="rounded-2xl p-6 flex items-center justify-between sm:col-span-2 lg:col-span-2"
                  style={{
                    background: '#0a0a0a',
                    border: '1px solid rgba(255,255,255,0.04)',
                  }}
                >
                  <div>
                    <p className="text-[10px] font-mono uppercase text-gray-500 mb-1">
                      Movimientos Registrados
                    </p>
                    <h4 className="text-xl font-bold text-gray-200">
                      {loading ? '—' : `${account.transactions?.length ?? 0} operaciones`}
                    </h4>
                    <p className="text-gray-700 text-xs mt-1 font-mono">
                      Flujo bidireccional de esencia activo
                    </p>
                  </div>
                  <TrendingUp size={40} className="text-purple-900 shrink-0" />
                </div>
              </div>

              {/* Últimos Movimientos Resumen */}
              <div className="flex-1 min-h-0 flex flex-col pb-6">
                <TransactionsTable transactions={account.transactions?.slice(0, 5)} loading={loading} />
                {account.transactions?.length > 5 && (
                  <div className="mt-4 flex justify-center">
                    <button
                      onClick={() => setActiveTab('historial')}
                      className="text-xs font-mono text-purple-400 hover:text-purple-300 transition-colors uppercase tracking-widest"
                    >
                      Ver historial completo &rarr;
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0 pb-6">
              {/* Vista completa de Historial */}
              <TransactionsTable transactions={account.transactions} loading={loading} />
            </div>
          )}

          {/* Footer móvil — logout para pantallas pequeñas */}
          <div className="mt-auto pt-6 md:hidden flex justify-between items-center shrink-0">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('resumen')}
                className={`p-2 rounded-lg ${activeTab === 'resumen' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-500'}`}
              >
                <LayoutDashboard size={20} />
              </button>
              <button
                onClick={() => setActiveTab('historial')}
                className={`p-2 rounded-lg ${activeTab === 'historial' ? 'bg-purple-900/30 text-purple-400' : 'text-gray-500'}`}
              >
                <Receipt size={20} />
              </button>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-red-900 hover:text-red-500 transition-colors text-xs uppercase tracking-widest font-bold"
            >
              <LogOut size={16} /> Desconectar
            </button>
          </div>
        </main>
      </div>
    </>
  );
}

/** Abrevia un UUID para legibilidad: "abc12345-...→...f987" */
function truncateUuid(uuid) {
  if (!uuid) return 'N/A';
  return `${uuid.slice(0, 8)}…${uuid.slice(-4)}`;
}

export default Dashboard;