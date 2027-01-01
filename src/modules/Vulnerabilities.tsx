import React, { useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateVulnerabilityPriority, classifyCvssSeverity } from '../lib/riskMath';
import { exportCsv } from '../lib/pdfExport';
import type { Vulnerability } from '../types/domain';

export const Vulnerabilities: React.FC = () => {
  const { organization, vulnerabilities, assets, upsertDocItem, deleteDocItem } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [cveId, setCveId] = useState('');
  const [title, setTitle] = useState('');
  const [assetId, setAssetId] = useState('');
  const [cvss, setCvss] = useState(7.5);
  const [epss, setEpss] = useState(0.35);
  const [kev, setKev] = useState(false);
  const [exposure, setExposure] = useState(4);
  const [criticality, setCriticality] = useState(4);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cveId.trim() || !title.trim()) return;
    const asset = assets.find((a) => a.id === assetId);
    const v: Vulnerability = {
      id: `vln-${crypto.randomUUID().slice(0, 8)}`,
      orgId: organization.orgId,
      cveId: cveId.trim().toUpperCase(),
      title: title.trim(),
      assetId: asset?.id || '',
      assetName: asset?.name || 'Geral',
      cvss,
      epss,
      kev,
      severity: classifyCvssSeverity(cvss),
      exposure,
      criticality,
      priorityScore: calculateVulnerabilityPriority(cvss, exposure, criticality),
      owner: 'SecOps',
      dueDate: new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10),
      status: 'open',
    };
    await upsertDocItem('vulnerabilities', v);
    setCveId('');
    setTitle('');
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Gestão de Vulnerabilidades</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Registro manual CVE, CVSS 4.0, EPSS, indicador CISA KEV e priorização determinística Pv = S × E × C (Cap. 13).
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              exportCsv(
                'sygma-vulnerabilidades.csv',
                ['CVE', 'Titulo', 'Ativo', 'CVSS', 'EPSS', 'KEV', 'Prioridade_Pv', 'Status'],
                vulnerabilities.map((v) => [v.cveId, v.title, v.assetName, v.cvss, v.epss, v.kev, v.priorityScore, v.status]),
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-1.5 text-xs text-slate-200"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Registrar CVE
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-4 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <input required value={cveId} onChange={(e) => setCveId(e.target.value)} placeholder="CVE-2026-XXXXX" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white font-mono" />
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título da vulnerabilidade" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white md:col-span-2" />
          <select value={assetId} onChange={(e) => setAssetId(e.target.value)} className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white">
            <option value="">Ativo afetado</option>
            {assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <label className="text-slate-400">CVSS (0–10)<input type="number" step="0.1" min={0} max={10} value={cvss} onChange={(e) => setCvss(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
          <label className="text-slate-400">EPSS (0–1)<input type="number" step="0.01" min={0} max={1} value={epss} onChange={(e) => setEpss(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
          <label className="text-slate-400">Exp (1–5) / Crit (1–5)<div className="mt-1 flex gap-2"><input type="number" min={1} max={5} value={exposure} onChange={(e) => setExposure(Number(e.target.value))} className="w-1/2 rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /><input type="number" min={1} max={5} value={criticality} onChange={(e) => setCriticality(Number(e.target.value))} className="w-1/2 rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></div></label>
          <div className="flex items-end justify-between gap-2">
            <label className="flex items-center gap-1.5 text-slate-300"><input type="checkbox" checked={kev} onChange={(e) => setKev(e.target.checked)} />CISA KEV</label>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-1.5 font-semibold text-white">Salvar</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#162440] bg-[#0b1324]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#162440] bg-[#080f1f] text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3">CVE / Título</th>
              <th className="px-3 py-3">Ativo</th>
              <th className="px-3 py-3 text-right">CVSS</th>
              <th className="px-3 py-3 text-right">EPSS</th>
              <th className="px-3 py-3 text-center">KEV</th>
              <th className="px-3 py-3 text-right">Pv</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#162440]">
            {[...vulnerabilities].sort((a, b) => b.priorityScore - a.priorityScore).map((v) => (
              <tr key={v.id} className="hover:bg-[#101c33]/70">
                <td className="px-4 py-3">
                  <div className="font-mono text-[10px] text-cyan-400">{v.cveId}</div>
                  <div className="font-medium text-white">{v.title}</div>
                </td>
                <td className="px-3 py-3 text-slate-300">{v.assetName}</td>
                <td className={`px-3 py-3 text-right font-mono font-bold num ${v.cvss >= 9 ? 'text-red-400' : v.cvss >= 7 ? 'text-orange-400' : 'text-amber-300'}`}>{v.cvss.toFixed(1)}</td>
                <td className="px-3 py-3 text-right font-mono text-slate-300 num">{(v.epss * 100).toFixed(0)}%</td>
                <td className="px-3 py-3 text-center font-mono text-[10px]">{v.kev ? <span className="text-red-400 font-bold">SIM</span> : <span className="text-slate-500">NÃO</span>}</td>
                <td className="px-3 py-3 text-right font-mono font-bold text-white num">{v.priorityScore.toFixed(1)}</td>
                <td className="px-3 py-3">
                  <select value={v.status} onChange={(e) => upsertDocItem('vulnerabilities', { ...v, status: e.target.value as Vulnerability['status'] })} className="rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-[11px] text-slate-200">
                    <option value="open">Aberta</option>
                    <option value="in_progress">Em correção</option>
                    <option value="verified">Verificada</option>
                    <option value="deferred">Diferida</option>
                  </select>
                </td>
                <td className="px-3 py-3 text-right">
                  <button type="button" onClick={() => deleteDocItem('vulnerabilities', v.id)} className="text-slate-500 hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
