import React, { useState } from 'react';
import { AlertTriangle, Check, GitMerge, Layers, RefreshCw, Server, Shield, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CommercialPlan, ModuleId, Role } from '../types/domain';

const ALL_ROLES: { role: Role; scope: string }[] = [
  { role: 'super_admin', scope: 'Multi-tenant, licenças, segurança global' },
  { role: 'org_admin', scope: 'Gestão completa da organização e membros' },
  { role: 'instructor', scope: 'Academia, quizzes, exercícios e turmas' },
  { role: 'risk_manager', scope: 'Ativos, matriz 5×5, ALE/SLE e KRIs' },
  { role: 'auditor', scope: 'Auditorias, evidências e achados' },
  { role: 'compliance_officer', scope: 'LGPD/RGPD, RIPD e conformidade' },
  { role: 'incident_responder', scope: 'Simulador, CSIRT e eventos SOC' },
  { role: 'continuity_manager', scope: 'BIA, DRP/BCP e backups 3-2-1-1-0' },
  { role: 'executive', scope: 'Painel executivo e aprovações finais' },
  { role: 'analyst', scope: 'Operação e triagem de vulnerabilidades' },
  { role: 'student', scope: 'Acesso à academia e simulações' },
  { role: 'readonly', scope: 'Consulta apenas leitura' },
];

const PLANS: { id: CommercialPlan; name: string; audience: string; limits: string }[] = [
  { id: 'academy', name: 'Academy', audience: 'Escolas e times em capacitação', limits: 'Academia + Simulador · até 50 alunos' },
  { id: 'professional', name: 'Professional', audience: 'PMEs em estruturação GRC', limits: 'Riscos + Auditoria + Continuidade · 25 usuários' },
  { id: 'enterprise', name: 'Enterprise', audience: 'Hospitais, bancos e infra. crítica', limits: '12 módulos + Digital Twin + 8 Agentes IA' },
  { id: 'consultant', name: 'Consultant', audience: 'Consultorias multi-cliente', limits: 'Múltiplas organizações isoladas' },
  { id: 'private', name: 'Private / On-Prem', audience: 'Governo e ambientes isolados', limits: 'Docker / Modo B ou C híbrido' },
];

