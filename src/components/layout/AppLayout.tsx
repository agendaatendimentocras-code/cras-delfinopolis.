import React, { useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { Sidebar } from './Sidebar';
import { ToastContainer } from '../ui/Toast';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { useAuthStore } from '../../stores/auth-store';
import { useUIStore } from '../../stores/ui-store';
import { Spinner } from '../ui/Spinner';
import { Search, Bell, MoreVertical } from 'lucide-react';
import { setupVisibilityHandler, fetchUnreadChatCount } from '../../lib/notifications';
import { useAuth } from '../../hooks/use-auth';

export function AppLayout() {
  const { isAuthenticated, loading, profile } = useAuth();
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const setChatBadge = useUIStore((s) => s.setChatBadge);
  const clearChatBadge = useUIStore((s) => s.clearChatBadge);

  // Registrar visibility handler global — para o title flash e atualiza badge
  useEffect(() => {
    if (!profile) return;

    const cleanup = setupVisibilityHandler(async () => {
      // Ao voltar para a aba: recarregar badge de não lidas
      const count = await fetchUnreadChatCount(profile.id);
      setChatBadge(count);
    });

    // Carregar badge inicial
    fetchUnreadChatCount(profile.id).then((count) => {
      setChatBadge(count);
    });

    return cleanup;
  }, [profile, setChatBadge]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-bg">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar />
      <main
        className={cn(
          'transition-all duration-300 min-h-screen',
          sidebarCollapsed ? 'ml-16' : 'ml-64'
        )}
      >
        <header className="cras-topbar">
          <div className="cras-topbar-brand">
            <img src="/logo-cras-oficial.png" alt="" />
            <strong>CRAS Delfinópolis</strong>
          </div>
          <div className="cras-topbar-actions" aria-label="Ações rápidas">
            <button type="button" aria-label="Pesquisar" title="Pesquisar"><Search size={19} /></button>
            <button type="button" aria-label="Notificações" title="Notificações"><Bell size={19} /></button>
            <button type="button" aria-label="Mais opções" title="Mais opções"><MoreVertical size={19} /></button>
          </div>
        </header>
        <div className="page-container">
          <Outlet />
        </div>
      </main>
      <ToastContainer />
      <ConfirmDialog />
    </div>
  );
}
