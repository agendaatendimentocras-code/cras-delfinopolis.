import React, { useEffect, useState, useCallback } from 'react';
import {
  User,
  Phone,
  MapPin,
  DollarSign,
  FileText,
  Calendar,
  Activity,
  Clock,
  UserCheck,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { Modal } from './ui/Modal';
import { Badge } from './ui/Badge';
import { Card } from './ui/Card';
import { Spinner } from './ui/Spinner';
import { supabase } from '../lib/supabase';
import { formatDate, formatCPF, formatPhone } from '../lib/utils';
import type { Cidadao, EstatisticasCidadao, AtendimentoHistorico } from '../types/cidadao';

interface ProntuarioCidadaoModalProps {
  open: boolean;
  onClose: () => void;
  cidadao: Cidadao;
}

const statusBadgeMap: Record<string, { variant: 'success' | 'warning' | 'danger' | 'gray'; label: string }> = {
  agendado: { variant: 'warning', label: 'Agendado' },
  realizado: { variant: 'success', label: 'Realizado' },
  falta: { variant: 'danger', label: 'Falta' },
  cancelado: { variant: 'gray', label: 'Cancelado' },
};

export function ProntuarioCidadaoModal({ open, onClose, cidadao }: ProntuarioCidadaoModalProps) {
  const [loading, setLoading] = useState(true);
  const [estatisticas, setEstatisticas] = useState<EstatisticasCidadao>({ agendados: 0, realizados: 0, faltas: 0 });
  const [historico, setHistorico] = useState<AtendimentoHistorico[]>([]);

  const loadDados = useCallback(async () => {
    if (!open || !cidadao.id) return;
    setLoading(true);
    try {
      // Buscar atendimentos do cidadão com joins
      const { data, error } = await supabase
        .from('atendimentos')
        .select(`
          id,
          data,
          horario,
          status,
          observacoes,
          tipos_atendimento ( nome ),
          profiles:profissional_id ( nome )
        `)
        .eq('usuario_id', cidadao.id)
        .order('data', { ascending: false })
        .order('horario', { ascending: false })
        .limit(50);

      if (error) throw error;

      const atendimentos = (data || []) as any[];

      // Calcular estatísticas
      const agendados = atendimentos.filter((a) => a.status === 'agendado').length;
      const realizados = atendimentos.filter((a) => a.status === 'realizado').length;
      const faltas = atendimentos.filter((a) => a.status === 'falta' || a.status === 'faltou').length;
      setEstatisticas({ agendados, realizados, faltas });

      // Mapear histórico
      const hist: AtendimentoHistorico[] = atendimentos.map((a) => ({
        id: a.id,
        data: a.data,
        horario: a.horario || '--:--',
        tipo: a.tipos_atendimento?.nome || '—',
        profissional_nome: a.profiles?.nome || '—',
        status: a.status === 'faltou' ? 'falta' : a.status,
        observacoes: a.observacoes || undefined,
      }));
      setHistorico(hist);
    } catch (err) {
      console.error('Erro ao carregar prontuário:', err);
    } finally {
      setLoading(false);
    }
  }, [open, cidadao.id]);

  useEffect(() => { loadDados(); }, [loadDados]);

  return (
    <Modal open={open} onClose={onClose} title={`Prontuário — ${cidadao.nome}`} size="lg">
      {loading ? (
        <div className="flex justify-center py-8">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* === Dados Pessoais === */}
          <Card padding="sm">
            <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
              <User size={16} /> Dados Pessoais
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <div><span className="text-muted">CPF:</span> {cidadao.cpf ? formatCPF(cidadao.cpf) : '—'}</div>
              <div><span className="text-muted">Nascimento:</span> {cidadao.data_nascimento ? formatDate(cidadao.data_nascimento) : '—'}</div>
              <div className="flex items-center gap-1"><Phone size={14} className="text-muted" /> {cidadao.telefone ? formatPhone(cidadao.telefone) : '—'}</div>
              <div className="flex items-center gap-1"><Phone size={14} className="text-accent" /> {cidadao.whatsapp ? formatPhone(cidadao.whatsapp) : '—'}</div>
              <div className="flex items-center gap-1"><span className="text-muted">E-mail:</span> {cidadao.email || '—'}</div>
              <div className="flex items-center gap-1"><MapPin size={14} className="text-muted" /> {cidadao.endereco || '—'}</div>
              <div><span className="text-muted">Bairro:</span> {cidadao.bairro || '—'}</div>
              <div><span className="text-muted">Cidade:</span> {cidadao.cidade || '—'}</div>
              <div className="flex items-center gap-1"><DollarSign size={14} className="text-success" /> {cidadao.renda != null ? `R$ ${cidadao.renda.toFixed(2)}` : '—'}</div>
              <div><span className="text-muted">NIS:</span> {cidadao.nis || '—'}</div>
            </div>
            {cidadao.observacoes && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs text-muted mb-1 flex items-center gap-1"><FileText size={12} /> Observações</p>
                <p className="text-sm text-gray-600">{cidadao.observacoes}</p>
              </div>
            )}
            <div className="mt-3">
              <Badge variant={cidadao.status === 'ativo' ? 'success' : 'danger'}>
                {cidadao.status === 'ativo' ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>
          </Card>

          {/* === Estatísticas === */}
          <Card padding="sm">
            <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
              <Activity size={16} /> Estatísticas de Atendimento
            </h3>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-warning/10 rounded-lg p-3">
                <Calendar size={20} className="text-warning mx-auto mb-1" />
                <p className="text-2xl font-bold text-warning">{estatisticas.agendados}</p>
                <p className="text-xs text-muted">Agendados</p>
              </div>
              <div className="bg-success/10 rounded-lg p-3">
                <UserCheck size={20} className="text-success mx-auto mb-1" />
                <p className="text-2xl font-bold text-success">{estatisticas.realizados}</p>
                <p className="text-xs text-muted">Realizados</p>
              </div>
              <div className="bg-danger/10 rounded-lg p-3">
                <XCircle size={20} className="text-danger mx-auto mb-1" />
                <p className="text-2xl font-bold text-danger">{estatisticas.faltas}</p>
                <p className="text-xs text-muted">Faltas</p>
              </div>
            </div>
          </Card>

          {/* === Histórico === */}
          <Card padding="sm">
            <h3 className="text-sm font-semibold text-primary mb-3 flex items-center gap-2">
              <Clock size={16} /> Histórico de Atendimentos
            </h3>
            {historico.length === 0 ? (
              <p className="text-sm text-muted py-4 text-center">Nenhum atendimento registrado.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {historico.map((a) => {
                  const badge = statusBadgeMap[a.status] || { variant: 'gray' as const, label: a.status };
                  return (
                    <div key={a.id} className="flex items-start gap-3 p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors text-sm">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800">{a.tipo}</p>
                        <p className="text-xs text-muted">
                          {formatDate(a.data)} às {a.horario} • Prof. {a.profissional_nome}
                        </p>
                        {a.observacoes && (
                          <p className="text-xs text-gray-500 mt-0.5">{a.observacoes}</p>
                        )}
                      </div>
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}
    </Modal>
  );
}