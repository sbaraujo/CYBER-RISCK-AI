import React, { useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportSupplierReportPdf } from '../lib/pdfExport';
import type { Supplier } from '../types/domain';

export const ThirdPartyRisk: React.FC = () => {
  const { organization, suppliers, upsertDocItem, deleteDocItem } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('SaaS / Cloud');
  const [criticality, setCriticality] = useState<Supplier['criticality']>('HIGH');
  const [dataAccess, setDataAccess] = useState('');
  const [score, setScore] = useState(75);
  const [dpa, setDpa] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const item: Supplier = {
      id: `sup-${crypto.randomUUID().slice(0, 8)}`,
      orgId: organization.orgId,
      name: name.trim(),
      category,
      criticality,
      dataAccess: dataAccess.trim() || 'Dados corporativos internos',
      contractualControls: dpa ? 'Cláusula LGPD/DPA assinada' : 'DPA pendente',
      lgpdDpaSigned: dpa,
      questionnaireScore: score,
      status: score >= 80 && dpa ? 'approved' : score >= 60 ? 'conditional' : 'review_required',
      owner: 'Procurement / Sec',
      nextReview: new Date(Date.now() + 180 * 86400_000).toISOString().slice(0, 10),
      correctiveAction: dpa ? 'Revisão periódica anual.' : 'Assinar aditivo DPA LGPD/RGPD.',
    };
    await upsertDocItem('suppliers', item);
    setName('');
    setDataAccess('');
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Risco de Terceiros & Fornecedores</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Registro de fornecedores críticos, acesso a dados pessoais, DPA LGPD/RGPD, questionários e ações corretivas.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => exportSupplierReportPdf(organization.name, suppliers)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-1.5 text-xs text-slate-200"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            PDF
          </button>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Novo Fornecedor
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Razão social / Nome" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
          <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Categoria" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
          <select value={criticality} onChange={(e) => setCriticality(e.target.value as Supplier['criticality'])} className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white">
            <option value="LOW">Baixa</option>
            <option value="MEDIUM">Média</option>
            <option value="HIGH">Alta</option>
            <option value="CRITICAL">Crítica</option>
          </select>
          <input value={dataAccess} onChange={(e) => setDataAccess(e.target.value)} placeholder="Acesso a dados / escopo" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white md:col-span-2" />
          <div className="flex items-center justify-between gap-2">
            <label className="text-slate-400">Score %<input type="number" min={0} max={100} value={score} onChange={(e) => setScore(Number(e.target.value))} className="ml-2 w-16 rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
            <label className="flex items-center gap-1.5 text-slate-300"><input type="checkbox" checked={dpa} onChange={(e) => setDpa(e.target.checked)} />DPA</label>
            <button type="submit" className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white">Salvar</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#162440] bg-[#0b1324]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#162440] bg-[#080f1f] text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3">Fornecedor</th>
              <th className="px-3 py-3">Acesso a Dados</th>
              <th className="px-3 py-3 text-center">Criticidade</th>
              <th className="px-3 py-3 text-center">DPA LGPD</th>
              <th className="px-3 py-3 text-right">Score</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#162440]">
            {suppliers.map((s) => (
              <tr key={s.id} className="hover:bg-[#101c33]/70">
                <td className="px-4 py-3">
                  <div className="font-medium text-white">{s.name}</div>
                  <div className="text-[11px] text-slate-400">{s.category} · Próx. revisão: {s.nextReview}</div>
                </td>
                <td className="px-3 py-3 text-slate-300 max-w-xs">{s.dataAccess}</td>
                <td className="px-3 py-3 text-center font-mono text-[10px] text-amber-300">{s.criticality}</td>
                <td className="px-3 py-3 text-center font-mono text-[10px]">{s.lgpdDpaSigned ? <span className="text-emerald-400">ASSINADO</span> : <span className="text-red-400">PENDENTE</span>}</td>
                <td className="px-3 py-3 text-right font-mono font-bold text-white num">{s.questionnaireScore}%</td>
                <td className="px-3 py-3 uppercase font-mono text-[10px] text-cyan-300">{s.status.replace('_', ' ')}</td>
                <td className="px-3 py-3 text-right">
                  <button type="button" onClick={() => deleteDocItem('suppliers', s.id)} className="text-slate-500 hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
