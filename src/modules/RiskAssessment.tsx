import React, { useState } from 'react';
import { Calculator, Download, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateAssetCriticality,
  calculateAvailability,
  calculateDataCenterMetrics,
  calculateDefenseInDepth,
  calculateIdsMetrics,
  calculatePasswordEntropy,
  calculateQuantitativeRisk,
  calculateRiskScore,
  calculateZScore,
  classifyRiskLevel,
  formatCurrency,
} from '../lib/riskMath';
import { exportRiskReportPdf } from '../lib/pdfExport';
import type { Asset, CyberRisk, RiskTreatment } from '../types/domain';

type RiskTab = 'risks' | 'assets' | 'calculators';

export const RiskAssessment: React.FC = () => {
  const {
    organization,
    locale,
    assets,
    risks,
    matrixThresholds,
    updateMatrixThresholds,
    upsertDocItem,
    deleteDocItem,
  } = useApp();

  const [tab, setTab] = useState<RiskTab>('risks');
  const [search, setSearch] = useState('');
  const [showRiskForm, setShowRiskForm] = useState(false);
  const [showAssetForm, setShowAssetForm] = useState(false);

  // Risk Form state
  const [rTitle, setRTitle] = useState('');
  const [rDept, setRDept] = useState('Infraestrutura TI');
  const [rAssetId, setRAssetId] = useState('');
  const [rThreat, setRThreat] = useState('');
  const [rVuln, setRVuln] = useState('');
  const [rIP, setRIP] = useState(4);
  const [rII, setRII] = useState(5);
  const [rRP, setRRP] = useState(2);
  const [rRI, setRRI] = useState(4);
  const [rTreat, setRTreat] = useState<RiskTreatment>('mitigate');
  const [rAV, setRAV] = useState(200000);
  const [rEF, setREF] = useState(0.4);
  const [rARO, setRARO] = useState(0.5);
  const [rCost, setRCost] = useState(30000);
  const [rControls, setRControls] = useState('');

  // Asset Form state
  const [aName, setAName] = useState('');
  const [aCat, setACat] = useState('Servidor');
  const [aDept, setADept] = useState('TI');
  const [aClass, setAClass] = useState<Asset['classification']>('confidential');
  const [aEnv, setAEnv] = useState<Asset['environment']>('cloud');
  const [aI, setAI] = useState(4);
  const [aD, setAD] = useState(4);
  const [aO, setAO] = useState(4);
  const [aL, setAL] = useState(4);
  const [aR, setAR] = useState(3);
  const [aVal, setAVal] = useState(250000);

  // Engineering Calculators state
  const [mtbf, setMtbf] = useState(720);
  const [mttr, setMttr] = useState(4);
  const [pwLen, setPwLen] = useState(12);
  const [pwCharset, setPwCharset] = useState(94);
  const [idsTp, setIdsTp] = useState(180);
  const [idsFp, setIdsFp] = useState(20);
  const [idsTn, setIdsTn] = useState(9700);
  const [idsFn, setIdsFn] = useState(100);
  const [dcTotal, setDcTotal] = useState(150);
  const [dcIt, setDcIt] = useState(100);
  const [dcPf, setDcPf] = useState(0.9);
  const [dcAut, setDcAut] = useState(1);
  const [dcCam, setDcCam] = useState(24);
  const [dcRate, setDcRate] = useState(4);
  const [dcDays, setDcDays] = useState(30);
  const [zObs, setZObs] = useState(450);
  const [zMean, setZMean] = useState(120);
  const [zStd, setZStd] = useState(50);

  const previewInhScore = calculateRiskScore(rIP, rII);
  const previewResScore = calculateRiskScore(rRP, rRI);
  const previewFin = calculateQuantitativeRisk({
    assetValue: rAV,
    exposureFactor: rEF,
    aro: rARO,
    controlCost: rCost,
    residualAle: rAV * rEF * rARO * (previewResScore / Math.max(1, previewInhScore)),
  });

  const handleSaveRisk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rTitle.trim().length < 3) return;
    const newRisk: CyberRisk = {
      id: `rsk-${crypto.randomUUID().slice(0, 8)}`,
      orgId: organization.orgId,
      code: `RSK-${String(risks.length + 1).padStart(3, '0')}`,
      title: rTitle.trim(),
      assetId: rAssetId || assets[0]?.id || '',
      threat: rThreat.trim() || 'Ameaça não especificada',
      vulnerability: rVuln.trim() || 'Vulnerabilidade registrada',
      department: rDept.trim(),
      owner: 'Gestor de Riscos',
      inherentProb: rIP,
      inherentImpact: rII,
      inherentScore: previewInhScore,
      inherentLevel: classifyRiskLevel(previewInhScore, matrixThresholds),
      residualProb: rRP,
      residualImpact: rRI,
      residualScore: previewResScore,
      residualLevel: classifyRiskLevel(previewResScore, matrixThresholds),
      treatment: rTreat,
      status: 'open',
      assetValue: rAV,
      exposureFactor: rEF,
      aro: rARO,
      sle: previewFin.sle,
      ale: previewFin.ale,
      controlCost: rCost,
      controlsApplied: rControls.trim(),
      justification: 'Cálculo determinístico R = P × I e SLE/ALE conforme Cap. 2 e Cap. 12.',
      bookRef: 'Cap. 2 & Cap. 12',
    };
    await upsertDocItem('risks', newRisk);
    setRTitle('');
    setRThreat('');
    setRVuln('');
    setShowRiskForm(false);
  };

  const handleSaveAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (aName.trim().length < 2) return;
    const crit = calculateAssetCriticality({
      businessImpact: aI,
      availability: aD,
      operationalDependence: aO,
      legalRequirement: aL,
      recoveryComplexity: aR,
    });
    const newAsset: Asset = {
      id: `ast-${crypto.randomUUID().slice(0, 8)}`,
      orgId: organization.orgId,
      code: `AST-${String(assets.length + 1).padStart(3, '0')}`,
      name: aName.trim(),
      category: aCat,
      department: aDept,
      owner: 'TI / Operações',
      classification: aClass,
      environment: aEnv,
      confidentiality: aI,
      integrity: aO,
      availability: aD,
      businessImpact: aI,
      operationalDependence: aO,
      legalRequirement: aL,
      recoveryComplexity: aR,
      criticalityScore: crit,
      monetaryValue: aVal,
    };
    await upsertDocItem('assets', newAsset);
    setAName('');
    setShowAssetForm(false);
  };

  const filteredRisks = risks.filter((r) =>
    `${r.code} ${r.title} ${r.department}`.toLowerCase().includes(search.toLowerCase()),
  );

  const avail = calculateAvailability(mtbf, mttr);
  const ent = calculatePasswordEntropy(pwLen, pwCharset);
  const ids = calculateIdsMetrics(idsTp, idsFp, idsTn, idsFn);
  const dc = calculateDataCenterMetrics({
    totalEnergyKw: dcTotal,
    itEnergyKw: dcIt,
    powerFactor: dcPf,
    autonomyHours: dcAut,
    cameras: dcCam,
    bitrateMbps: dcRate,
    retentionDays: dcDays,
  });
  const zRes = calculateZScore(zObs, zMean, zStd);
  const didRes = calculateDefenseInDepth([0.2, 0.4, 0.5, 0.3]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Riscos, Ativos & Engenharia</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Motor determinístico (R = P × I), criticidade ponderada Ca, análise financeira SLE/ALE/ROI e calculadoras do livro.
          </p>
        </div>
        <button
          type="button"
          onClick={() => exportRiskReportPdf(organization.name, risks, assets, locale)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
        >
          <Download className="h-3.5 w-3.5 text-cyan-400" />
          Exportar Relatório PDF
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#162440] pb-2">
        {[
          { id: 'risks' as const, label: `Registro de Riscos (${risks.length})` },
          { id: 'assets' as const, label: `Inventário de Ativos (${assets.length})` },
          { id: 'calculators' as const, label: 'Laboratório de Calculadoras' },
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

      {tab === 'risks' && (
        <div className="space-y-4">
          {/* Threshold Config + Search */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar riscos..."
              className="w-full sm:w-72 rounded-lg border border-[#1f3356] bg-[#0b1324] px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-cyan-400"
            />
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
              <span>Limites Matriz:</span>
              <label className="flex items-center gap-1">
                Mod≥
                <input
                  type="number"
                  min={2}
                  max={10}
                  value={matrixThresholds.moderateMin}
                  onChange={(e) => updateMatrixThresholds({ ...matrixThresholds, moderateMin: Number(e.target.value) })}
                  className="w-12 rounded border border-[#1f3356] bg-[#0b1324] px-1.5 py-0.5 text-slate-200"
                />
              </label>
              <label className="flex items-center gap-1">
                Alto≥
                <input
                  type="number"
                  min={5}
                  max={18}
                  value={matrixThresholds.highMin}
                  onChange={(e) => updateMatrixThresholds({ ...matrixThresholds, highMin: Number(e.target.value) })}
                  className="w-12 rounded border border-[#1f3356] bg-[#0b1324] px-1.5 py-0.5 text-slate-200"
                />
              </label>
              <label className="flex items-center gap-1">
                Crít≥
                <input
                  type="number"
                  min={10}
                  max={25}
                  value={matrixThresholds.criticalMin}
                  onChange={(e) => updateMatrixThresholds({ ...matrixThresholds, criticalMin: Number(e.target.value) })}
                  className="w-12 rounded border border-[#1f3356] bg-[#0b1324] px-1.5 py-0.5 text-slate-200"
                />
              </label>
              <button
                type="button"
                onClick={() => setShowRiskForm((v) => !v)}
                className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 font-sans text-xs font-semibold text-white hover:bg-blue-500"
              >
                <Plus className="h-3.5 w-3.5" />
                Novo Risco
              </button>
            </div>
          </div>

          {showRiskForm && (
            <form onSubmit={handleSaveRisk} className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input required value={rTitle} onChange={(e) => setRTitle(e.target.value)} placeholder="Título do risco" className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-xs text-white" />
                <input value={rDept} onChange={(e) => setRDept(e.target.value)} placeholder="Departamento" className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-xs text-white" />
                <select value={rAssetId} onChange={(e) => setRAssetId(e.target.value)} className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-xs text-white">
                  <option value="">Ativo relacionado</option>
                  {assets.map((a) => <option key={a.id} value={a.id}>{a.code} — {a.name}</option>)}
                </select>
                <input value={rThreat} onChange={(e) => setRThreat(e.target.value)} placeholder="Ameaça" className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-xs text-white" />
                <input value={rVuln} onChange={(e) => setRVuln(e.target.value)} placeholder="Vulnerabilidade" className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-xs text-white" />
                <select value={rTreat} onChange={(e) => setRTreat(e.target.value as RiskTreatment)} className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-xs text-white">
                  <option value="mitigate">Mitigar</option>
                  <option value="transfer">Transferir</option>
                  <option value="avoid">Evitar</option>
                  <option value="accept">Aceitar</option>
                </select>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <label className="text-slate-400">Prob. Inerente (1–5)
                  <input type="number" min={1} max={5} value={rIP} onChange={(e) => setRIP(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1.5 text-white font-mono" />
                </label>
                <label className="text-slate-400">Imp. Inerente (1–5)
                  <input type="number" min={1} max={5} value={rII} onChange={(e) => setRII(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1.5 text-white font-mono" />
                </label>
                <label className="text-slate-400">Prob. Residual (1–5)
                  <input type="number" min={1} max={5} value={rRP} onChange={(e) => setRRP(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1.5 text-white font-mono" />
                </label>
                <label className="text-slate-400">Imp. Residual (1–5)
                  <input type="number" min={1} max={5} value={rRI} onChange={(e) => setRRI(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1.5 text-white font-mono" />
                </label>
                <label className="text-slate-400">Valor do Ativo (AV)
                  <input type="number" min={0} value={rAV} onChange={(e) => setRAV(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1.5 text-white font-mono" />
                </label>
                <label className="text-slate-400">Fator Exp. (EF 0–1)
                  <input type="number" step="0.05" min={0} max={1} value={rEF} onChange={(e) => setREF(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1.5 text-white font-mono" />
                </label>
                <label className="text-slate-400">ARO (eventos/ano)
                  <input type="number" step="0.05" min={0} value={rARO} onChange={(e) => setRARO(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1.5 text-white font-mono" />
                </label>
                <label className="text-slate-400">Custo Controle/ano
                  <input type="number" min={0} value={rCost} onChange={(e) => setRCost(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1.5 text-white font-mono" />
                </label>
              </div>
              <input value={rControls} onChange={(e) => setRControls(e.target.value)} placeholder="Controles aplicados / justificativa de reavaliação residual" className="w-full rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-xs text-white" />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#162440] pt-3 font-mono text-xs">
                <div className="text-cyan-300">
                  Inerente: {previewInhScore} ({classifyRiskLevel(previewInhScore, matrixThresholds)}) · Residual: {previewResScore} ({classifyRiskLevel(previewResScore, matrixThresholds)}) · SLE: {formatCurrency(previewFin.sle, locale)} · ALE: {formatCurrency(previewFin.ale, locale)} · ROI: {previewFin.roiPercent}%
                </div>
                <div className="flex gap-2 font-sans">
                  <button type="button" onClick={() => setShowRiskForm(false)} className="rounded-lg border border-[#1f3356] px-3 py-1.5 text-xs text-slate-300">Cancelar</button>
                  <button type="submit" className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-500">Salvar Risco</button>
                </div>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-[#162440] bg-[#0b1324]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#162440] bg-[#080f1f] text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Código / Risco</th>
                  <th className="px-3 py-3">Depto</th>
                  <th className="px-3 py-3 text-right">Inerente</th>
                  <th className="px-3 py-3 text-right">Residual</th>
                  <th className="px-3 py-3 text-right">SLE</th>
                  <th className="px-3 py-3 text-right">ALE</th>
                  <th className="px-3 py-3">Tratamento</th>
                  <th className="px-3 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#162440]">
                {filteredRisks.map((r) => (
                  <tr key={r.id} className="hover:bg-[#101c33]/70">
                    <td className="px-4 py-3">
                      <div className="font-mono text-[10px] text-cyan-400">{r.code} · {r.bookRef}</div>
                      <div className="font-medium text-white">{r.title}</div>
                      <div className="text-[11px] text-slate-400">{r.controlsApplied}</div>
                    </td>
                    <td className="px-3 py-3 text-slate-300 whitespace-nowrap">{r.department}</td>
                    <td className="px-3 py-3 text-right font-mono font-bold text-red-400 num whitespace-nowrap">{r.inherentScore} ({r.inherentLevel})</td>
                    <td className="px-3 py-3 text-right font-mono font-bold text-emerald-400 num whitespace-nowrap">{r.residualScore} ({r.residualLevel})</td>
                    <td className="px-3 py-3 text-right font-mono text-slate-200 num whitespace-nowrap">{formatCurrency(r.sle, locale)}</td>
                    <td className="px-3 py-3 text-right font-mono text-white font-semibold num whitespace-nowrap">{formatCurrency(r.ale, locale)}</td>
                    <td className="px-3 py-3 uppercase text-[10px] font-mono text-slate-300">{r.treatment}</td>
                    <td className="px-3 py-3 text-right">
                      <button type="button" onClick={() => deleteDocItem('risks', r.id)} className="text-slate-500 hover:text-red-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'assets' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowAssetForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Novo Ativo (Ca Ponderado)
            </button>
          </div>
          {showAssetForm && (
            <form onSubmit={handleSaveAsset} className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-5 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <input required value={aName} onChange={(e) => setAName(e.target.value)} placeholder="Nome do ativo" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
                <input value={aCat} onChange={(e) => setACat(e.target.value)} placeholder="Categoria" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
                <input value={aDept} onChange={(e) => setADept(e.target.value)} placeholder="Departamento" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
                <input type="number" value={aVal} onChange={(e) => setAVal(Number(e.target.value))} placeholder="Valor monetário" className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white font-mono" />
                <select value={aClass} onChange={(e) => setAClass(e.target.value as Asset['classification'])} className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white">
                  <option value="public">Público</option>
                  <option value="internal">Interno</option>
                  <option value="confidential">Confidencial</option>
                  <option value="restricted">Restrito</option>
                </select>
                <select value={aEnv} onChange={(e) => setAEnv(e.target.value as Asset['environment'])} className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white">
                  <option value="on-prem">On-Premises</option>
                  <option value="cloud">Cloud</option>
                  <option value="hybrid">Híbrido</option>
                  <option value="ot-ics">OT / ICS</option>
                  <option value="iot">IoT</option>
                </select>
              </div>
              <div className="grid grid-cols-5 gap-2 text-[11px] text-slate-400">
                <label>I (0.30)<input type="number" min={1} max={5} value={aI} onChange={(e) => setAI(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
                <label>D (0.25)<input type="number" min={1} max={5} value={aD} onChange={(e) => setAD(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
                <label>O (0.20)<input type="number" min={1} max={5} value={aO} onChange={(e) => setAO(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
                <label>L (0.15)<input type="number" min={1} max={5} value={aL} onChange={(e) => setAL(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
                <label>R (0.10)<input type="number" min={1} max={5} value={aR} onChange={(e) => setAR(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="font-mono text-xs text-cyan-300">
                  Criticidade Ca = {calculateAssetCriticality({ businessImpact: aI, availability: aD, operationalDependence: aO, legalRequirement: aL, recoveryComplexity: aR })} / 5.00
                </span>
                <button type="submit" className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white">Salvar Ativo</button>
              </div>
            </form>
          )}
          <div className="overflow-x-auto rounded-xl border border-[#162440] bg-[#0b1324]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#162440] bg-[#080f1f] text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Ativo</th>
                  <th className="px-3 py-3">Categoria / Ambiente</th>
                  <th className="px-3 py-3">Classificação</th>
                  <th className="px-3 py-3 text-center">C · I · D</th>
                  <th className="px-3 py-3 text-right">Ca (0–5)</th>
                  <th className="px-3 py-3 text-right">Valor (AV)</th>
                  <th className="px-3 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#162440]">
                {assets.map((a) => (
                  <tr key={a.id} className="hover:bg-[#101c33]/70">
                    <td className="px-4 py-3">
                      <div className="font-mono text-[10px] text-cyan-400">{a.code}</div>
                      <div className="font-medium text-white">{a.name}</div>
                    </td>
                    <td className="px-3 py-3 text-slate-300">{a.category} · {a.environment}</td>
                    <td className="px-3 py-3 uppercase font-mono text-[10px] text-slate-300">{a.classification}</td>
                    <td className="px-3 py-3 text-center font-mono text-slate-300 num">{a.confidentiality} · {a.integrity} · {a.availability}</td>
                    <td className="px-3 py-3 text-right font-mono font-bold text-cyan-300 num">{a.criticalityScore.toFixed(2)}</td>
                    <td className="px-3 py-3 text-right font-mono text-slate-200 num">{formatCurrency(a.monetaryValue, locale)}</td>
                    <td className="px-3 py-3 text-right">
                      <button type="button" onClick={() => deleteDocItem('assets', a.id)} className="text-slate-500 hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'calculators' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300"><Calculator className="h-4 w-4" />Disponibilidade MTBF/MTTR (Cap. 1)</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="text-slate-400">MTBF (h)<input type="number" value={mtbf} onChange={(e) => setMtbf(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">MTTR (h)<input type="number" value={mttr} onChange={(e) => setMttr(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
            </div>
            <div className="border-t border-[#162440] pt-2 font-mono text-xs space-y-1">
              <div className="text-white num">Disponibilidade: <strong className="text-emerald-400">{avail.percentage}%</strong></div>
              <div className="text-slate-400 num">Parada anual: {avail.annualDowntimeHours} h</div>
              <div className="text-cyan-300 num">Redundância 2N: {avail.parallelTwoUnits}%</div>
              <div className="text-slate-500 num">Defesa em Profundidade (4 cam.): Pf = {didRes}%</div>
            </div>
          </div>

          <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300"><Calculator className="h-4 w-4" />Entropia de Senha (Cap. 3)</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="text-slate-400">Comprimento L<input type="number" value={pwLen} onChange={(e) => setPwLen(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">Alfabeto N<input type="number" value={pwCharset} onChange={(e) => setPwCharset(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
            </div>
            <div className="border-t border-[#162440] pt-2 font-mono text-xs space-y-1">
              <div className="text-white num">H = <strong className="text-cyan-300">{ent.bits} bits</strong></div>
              <div className="text-slate-400">Classificação: {ent.rating}</div>
            </div>
          </div>

          <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300"><Calculator className="h-4 w-4" />Métricas IDS/IPS (Cap. 7)</div>
            <div className="grid grid-cols-4 gap-1.5 text-[11px]">
              <label className="text-slate-400">VP<input type="number" value={idsTp} onChange={(e) => setIdsTp(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-1.5 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">FP<input type="number" value={idsFp} onChange={(e) => setIdsFp(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-1.5 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">VN<input type="number" value={idsTn} onChange={(e) => setIdsTn(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-1.5 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">FN<input type="number" value={idsFn} onChange={(e) => setIdsFn(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-1.5 py-1 text-white font-mono" /></label>
            </div>
            <div className="border-t border-[#162440] pt-2 font-mono text-xs grid grid-cols-2 gap-1">
              <div className="text-emerald-400 num">Precisão: {ids.precision}%</div>
              <div className="text-cyan-300 num">Recall: {ids.recall}%</div>
              <div className="text-amber-300 num">FPR: {ids.fpr}%</div>
              <div className="text-slate-200 num">Acurácia: {ids.accuracy}%</div>
            </div>
          </div>

          <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4 space-y-3 md:col-span-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300"><Calculator className="h-4 w-4" />Engenharia de Data Center: PUE, UPS, BTU/h & CFTV (Cap. 15)</div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 text-[11px]">
              <label className="text-slate-400">Total kW<input type="number" value={dcTotal} onChange={(e) => setDcTotal(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">TI kW<input type="number" value={dcIt} onChange={(e) => setDcIt(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">FP<input type="number" step="0.05" value={dcPf} onChange={(e) => setDcPf(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">Auton. h<input type="number" value={dcAut} onChange={(e) => setDcAut(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">Câmeras<input type="number" value={dcCam} onChange={(e) => setDcCam(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">Mbps<input type="number" value={dcRate} onChange={(e) => setDcRate(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">Dias<input type="number" value={dcDays} onChange={(e) => setDcDays(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
            </div>
            <div className="border-t border-[#162440] pt-2 font-mono text-xs flex flex-wrap gap-5">
              <span className="text-white num">PUE: <strong className="text-cyan-300">{dc.pue}</strong></span>
              <span className="text-white num">UPS: <strong>{dc.upsKva} kVA</strong></span>
              <span className="text-white num">Bateria: <strong>{dc.batteryKwh} kWh</strong></span>
              <span className="text-white num">Térmica: <strong>{dc.thermalBtuH.toLocaleString()} BTU/h</strong></span>
              <span className="text-white num">CFTV: <strong>{dc.cftvStorageTb} TB</strong></span>
            </div>
          </div>

          <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300"><Calculator className="h-4 w-4" />Anomalia SOC Z-Score (Cap. 18)</div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <label className="text-slate-400">X<input type="number" value={zObs} onChange={(e) => setZObs(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">μ<input type="number" value={zMean} onChange={(e) => setZMean(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
              <label className="text-slate-400">σ<input type="number" value={zStd} onChange={(e) => setZStd(Number(e.target.value))} className="mt-1 w-full rounded border border-[#1f3356] bg-[#080f1f] px-2 py-1 text-white font-mono" /></label>
            </div>
            <div className="border-t border-[#162440] pt-2 font-mono text-xs space-y-1">
              <div className="text-white num">Z = <strong className={zRes.isAnomaly ? 'text-red-400' : 'text-emerald-400'}>{zRes.zScore}</strong></div>
              <div className="text-slate-400">{zRes.status}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
