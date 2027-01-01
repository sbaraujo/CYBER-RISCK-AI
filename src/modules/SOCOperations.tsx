import React, { useState } from 'react';
import { Info, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SOCEvent } from '../types/domain';

export const SOCOperations: React.FC = () => {
  const { organization, socEvents, upsertDocItem, deleteDocItem } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [classification, setClassification] = useState('Tentativa de Intrusão / Auth');
  const [affectedAsset, setAffectedAsset] = useState('');
  const [severity, setSeverity] = useState<SOCEvent['severity']>('MEDIUM');
  const [timelineNotes, setTimelineNotes] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: SOCEvent = {
      id: `soc-${crypto.randomUUID().slice(0, 8)}`,
      orgId: organization.orgId,
      code: `EVT-${new Date().getFullYear()}-${String(socEvents.length + 1).padStart(3, '0')}`,
      title: title.trim(),
      source: 'Registro Manual (sem SIEM conectado)',
      severity,
      classification,
      affectedAsset: affectedAsset.trim() || 'Não informado',
      status: 'new',
      analyst: 'Analista SOC N1',
      timelineNotes: timelineNotes.trim(),
      lessonsLearned: '',
      occurredAt: new Date().toISOString(),
    };
    await upsertDocItem('socEvents', item);
    setTitle('');
    setAffectedAsset('');
    setTimelineNotes('');
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">SOC & Operações de Segurança</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Registro manual de eventos, triagem, investigação, evidências, timeline e lições aprendidas (Cap. 18 & Cap. 19).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Registrar Evento
        </button>
      </div>

      {/* Honest architectural transparency notice */}
      <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-4 py-3 flex items-start gap-2.5 text-xs text-cyan-200">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-cyan-400" />
        <div>
          <strong>Modo Registro Manual Ativo:</strong> Este módulo não exibe monitoramento SIEM/EDR/XDR fictício em tempo real. Conectores futuros (Wazuh, Sentinel, Elastic, Syslog RFC 5424 e feeds STIX/TAXII) devem ser integrados via API server-side quando disponíveis no ambiente do cliente.
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Descrição do evento" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white md:col-span-2" />
          <select value={severity} onChange={(e) => setSeverity(e.target.value as SOCEvent['severity'])} className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white">
            <option value="LOW">Baixa (P4)</option>
            <option value="MEDIUM">Média (P3)</option>
            <option value="HIGH">Alta (P2)</option>
            <option value="CRITICAL">Crítica (P1)</option>
          </select>
          <input value={classification} onChange={(e) => setClassification(e.target.value)} placeholder="Classificação / Tática" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
          <input value={affectedAsset} onChange={(e) => setAffectedAsset(e.target.value)} placeholder="Ativo afetado" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
          <input value={timelineNotes} onChange={(e) => setTimelineNotes(e.target.value)} placeholder="Notas iniciais da timeline" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
          <div className="md:col-span-3 flex justify-end">
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-1.5 font-semibold text-white">Registrar</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {socEvents.map((ev) => (
          <div key={ev.id} className="rounded-xl border border-[#162440] bg-[#0b1324] p-4 space-y-2">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] text-cyan-400">
                  {ev.code} · {ev.severity} · {ev.source}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-white">{ev.title}</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  Ativo: {ev.affectedAsset} · Classificação: {ev.classification}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={ev.status}
                  onChange={(e) => upsertDocItem('socEvents', { ...ev, status: e.target.value as SOCEvent['status'] })}
                  className="rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-[11px] text-slate-200"
                >
                  <option value="new">Novo</option>
                  <option value="triaging">Triagem</option>
                  <option value="investigating">Investigação</option>
                  <option value="contained">Contido</option>
                  <option value="resolved">Resolvido</option>
                </select>
                <button type="button" onClick={() => deleteDocItem('socEvents', ev.id)} className="text-slate-500 hover:text-red-400">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            {ev.timelineNotes && (
              <div className="border-t border-[#162440] pt-2 text-xs text-slate-300 font-mono">
                {ev.timelineNotes}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
