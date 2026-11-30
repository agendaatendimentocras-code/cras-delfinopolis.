import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { UsuariosPage } from './pages/UsuariosPage';
import { ProfissionaisPage } from './pages/ProfissionaisPage';
import { AtendimentosPage } from './pages/AtendimentosPage';
import { AgendaPage } from './pages/AgendaPage';
import { TiposAtendimentoPage } from './pages/TiposAtendimentoPage';
import { FeriadosPage } from './pages/FeriadosPage';
import { ChatPage } from './pages/ChatPage';
import { RelatorioPage } from './pages/RelatorioPage';
import { ConfiguracoesPage } from './pages/ConfiguracoesPage';
import { DashboardMensalPage } from './pages/DashboardMensalPage';
import { DashboardAnualPage } from './pages/DashboardAnualPage';
import { AuditoriaPage } from './pages/AuditoriaPage';
import { CidadaosPage } from './pages/CidadaosPage';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/dashboard-mensal" element={<DashboardMensalPage />} />
            <Route path="/dashboard-anual" element={<DashboardAnualPage />} />
            <Route path="/atendimentos" element={<AtendimentosPage />} />
            <Route path="/agenda" element={<AgendaPage />} />
            <Route path="/usuarios" element={<UsuariosPage />} />
            <Route path="/cidadaos" element={<CidadaosPage />} />
            <Route path="/profissionais" element={<ProfissionaisPage />} />
            <Route path="/tipos-atendimento" element={<TiposAtendimentoPage />} />
            <Route path="/feriados" element={<FeriadosPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/relatorio" element={<RelatorioPage />} />
            <Route path="/configuracoes" element={<ConfiguracoesPage />} />
            <Route path="/auditoria" element={<AuditoriaPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
