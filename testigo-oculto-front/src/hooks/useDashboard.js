/**
 * useDashboard.js
 * ─────────────────────────────────────────────────────────────────
 * Custom Hook: Encapsula TODA la lógica de negocio del Dashboard.
 * El componente Dashboard.jsx recibe solo datos y handlers (props-like).
 *
 * Responsabilidades:
 *  - Decodificación síncrona del JWT (sin race conditions)
 *  - Fetching de account, historial paginado y episodios
 *  - RBAC: detección de rol ADMIN con validación estricta por clave JWT
 *  - Gestión de estados: loading, activeTab, modal, reproductor
 *  - Handlers: play, unlock, logout, pageChange, login event
 */

import { useState, useEffect, useCallback, useMemo } from 'react';

// ── Categorías normalizadas del archivo de investigaciones ──────
export const CATEGORIES = Object.freeze(['TODOS', 'ASESINOS EN SERIE', 'DESAPARECIDOS', 'SECTAS']);
import { useNavigate } from 'react-router-dom';
import api from '../api/api';

// ── JWT decoder (sin dependencia externa) ───────────────────────
function decodeJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window.atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

// ── Extrae rol del payload decodificado ─────────────────────────
function extractRole(decoded) {
  if (!decoded) return 'ROLE_USER';
  return (
    decoded.role ||
    decoded.roles ||
    decoded.authorities ||
    decoded.authority ||
    'ROLE_USER'
  );
}

// ── Detecta ADMIN con validación estricta por clave JWT ────────
// Valida únicamente las claves conocidas del payload y exige
// coincidencia exacta con 'ROLE_ADMIN' o 'ADMIN'. Esto evita
// falsos positivos por usernames/emails que contengan esa subcadena.
const ADMIN_VALUES = new Set(['ROLE_ADMIN', 'ADMIN']);

function isAdminValue(val) {
  if (!val) return false;
  // String directo
  if (typeof val === 'string') return ADMIN_VALUES.has(val.trim().toUpperCase());
  // Array (ej. authorities: [{authority:'ROLE_ADMIN'}, ...])
  if (Array.isArray(val)) {
    return val.some(item => {
      const s = typeof item === 'string' ? item : (item?.authority ?? '');
      return ADMIN_VALUES.has(s.trim().toUpperCase());
    });
  }
  return false;
}

function detectAdmin(token) {
  if (!token) return false;
  try {
    const decoded = decodeJwt(token);
    if (!decoded) return false;
    // Solo revisamos claves conocidas del JWT; nunca hacemos stringify global
    return (
      isAdminValue(decoded.role)        ||
      isAdminValue(decoded.roles)       ||
      isAdminValue(decoded.authorities) ||
      isAdminValue(decoded.authority)
    );
  } catch {
    return false;
  }
}

// ── Inicializa estado desde el token en localStorage ───────────
function initFromToken() {
  const t = localStorage.getItem('token') || '';
  const decoded = t ? decodeJwt(t) : null;
  return {
    token:    t,
    userRole: extractRole(decoded),
    username: decoded?.sub || '',
    isAdmin:  detectAdmin(t),
  };
}