export const PlatformAdmin: React.FC = () => {
  const {
    organization,
    updateOrgSettings,
    authState,
    effectiveRole,
    previewRole,
    userRole,
    setUserRolePreview,
    auditLogs,
    syncQueue,
    flushSyncQueue,
    resolveSyncConflict,
    simulateOfflineConflict,
    seedDemoIntoOrg,
  } = useApp();
  const [orgName, setOrgName] = useState(organization.name);

  const toggleModule = (mod: ModuleId) => {
    if (mod === 'admin' || mod === 'executive') return;
    const exists = organization.enabledModules.includes(mod);
    const next = exists
      ? organization.enabledModules.filter((m) => m !== mod)
      : [...organization.enabledModules, mod];
    updateOrgSettings({ enabledModules: next });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Administração da Plataforma</h1>
        <p className="mt-0.5 text-xs text-slate-400">
          Multi-tenant, 12 papéis RBAC, módulos ativos, planos comerciais, fila offline e modos de implantação híbrida.
        </p>
      </div>

      {/* Org & Module Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Shield className="h-4 w-4 text-cyan-400" />
            Organização & Governança LGPD/RGPD
          </div>
          <div className="flex gap-2">
            <input
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="flex-1 rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => updateOrgSettings({ name: orgName.trim() || organization.name })}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Salvar Nome
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={seedDemoIntoOrg}
              className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300"
            >
              Carregar Caso Demo do Livro
            </button>
            <button
              type="button"
              onClick={flushSyncQueue}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] px-3 py-1.5 text-xs text-slate-300"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Sincronizar Fila ({syncQueue.length})
            </button>
            <a
              href="/api/v1/openapi.json"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-[#1f3356] px-3 py-1.5 text-xs text-slate-300 hover:text-cyan-300"
            >
              OpenAPI v1 Spec
            </a>
          </div>
        </div>

        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Server className="h-4 w-4 text-cyan-400" />
            Modos de Implantação Híbrida (Arquitetura)
          </div>
          <div className="space-y-2 text-xs text-slate-300">
            <div className="rounded border border-[#1a2c4b] bg-[#080f1f] p-2.5">
              <strong className="text-cyan-300">Modo A — Cloud Total:</strong> Plataforma SaaS gerenciada (padrão atual com Firebase Firestore + Gemini server-side).
            </div>
            <div className="rounded border border-[#1a2c4b] bg-[#080f1f] p-2.5">
              <strong className="text-cyan-300">Modo B — On-Premises / Local:</strong> Container via <span className="font-mono">Dockerfile</span> e <span className="font-mono">docker-compose.yml</span>. Checklist de independência em <span className="font-mono">docs/HYBRID_DEPLOYMENT.md</span>.
            </div>
            <div className="rounded border border-[#1a2c4b] bg-[#080f1f] p-2.5">
              <strong className="text-cyan-300">Modo C — Híbrido (Offline-First):</strong> Fila IndexedDB com detecção de conflitos via <span className="font-mono">baseUpdatedAt</span> e aprovação humana (sem last-write-wins silencioso).
            </div>
          </div>
        </div>
      </div>

      {/* Offline Sync Queue & Conflict Approval Panel */}
      <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <GitMerge className="h-4 w-4 text-cyan-400" />
              Fila de Sincronização Offline & Resolução de Conflitos
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Alterações concorrentes em auditorias, evidências ou riscos nunca são sobrescritas automaticamente — exigem aprovação humana auditada.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={simulateOfflineConflict}
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
            >
              Simular Conflito (Teste)
            </button>
            <button
              type="button"
              onClick={flushSyncQueue}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] px-3 py-1.5 text-xs text-slate-300 hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Processar Fila ({syncQueue.length})
            </button>
          </div>
        </div>

        {syncQueue.length === 0 ? (
          <div className="rounded-lg border border-[#1a2c4b] bg-[#080f1f] px-4 py-4 text-xs text-slate-400">
            Nenhum item pendente ou conflitante na fila local.
          </div>
        ) : (
          <div className="space-y-3">
            {syncQueue.map((item) => {
              const isConflict = item.status === 'conflict';
              return (
                <div
                  key={item.id}
                  className={`rounded-lg border p-4 text-xs space-y-3 ${
                    isConflict
                      ? 'border-red-500/40 bg-red-950/15'
                      : 'border-[#1a2c4b] bg-[#080f1f]'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase">
                        {isConflict && <AlertTriangle className="h-3.5 w-3.5 text-red-400" />}
                        <span className={isConflict ? 'text-red-300 font-bold' : 'text-cyan-400'}>
                          {item.status}
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className="text-slate-400">{item.collection}/{item.docId}</span>
                      </div>
                      <div className="mt-1 font-semibold text-white">
                        {item.localLabel || item.docId}
                      </div>
                      {item.conflictReason && (
                        <p className="mt-1 text-[11px] text-red-200/90">{item.conflictReason}</p>
                      )}
                    </div>
                  </div>

                  {isConflict && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                      <div className="rounded border border-cyan-500/30 bg-[#0b1324] p-3 space-y-1">
                        <div className="font-mono text-[10px] font-semibold uppercase text-cyan-400">
                          Versão Local (Offline)
                        </div>
                        <div className="text-slate-300">
                          Status: <span className="font-mono text-white">{String(item.payload.status ?? '—')}</span>
                          {item.payload.residualScore !== undefined && (
                            <> · Residual: <span className="font-mono text-white">{String(item.payload.residualScore)} ({String(item.payload.residualLevel ?? '')})</span></>
                          )}
                        </div>
                        {typeof item.payload.justification === 'string' && (
                          <div className="text-slate-400">{item.payload.justification}</div>
                        )}
                      </div>

                      <div className="rounded border border-amber-500/30 bg-[#0b1324] p-3 space-y-1">
                        <div className="font-mono text-[10px] font-semibold uppercase text-amber-300">
                          Versão no Servidor {item.serverUpdatedAt ? `(${new Date(item.serverUpdatedAt).toLocaleString()})` : ''}
                        </div>
                        <div className="text-slate-300">
                          Status: <span className="font-mono text-white">{String(item.serverPayload?.status ?? '—')}</span>
                          {item.serverPayload?.residualScore !== undefined && (
                            <> · Residual: <span className="font-mono text-white">{String(item.serverPayload.residualScore)} ({String(item.serverPayload.residualLevel ?? '')})</span></>
                          )}
                        </div>
                        {typeof item.serverPayload?.justification === 'string' && (
                          <div className="text-slate-400">{item.serverPayload.justification}</div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#162440] pt-3">
                    <button
                      type="button"
                      onClick={() => resolveSyncConflict(item.id, 'keep_local')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Aprovar Versão Local
                    </button>
                    {isConflict && (
                      <button
                        type="button"
                        onClick={() => resolveSyncConflict(item.id, 'keep_server')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
                      >
                        Aceitar Versão do Servidor
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => resolveSyncConflict(item.id, 'dismiss')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#243b63] px-3 py-1.5 text-xs text-slate-400 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Descartar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Module Activation */}
      <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-white mb-3">
          <Layers className="h-4 w-4 text-cyan-400" />
          Ativação Modular
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
          {(['executive', 'copi', 'academy', 'cases', 'manual', 'risks', 'audit', 'simulator', 'continuity', 'twin', 'vulnerabilities', 'intel', 'suppliers', 'soc', 'assistant', 'admin'] as ModuleId[]).map((m) => {
            const on = organization.enabledModules.includes(m);
            return (
              <button
                key={m}
                type="button"
                onClick={() => toggleModule(m)}
                className={`rounded-lg border px-3 py-2 text-left font-mono text-[11px] transition ${
                  on ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200' : 'border-[#1f3356] bg-[#080f1f] text-slate-500'
                }`}
              >
                {on ? 'ATIVO' : 'OFF'} · {m}
              </button>
            );
          })}
        </div>
      </div>

      {/* Plans + 12 RBAC Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-2.5">
          <h3 className="font-display text-sm font-semibold text-white">Planos Comerciais (Referência)</h3>
          {PLANS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => updateOrgSettings({ plan: p.id })}
              className={`w-full text-left rounded-lg border p-3 text-xs transition ${
                organization.plan === p.id ? 'border-cyan-400 bg-blue-600/15' : 'border-[#1a2c4b] bg-[#080f1f]'
              }`}
            >
              <div className="flex justify-between">
                <span className="font-semibold text-white">{p.name}</span>
                {organization.plan === p.id && <span className="font-mono text-[10px] text-cyan-400">SELECIONADO</span>}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">{p.audience} · {p.limits}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7 rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-white">Matriz RBAC (12 Papéis)</h3>
              <p className="text-[10px] text-slate-400">
                A pré-visualização altera apenas a interface local e nunca eleva permissões no servidor ou Firestore.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
              <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                Estado: {authState}
              </span>
              <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-cyan-300">
                Efetivo: {effectiveRole ?? 'nenhum'}
              </span>
              {previewRole && (
                <button
                  type="button"
                  onClick={() => setUserRolePreview(null)}
                  className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-amber-200 hover:bg-amber-500/20"
                >
                  Prévia UI: {previewRole} ×
                </button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {ALL_ROLES.map((r) => (
              <button
                key={r.role}
                type="button"
                onClick={() => setUserRolePreview(r.role)}
                className={`text-left rounded-lg border px-3 py-2 transition ${
                  userRole === r.role ? 'border-cyan-500/50 bg-blue-600/15' : 'border-[#1a2c4b] bg-[#080f1f]'
                }`}
              >
                <div className="font-mono text-[11px] font-semibold text-white">{r.role}</div>
                <div className="text-[10px] text-slate-400">{r.scope}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-5">
        <h3 className="font-display text-sm font-semibold text-white mb-3">Trilha de Auditoria (Append-Only)</h3>
        <div className="max-h-56 overflow-y-auto divide-y divide-[#162440] font-mono text-[11px]">
          {auditLogs.map((l) => (
            <div key={l.id} className="py-2 flex flex-wrap justify-between gap-2 text-slate-300">
              <span><strong className="text-cyan-400">{l.action}</strong> → {l.target}</span>
              <span className="text-slate-500">{l.actor} · {new Date(l.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
