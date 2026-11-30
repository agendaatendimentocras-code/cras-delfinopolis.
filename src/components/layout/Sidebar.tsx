import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  Calendar,
  Users,
  UsersRound,
  Stethoscope,
  Tag,
  PartyPopper,
  MessageCircle,
  FileText,
  ClipboardList,
  Settings,
  ScrollText,
  ChevronLeft,
  ChevronRight,
  LogOut,
  BarChart3,
  BarChartBig,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../stores/auth-store';
import { useUIStore } from '../../stores/ui-store';
import { logout } from '../../services/auth.service';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
  badge?: number;
}

export function Sidebar() {
  const { sidebarCollapsed } = useUIStore();
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const chatBadge = useUIStore((s) => s.chatBadge);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const profile = useAuthStore((s) => s.profile);

  const navItems: NavItem[] = [
    { to: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { to: '/atendimentos', label: 'Atendimentos', icon: <CalendarDays size={20} /> },
    { to: '/agenda', label: 'Agendamentos', icon: <Calendar size={20} /> },
    { to: '/cidadaos', label: 'Cidadãos', icon: <UsersRound size={20} /> },
    { to: '/usuarios', label: 'Usuários', icon: <Users size={20} /> },
    { to: '/dashboard-mensal', label: 'Visão Mensal', icon: <BarChart3 size={20} /> },
    { to: '/dashboard-anual', label: 'Visão Anual', icon: <BarChartBig size={20} /> },
    { to: '/profissionais', label: 'Profissionais', icon: <Stethoscope size={20} />, adminOnly: true },
    { to: '/tipos-atendimento', label: 'Tipos', icon: <Tag size={20} />, adminOnly: true },
    { to: '/feriados', label: 'Feriados', icon: <PartyPopper size={20} />, adminOnly: true },
    { to: '/chat', label: 'Chat', icon: <MessageCircle size={20} />, badge: chatBadge },
    { to: '/relatorio', label: 'Documentos e Relatórios', icon: <FileText size={20} /> },
    { to: '/configuracoes', label: 'Configurações', icon: <Settings size={20} />, adminOnly: true },
    { to: '/auditoria', label: 'Logs', icon: <ScrollText size={20} />, adminOnly: true },
  ];

  const filteredItems = navItems.filter(
    (item) => !item.adminOnly || isAdmin
  );

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Erro ao sair:', err);
    }
  };

  return (
    <aside
      className={cn(
        'fixed top-0 left-0 h-screen bg-primary text-white flex flex-col z-40 transition-all duration-300',
        sidebarCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo / Header */}
      <div className="flex flex-col items-center gap-2 px-3 py-4 border-b border-white/15 cras-sidebar-brand">
        <div className="w-16 h-16 shrink-0 flex items-center justify-center overflow-hidden bg-transparent">
          <img src="/logo-cras-oficial.png" alt="CRAS Delfinópolis" className="w-full h-full object-contain" />
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0 text-center">
            <h1 className="text-base font-bold leading-tight">CRAS</h1>
            <p className="text-sm font-semibold text-white/90 leading-tight">Delfinópolis</p>
            <p className="text-[10px] text-white/60 leading-tight mt-1">Sistema de Atendimento</p>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="p-1 rounded hover:bg-white/10 transition-colors"
          aria-label={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
        >
          {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {filteredItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-0.5',
                isActive
                  ? 'bg-white/20 text-white font-medium'
                  : 'text-white/70 hover:bg-white/10 hover:text-white',
                sidebarCollapsed && 'justify-center px-2'
              )
            }
            title={sidebarCollapsed ? item.label : undefined}
          >
            <span className={cn('relative', item.badge ? item.badge > 0 : false)}>
              {item.icon}
              {/* Badge sobre o ícone quando sidebar colapsada */}
              {sidebarCollapsed && item.badge && item.badge > 0 ? (
                <span className="absolute -top-1.5 -right-1.5 bg-danger text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              ) : null}
            </span>
            {!sidebarCollapsed && (
              <span className="flex-1 truncate">{item.label}</span>
            )}
            {/* Badge ao lado do texto quando sidebar expandida */}
            {!sidebarCollapsed && item.badge && item.badge > 0 ? (
              <span className="bg-danger text-white text-xs font-bold rounded-full px-2 py-0.5 min-w-[20px] text-center leading-none animate-badge-pulse">
                {item.badge > 99 ? '99+' : item.badge}
              </span>
            ) : null}
          </NavLink>
        ))}
      </nav>

      {/* User / Logout */}
      <div className="border-t border-white/10 p-3">
        {!sidebarCollapsed && profile && (
          <div className="text-xs text-white/60 mb-2 truncate">
            {profile.nome} ({profile.perfil})
          </div>
        )}
        <button
          onClick={handleLogout}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors',
            sidebarCollapsed && 'justify-center'
          )}
          title="Sair"
        >
          <LogOut size={18} />
          {!sidebarCollapsed && <span>Sair</span>}
        </button>
      </div>
    </aside>
  );
}
