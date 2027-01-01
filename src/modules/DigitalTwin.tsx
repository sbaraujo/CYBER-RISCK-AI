import React, { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';

type ScenarioMode = 'baseline' | 'improved_controls' | 'idmz_isolation';

export const DigitalTwin: React.FC = () => {
  const { twinNodes, twinEdges } = useApp();
  const [failedNodeId, setFailedNodeId] = useState<string | null>(null);
  const [scenario, setScenario] = useState<ScenarioMode>('baseline');

  // BFS failure propagation simulation respecting control scenario
  const affectedIds = useMemo(() => {
    const set = new Set<string>();
    if (!failedNodeId) return set;
    const queue = [failedNodeId];
    set.add(failedNodeId);

    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const edge of twinEdges) {
        if (edge.source === current && !set.has(edge.target)) {
          // Under IDMZ isolation, stop propagation into OT/BMS from corporate boundary
          if (scenario === 'idmz_isolation' && current === 'n-ngfw' && edge.target === 'n-bms') continue;
          // Under improved controls, weak/medium links do not cascade automatically
          if (scenario === 'improved_controls' && edge.strength !== 'strong') continue;
          set.add(edge.target);
          queue.push(edge.target);
        }
      }
    }
    return set;
  }, [failedNodeId, scenario, twinEdges]);

  const flowNodes: Node[] = useMemo(
    () =>
      twinNodes.map((n) => {
        const isRoot = n.id === failedNodeId;
        const isAffected = affectedIds.has(n.id);
        const bg = isRoot ? '#3b0a0a' : isAffected ? '#362107' : '#0b1529';
        const border = isRoot ? '#ef4444' : isAffected ? '#f59e0b' : '#1f3356';
        return {
          id: n.id,
          position: { x: n.x, y: n.y },
          data: {
            label: (
              <div className="text-left min-w-[140px]">
                <div className="font-mono text-[9px] uppercase text-cyan-400">{n.nodeType.replace('_', '/')}</div>
                <div className="text-[11px] font-semibold text-white">{n.label}</div>
                <div className="mt-0.5 font-mono text-[9px] text-slate-400">
                  Crit {n.criticality}/5 · Exp {n.exposure}/5
                </div>
              </div>
            ),
          },
          style: {
            backgroundColor: bg,
            border: `1.5px solid ${border}`,
            borderRadius: 10,
            padding: 8,
            color: '#fff',
          },
        };
      }),
    [affectedIds, failedNodeId, twinNodes],
  );

  const flowEdges: Edge[] = useMemo(
    () =>
      twinEdges.map((e) => {
        const blocked =
          (scenario === 'idmz_isolation' && e.source === 'n-ngfw' && e.target === 'n-bms') ||
          (scenario === 'improved_controls' && e.strength !== 'strong');
        const cascaded = failedNodeId && affectedIds.has(e.source) && affectedIds.has(e.target) && !blocked;
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          label: blocked ? 'bloqueado' : e.relation,
          animated: Boolean(cascaded),
          style: {
            stroke: blocked ? '#10b981' : cascaded ? '#ef4444' : '#3b82f6',
            strokeWidth: cascaded ? 2.4 : 1.5,
            strokeDasharray: blocked ? '5 4' : undefined,
          },
          labelStyle: { fill: '#94a3b8', fontSize: 9, fontFamily: 'JetBrains Mono, monospace' },
        };
      }),
    [affectedIds, failedNodeId, scenario, twinEdges],
  );

  const affectedRatio = twinNodes.length ? Math.round((affectedIds.size / twinNodes.length) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Gêmeo Digital de Risco Cibernético</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Clique em qualquer nó para simular falha/comprometimento hipotético e observar propagação nas dependências.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Cenário"
            value={scenario}
            onChange={(e) => setScenario(e.target.value as ScenarioMode)}
            className="rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-1.5 text-xs text-slate-200"
          >
            <option value="baseline">Cenário 1: Baseline (Atual)</option>
            <option value="improved_controls">Cenário 2: Controles Fortalecidos</option>
            <option value="idmz_isolation">Cenário 3: Isolamento IDMZ (IT/OT)</option>
          </select>
          <button
            type="button"
            onClick={() => setFailedNodeId(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] px-3 py-1.5 text-xs text-slate-300 hover:bg-[#13223d]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpar
          </button>
        </div>
      </div>

      {/* Explicit assumptions & simulation readout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg border border-[#162440] bg-[#0b1324] px-4 py-3">
          <div className="text-[10px] font-mono uppercase text-slate-400">Nó de Origem (Simulado)</div>
          <div className="mt-1 font-semibold text-white">
            {failedNodeId ? twinNodes.find((n) => n.id === failedNodeId)?.label : 'Nenhum selecionado'}
          </div>
        </div>
        <div className="rounded-lg border border-[#162440] bg-[#0b1324] px-4 py-3">
          <div className="text-[10px] font-mono uppercase text-slate-400">Impacto em Cascata</div>
          <div className="mt-1 font-mono font-bold num text-amber-300">
            {affectedIds.size} / {twinNodes.length} nós ({affectedRatio}%)
          </div>
        </div>
        <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 px-4 py-3 flex items-start gap-2 text-[11px] text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
          <span>Modelo hipotético baseado em topologia declarada (não reflete telemetria live de rede).</span>
        </div>
      </div>

      <div className="h-[520px] rounded-xl border border-[#162440] bg-[#080f1f] overflow-hidden">
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          fitView
          onNodeClick={(_e, node) => setFailedNodeId(node.id)}
        >
          <Background color="#162440" gap={28} />
          <Controls />
          <MiniMap nodeColor="#22d3ee" maskColor="rgba(7, 13, 25, 0.78)" />
        </ReactFlow>
      </div>
    </div>
  );
};