// ════════════════════════════════════════════════════════════════
// HOOK PRINCIPAL
// ════════════════════════════════════════════════════════════════
export function useDashboard() {
  const navigate = useNavigate();

  // ── Identidad (inicialización síncrona) ─────────────────────
  const [identity, setIdentity] = useState(initFromToken);

  // ── Account y transacciones ─────────────────────────────────
  const [account, setAccount] = useState({
    id: '', balance: 0, ownerName: '', transactions: [],
  });

  // ── Episodios ───────────────────────────────────────────────
  const [episodes, setEpisodes] = useState([]);

  // ── UI state ────────────────────────────────────────────────
  const [loading,   setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState('resumen'); // 'resumen' | 'historial' | 'admin'

  // ── Modal de desbloqueo ─────────────────────────────────────
  const [modalOpen,   setModalOpen]   = useState(false);
  const [prefilledCase, setPrefilledCase] = useState(null);

  // ── Reproductor flotante ────────────────────────────────────
  const [activeEpisode, setActiveEpisode] = useState(null);

  // ── Paginación ──────────────────────────────────────────────
  const [pagination, setPagination] = useState({
    currentPage: 0, totalPages: 1,
    isFirstPage: true, isLastPage: true,
  });

  // ── Filtros de categoría y búsqueda ─────────────────────────
  const [selectedCategory, setSelectedCategory] = useState('TODOS');
  const [searchTerm,       setSearchTerm]       = useState('');

  // ── Usuarios reales y métricas (Administración) ───────────────
  const [users, setUsers] = useState([]);
  const [metrics, setMetrics] = useState(null);

  // ════════════════════════════════════════════════════════════
  // EFECTO: sincroniza identidad al cambiar el token
  // ════════════════════════════════════════════════════════════
  useEffect(() => {
    if (!identity.token) return;
    const decoded = decodeJwt(identity.token);
    if (!decoded) return;
    const role    = extractRole(decoded);
    const isAdmin = detectAdmin(identity.token);
    setIdentity(prev => ({
      ...prev,
      userRole: role,
      username: decoded.sub || '',
      isAdmin,
    }));
  }, [identity.token]);

  // ════════════════════════════════════════════════════════════
  // EFECTO: escucha evento de login para refrescar token
  // ════════════════════════════════════════════════════════════
  useEffect(() => {
    const handleLogin = (e) => {
      const newToken = e.detail?.token || localStorage.getItem('token') || '';
      const decoded  = newToken ? decodeJwt(newToken) : null;
      setIdentity({
        token:    newToken,
        userRole: extractRole(decoded),
        username: decoded?.sub || '',
        isAdmin:  detectAdmin(newToken),
      });
    };
    window.addEventListener('onLoginSuccess', handleLogin);
    return () => window.removeEventListener('onLoginSuccess', handleLogin);
  }, []);

  // ════════════════════════════════════════════════════════════
  // FETCH: datos del dashboard (account + historia + episodios)
  // ════════════════════════════════════════════════════════════
  const fetchData = useCallback(async (page = 0) => {
    try {
      const [accountRes, historyRes, episodesRes] = await Promise.all([
        api.get('/accounts/me'),
        api.get('/transactions/history', { params: { page, size: 5 } }),
        api.get('/episodes'),
      ]);

      const rawEpisodes   = episodesRes.data ?? [];

      // Mapeo de episodios con cálculo de estado de desbloqueo
      const mappedEpisodes = rawEpisodes.map(ep => {
        const isUnlocked = ep.unlocked;
        return {
          id:          ep.id,
          title:       ep.title,
          description: ep.description,
          esenciaCost: ep.cost,
          isPremium:   ep.isPremium,
          status:      isUnlocked ? 'Disponible' : 'Bloqueado',
        };
      });

      setEpisodes(mappedEpisodes);

      // Si hay episodio activo, actualiza su estado tras posible desbloqueo
      setActiveEpisode(prev => {
        if (!prev) return null;
        return mappedEpisodes.find(e => e.id === prev.id) ?? prev;
      });

      setAccount({
        ...accountRes.data,
        transactions: historyRes.data?.content ?? [],
      });

      setPagination({
        currentPage: historyRes.data?.number    ?? 0,
        totalPages:  historyRes.data?.totalPages ?? 1,
        isFirstPage: historyRes.data?.first      ?? true,
        isLastPage:  historyRes.data?.last        ?? true,
      });

      if (detectAdmin(identity.token || localStorage.getItem('token'))) {
        try {
          const [usersRes, metricsRes] = await Promise.all([
            api.get('/admin/users'),
            api.get('/admin/metrics')
          ]);
          setUsers(usersRes.data ?? []);
          setMetrics(metricsRes.data ?? null);
        } catch (err) {
          console.error('[useDashboard] Error fetching admin data:', err);
        }
      }
    } catch (err) {
      console.error('[useDashboard] Error fetching:', err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('token');
        navigate('/login', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // Carga inicial
  useEffect(() => { fetchData(0); }, [fetchData]);

  // ════════════════════════════════════════════════════════════
  // HANDLERS
  // ════════════════════════════════════════════════════════════
  const handlePageChange = useCallback((newPage) => {
    setLoading(true);
    fetchData(newPage);
  }, [fetchData]);

  const handleOpenUnlockModal = useCallback((episode = null) => {
    setPrefilledCase(episode ? { id: episode.id, cost: episode.esenciaCost } : null);
    setModalOpen(true);
  }, []);

  const handleUnlockSuccess = useCallback(() => {
    fetchData(0);
  }, [fetchData]);

  const handlePlayClick = useCallback((episode) => {
    setActiveEpisode(prev => {
      const next = prev?.id === episode.id ? null : episode;
      if (next && detectAdmin(localStorage.getItem('token'))) {
        setTimeout(() => fetchData(0), 500);
      }
      return next;
    });
  }, [fetchData]);

  const handleClosePlayer = useCallback(() => {
    setActiveEpisode(null);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  }, [navigate]);

  const handleToggleUserStatus = useCallback(async (id) => {
    try {
      await api.post(`/admin/users/${id}/toggle-status`);
      const [usersRes, metricsRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/metrics')
      ]);
      setUsers(usersRes.data ?? []);
      setMetrics(metricsRes.data ?? null);
    } catch (err) {
      console.error('[useDashboard] Error toggling status:', err);
    }
  }, []);

  // ════════════════════════════════════════════════════════════
  // DERIVED DATA
  // ════════════════════════════════════════════════════════════
  const freeEpisodes    = useMemo(() => episodes.filter(ep => !ep.isPremium), [episodes]);
  const premiumEpisodes = useMemo(() => episodes.filter(ep =>  ep.isPremium), [episodes]);

  // Episodios filtrados por categoría activa + término de búsqueda
  const filteredEpisodes = useMemo(() => episodes.filter(ep => {
    const matchesSearch   = !searchTerm || ep.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'TODOS' || ep.category?.toUpperCase() === selectedCategory;
    return matchesSearch && matchesCategory;
  }), [episodes, selectedCategory, searchTerm]);

  const filteredFree    = useMemo(() => filteredEpisodes.filter(ep => !ep.isPremium), [filteredEpisodes]);
  const filteredPremium = useMemo(() => filteredEpisodes.filter(ep =>  ep.isPremium), [filteredEpisodes]);

  // ════════════════════════════════════════════════════════════
  // API PÚBLICA DEL HOOK
  // ════════════════════════════════════════════════════════════
  return {
    // Identidad
    token:    identity.token,
    username: identity.username,
    userRole: identity.userRole,
    isAdmin:  identity.isAdmin,

    // Datos
    account,
    episodes,
    freeEpisodes,
    premiumEpisodes,
    filteredEpisodes,
    filteredFree,
    filteredPremium,
    activeEpisode,
    pagination,

    // Filtros
    CATEGORIES,
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,

    // UI state
    loading,
    activeTab,
    setActiveTab,
    modalOpen,
    prefilledCase,

    // Datos de administración
    users,
    metrics,
    handleToggleUserStatus,

    // Handlers
    handlePageChange,
    handleOpenUnlockModal,
    handleUnlockSuccess,
    handlePlayClick,
    handleClosePlayer,
    handleLogout,
    setModalOpen,
    fetchData,
  };
}

// Re-exporta decodeJwt para uso en componentes que lo necesiten
export { decodeJwt };
