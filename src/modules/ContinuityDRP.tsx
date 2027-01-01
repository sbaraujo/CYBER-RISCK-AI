import React, { useState } from 'react';
import { Download, Plus, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportContinuityPlanPdf } from '../lib/pdfExport';
import { formatCurrency } from '../lib/riskMath';
import type { BIAProcess } from '../types/domain';

export const ContinuityDRP: React.FC = () => {
  const { organization, locale, bias, continuityPlans, upsertDocItem } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [processName, setProcessName] = useState('');
  const [department, setDepartment] = useState('Operações');
  const [rto, setRto] = useState(2);
  const [rpo, setRpo] = useState(1);
  const [mtpd, setMtpd] = useState(8);
  const [hourlyLoss, setHourlyLoss] = useState(15000);
  const [strategy, setStrategy] = useState('Warm Standby + Backup Imutável 3-2-1-1-0');

  const handleAddBia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!processName.trim()) return;
    const item: BIAProcess = {
      id: `bia-${crypto.randomUUID().slice(0, 8)}`,
      orgId: organization.orgId,
      code: `BIA-${String(bias.length + 1).padStart(2, '0')}`,
      processName: processName.trim(),
      department,
      criticality: rto <= 2 ? 'CRITICAL' : rto <= 6 ? 'HIGH' : 'MEDIUM',
      rtoHours: rto,
      rpoHours: rpo,
      mtpdHours: mtpd,
      wrtHours: Math.max(0.5, rto * 0.5),
      hourlyLoss,
      dependencies: 'IAM, Rede Core, Banco de Dados',
      recoveryStrategy: strategy,
    };
    await upsertDocItem('bia', item);
    setProcessName('');
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Continuidade de Negócio, BIA & DRP</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Processos críticos (RTO, RPO, MTPD, WRT), política de backup 3-2-1-1-0 WORM e planos imprimíveis BCP/DRP/IRP.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Novo Processo BIA
          </button>
          <button
            type="button"
            onClick={() => exportContinuityPlanPdf(organization.name, bias, continuityPlans, locale)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            Exportar Plano PDF
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAddBia} className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input required value={processName} onChange={(e) => setProcessName(e.target.value)} placeholder="Nome do processo crítico" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
          <input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Departamento" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
          <input value={strategy} onChange={(e) => setStrategy(e.target.value)} placeholder="Estratégia de recuperação" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
          <label className="text-slate-400">RTO (h)<input type="number" step="0.5" value={rto} onChange={(e) => setRto(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
          <label className="text-slate-400">RPO (h)<input type="number" step="0.25" value={rpo} onChange={(e) => setRpo(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
          <label className="text-slate-400">MTPD (h) / Perda/h<div className="mt-1 flex gap-2"><input type="number" value={mtpd} onChange={(e) => setMtpd(Number(e.target.value))} className="w-20 rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /><input type="number" value={hourlyLoss} onChange={(e) => setHourlyLoss(Number(e.target.value))} className="flex-1 rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></div></label>
          <div className="md:col-span-3 flex justify-end">
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-1.5 font-semibold text-white">Salvar Processo BIA</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#162440] bg-[#0b1324]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#162440] bg-[#080f1f] text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3">Processo Crítico</th>
              <th className="px-3 py-3 text-right">RTO (h)</th>
              <th className="px-3 py-3 text-right">RPO (h)</th>
              <th className="px-3 py-3 text-right">MTPD (h)</th>
              <th className="px-3 py-3 text-right">Custo / Hora</th>
              <th className="px-3 py-3">Estratégia</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#162440]">
            {bias.map((b) => (
              <tr key={b.id} className="hover:bg-[#101c33]/70">
                <td className="px-4 py-3">
                  <div className="font-mono text-[10px] text-cyan-400">{b.code} · {b.criticality}</div>
                  <div className="font-medium text-white">{b.processName}</div>
                  <div className="text-[11px] text-slate-400">Dep.: {b.dependencies}</div>
                </td>
                <td className="px-3 py-3 text-right font-mono text-cyan-300 font-bold num">{b.rtoHours}</td>
                <td className="px-3 py-3 text-right font-mono text-slate-200 num">{b.rpoHours}</td>
                <td className="px-3 py-3 text-right font-mono text-amber-300 num">{b.mtpdHours}</td>
                <td className="px-3 py-3 text-right font-mono text-red-400 num">{formatCurrency(b.hourlyLoss, locale)}</td>
                <td className="px-3 py-3 text-slate-300 max-w-xs">{b.recoveryStrategy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {continuityPlans.map((plan) => (
          <div key={plan.id} className="rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] text-cyan-400">{plan.type} · v{plan.version} · Último teste: {plan.lastTested}</div>
                <h3 className="mt-1 font-display text-base font-bold text-white">{plan.title}</h3>
              </div>
              <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
            </div>
            <div className="text-xs text-slate-300">
              <strong className="text-slate-100">Backup:</strong> {plan.backupPolicy}
            </div>
            <div className="text-xs text-slate-300">
              <strong className="text-slate-100">Comunicação:</strong> {plan.commsProtocol}
            </div>
            <ol className="space-y-1 border-t border-[#162440] pt-3 text-xs text-slate-300">
              {plan.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
};
