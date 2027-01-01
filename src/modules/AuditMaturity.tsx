import React, { useMemo, useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { Download, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AUDIT_DOMAINS_14 } from '../data/demoData';
import { calculateMaturityAverage } from '../lib/riskMath';
import { exportAuditMaturityPdf } from '../lib/pdfExport';
import type { AuditRecord, AuditStatus } from '../types/domain';

const STATUS_COLOR: Record<AuditStatus, string> = {
  compliant: 'text-emerald-400',
  partially_compliant: 'text-amber-300',
  non_compliant: 'text-red-400',
  not_applicable: 'text-slate-400',
  not_assessed: 'text-slate-500',
};

export const AuditMaturity: React.FC = () => {
  const { organization, audits, findings, maturity, upsertDocItem } = useApp();
  const [tab, setTab] = useState<'compliance' | 'findings' | 'maturity'>('compliance');
  const [showAdd, setShowAdd] = useState(false);

  const [domain, setDomain] = useState(AUDIT_DOMAINS_14[0]);
  const [controlRef, setControlRef] = useState('');
  const [requirement, setRequirement] = useState('');
  const [status, setStatus] = useState<AuditStatus>('not_assessed');
  const [evidenceSummary, setEvidenceSummary] = useState('');

  const summary = useMemo(() => calculateMaturityAverage(maturity.map((m) => m.currentLevel)), [maturity]);

  const radarData = useMemo(
    () =>
      maturity.map((m) => ({
        domain: m.domain.split(' ')[0],
        Atual: m.currentLevel,
        Meta: m.targetLevel,
      })),
    [maturity],
  );

  const handleAddAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!controlRef.trim() || !requirement.trim()) return;
    const rec: AuditRecord = {
      id: `aud-${crypto.randomUUID().slice(0, 8)}`,
      orgId: organization.orgId,
      domain,
      controlRef: controlRef.trim(),
      requirement: requirement.trim(),
      status,
      evidenceSummary: evidenceSummary.trim(),
      auditor: 'Auditor Interno',
      dueDate: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
      actionPlan: '',
    };
    await upsertDocItem('audits', rec);
    setControlRef('');
    setRequirement('');
    setEvidenceSummary('');
    setShowAdd(false);
  };

  const handleMaturityChange = async (id: string, nextLevel: number) => {
    const target = maturity.find((m) => m.id === id);
    if (!target) return;
    await upsertDocItem('maturity', { ...target, currentLevel: nextLevel });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Auditoria, Conformidade & Maturidade</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            14 domínios, 5 status de conformidade, achados/ações corretivas e maturidade em 5 níveis (estritamente separada do score de risco).
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportAuditMaturityPdf(organization.name, audits, maturity)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
        >
          <Download className="h-3.5 w-3.5 text-cyan-400" />
          Exportar PDF
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#162440] pb-2">
        {[
          { id: 'compliance' as const, label: `Conformidade (${audits.length})` },
          { id: 'findings' as const, label: `Achados & Ações (${findings.length})` },
          { id: 'maturity' as const, label: `Maturidade 1–5 (${summary.average.toFixed(2)})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === t.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-[#101c33] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'compliance' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Novo Requisito de Auditoria
            </button>
          </div>
          {showAdd && (
            <form onSubmit={handleAddAudit} className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select value={domain} onChange={(e) => setDomain(e.target.value)} className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white">
                  {AUDIT_DOMAINS_14.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <input required value={controlRef} onChange={(e) => setControlRef(e.target.value)} placeholder="Referência (ex: ISO 27001 A.8.5)" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
                <select value={status} onChange={(e) => setStatus(e.target.value as AuditStatus)} className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white">
                  <option value="compliant">Conforme</option>
                  <option value="partially_compliant">Parcialmente Conforme</option>
                  <option value="non_compliant">Não Conforme</option>
                  <option value="not_applicable">Não Aplicável</option>
                  <option value="not_assessed">Não Avaliado</option>
                </select>
              </div>
              <input required value={requirement} onChange={(e) => setRequirement(e.target.value)} placeholder="Descrição do requisito" className="w-full rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
              <input value={evidenceSummary} onChange={(e) => setEvidenceSummary(e.target.value)} placeholder="Resumo da evidência" className="w-full rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
              <button type="submit" className="rounded-lg bg-blue-600 px-4 py-1.5 font-semibold text-white">Salvar Requisito</button>
            </form>
          )}
          <div className="overflow-x-auto rounded-xl border border-[#162440] bg-[#0b1324]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#162440] bg-[#080f1f] text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Domínio / Ref.</th>
                  <th className="px-3 py-3">Requisito</th>
                  <th className="px-3 py-3">Evidência</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#162440]">
                {audits.map((a) => (
                  <tr key={a.id} className="hover:bg-[#101c33]/70">
                    <td className="px-4 py-3">
                      <div className="font-mono text-[10px] text-cyan-400">{a.controlRef}</div>
                      <div className="text-slate-200 font-medium">{a.domain}</div>
                    </td>
                    <td className="px-3 py-3 text-slate-300 max-w-sm">{a.requirement}</td>
                    <td className="px-3 py-3 text-slate-400 max-w-xs">{a.evidenceSummary || 'Sem evidência anexada'}</td>
                    <td className="px-3 py-3">
                      <select
                        value={a.status}
                        onChange={(e) => upsertDocItem('audits', { ...a, status: e.target.value as AuditStatus })}
                        className={`rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-[11px] font-mono ${STATUS_COLOR[a.status]}`}
                      >
                        <option value="compliant">Conforme</option>
                        <option value="partially_compliant">Parcial</option>
                        <option value="non_compliant">Não Conforme</option>
                        <option value="not_applicable">N/A</option>
                        <option value="not_assessed">Não Avaliado</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'findings' && (
        <div className="space-y-3">
          {findings.map((f) => (
            <div key={f.id} className="rounded-xl border border-[#162440] bg-[#0b1324] p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] text-cyan-400">{f.code} · {f.domain} · Prazo: {f.dueDate}</div>
                <div className="mt-1 text-sm font-semibold text-white">{f.title}</div>
                <div className="mt-1 text-xs text-slate-400">Ação corretiva: {f.correctiveAction}</div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className={`font-mono text-xs font-bold ${f.severity === 'CRITICAL' ? 'text-red-400' : f.severity === 'HIGH' ? 'text-orange-400' : 'text-amber-300'}`}>
                  {f.severity}
                </span>
                <select
                  value={f.status}
                  onChange={(e) => upsertDocItem('findings', { ...f, status: e.target.value as typeof f.status })}
                  className="rounded border border-[#1f3356] bg-[#080f1f] px-2.5 py-1 text-xs text-slate-200"
                >
                  <option value="open">Aberto</option>
                  <option value="in_progress">Em execução</option>
                  <option value="submitted">Enviado</option>
                  <option value="verified">Verificado</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'maturity' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-xl border border-[#162440] bg-[#0b1324] p-5">
            <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">Índice de Maturidade Organizacional</div>
            <div className="mt-1 font-mono text-3xl font-bold text-white num">{summary.average.toFixed(2)} / 5.00</div>
            <div className="text-xs text-slate-400 mb-4">{summary.label}</div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#1f3356" />
                  <PolarAngleAxis dataKey="domain" stroke="#94a3b8" fontSize={10} />
                  <PolarRadiusAxis domain={[0, 5]} stroke="#475569" fontSize={10} />
                  <Radar name="Atual" dataKey="Atual" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.28} />
                  <Radar name="Meta" dataKey="Meta" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
                  <Tooltip contentStyle={{ backgroundColor: '#0c162b', borderColor: '#1f3356', borderRadius: 8, fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="lg:col-span-7 rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-white">Análise de Lacunas (Gap Analysis por Domínio)</h3>
            <div className="divide-y divide-[#162440]">
              {maturity.map((m) => (
                <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-white">{m.domain}</div>
                    <div className="text-[11px] text-slate-400">{m.gapSummary}</div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                    <input
                      type="range"
                      min={1}
                      max={5}
                      step={0.1}
                      value={m.currentLevel}
                      onChange={(e) => handleMaturityChange(m.id, Number(e.target.value))}
                      className="w-24 accent-cyan-400"
                    />
                    <span className="text-cyan-300 font-bold num">{m.currentLevel.toFixed(1)}</span>
                    <span className="text-slate-500 num">/ {m.targetLevel.toFixed(1)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
