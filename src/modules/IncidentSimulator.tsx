import React, { useState } from 'react';
import { CheckCircle2, Clock, Flame, Play, RotateCcw } from 'lucide-react';
import { SIMULATION_SCENARIOS } from '../data/simulations';
import { useApp } from '../context/AppContext';
import type { SimulationScenario } from '../types/domain';

export const IncidentSimulator: React.FC = () => {
  const { simulationResults, recordSimulationResult } = useApp();
  const [active, setActive] = useState<SimulationScenario | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [timeMin, setTimeMin] = useState(0);
  const [timeline, setTimeline] = useState<{ phase: string; choice: string; impact: string; isBest: boolean; points: number }[]>([]);
  const [finished, setFinished] = useState(false);

  const startScenario = (sc: SimulationScenario) => {
    setActive(sc);
    setStepIdx(0);
    setScore(0);
    setTimeMin(0);
    setTimeline([]);
    setFinished(false);
  };

  const handleChoose = async (opt: SimulationScenario['steps'][number]['options'][number]) => {
    if (!active) return;
    const step = active.steps[stepIdx];
    const nextScore = score + opt.points;
    const nextTime = timeMin + opt.timePenaltyMin;
    const nextTimeline = [...timeline, { phase: step.phase, choice: opt.label, impact: opt.impact, isBest: opt.isBest, points: opt.points }];
    setScore(nextScore);
    setTimeMin(nextTime);
    setTimeline(nextTimeline);

    if (stepIdx + 1 < active.steps.length) {
      setStepIdx(stepIdx + 1);
    } else {
      const maxPts = active.steps.reduce((acc, s) => acc + Math.max(...s.options.map((o) => o.points)), 0);
      const pct = maxPts > 0 ? Math.round((nextScore / maxPts) * 100) : 0;
      setFinished(true);
      await recordSimulationResult(active.id, active.title, pct);
    }
  };

  if (active) {
    const step = active.steps[stepIdx];
    const maxPts = active.steps.reduce((acc, s) => acc + Math.max(...s.options.map((o) => o.points)), 0);
    const pct = maxPts > 0 ? Math.round((score / maxPts) * 100) : 0;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-400">
              {active.sector} · {active.bookRef}
            </div>
            <h1 className="font-display text-xl font-bold text-white">{active.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-slate-300 num">
              <Clock className="inline h-3.5 w-3.5 mr-1 text-amber-400" />
              {timeMin} min
            </span>
            <button
              type="button"
              onClick={() => setActive(null)}
              className="rounded-lg border border-[#1f3356] px-3 py-1.5 text-xs text-slate-300 hover:bg-[#13223d]"
            >
              Voltar aos Cenários
            </button>
          </div>
        </div>

        {!finished ? (
          <div className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#162440] pb-3">
              <div className="font-mono text-xs font-semibold text-cyan-300">
                Etapa {stepIdx + 1}/{active.steps.length} — {step.phase}
              </div>
              <div className="font-mono text-xs text-slate-400">{step.timestamp}</div>
            </div>
            <p className="text-sm leading-relaxed text-slate-100">{step.inject}</p>
            <div className="space-y-2.5">
              {step.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className="w-full text-left rounded-lg border border-[#1f3356] bg-[#0d182d] px-4 py-3 text-xs text-slate-200 transition hover:border-cyan-400 hover:bg-blue-600/15"
                >
                  <span className="font-mono font-bold text-cyan-400 mr-2">[{opt.id.toUpperCase()}]</span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-500/30 bg-[#0b1324] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-mono text-emerald-400">EXERCÍCIO TABLETOP CONCLUÍDO</div>
                <h2 className="mt-1 font-display text-2xl font-bold text-white num">
                  Pontuação Final: {pct}% ({score}/{maxPts} pts)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => startScenario(active)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Refazer
              </button>
            </div>
            <div className="divide-y divide-[#162440]">
              {timeline.map((item, i) => (
                <div key={i} className="py-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{i + 1}. {item.phase}</span>
                    <span className={`font-mono font-bold num ${item.isBest ? 'text-emerald-400' : 'text-amber-300'}`}>
                      +{item.points} pts
                    </span>
                  </div>
                  <div className="mt-1 text-slate-300">Decisão: {item.choice}</div>
                  <div className="mt-1 text-slate-400">Consequência: {item.impact}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Simulador de Resposta a Incidentes</h1>
        <p className="mt-0.5 text-xs text-slate-400">
          10 cenários tabletop interativos baseados no ciclo NIST SP 800-61 Rev. 3 e estudos de caso do livro (Cap. 14, 19, 23 e 24).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SIMULATION_SCENARIOS.map((sc) => {
          const prev = simulationResults.find((r) => r.scenarioId === sc.id);
          return (
            <div key={sc.id} className="rounded-xl border border-[#162440] bg-[#0b1324] p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                  <span className="text-cyan-400 uppercase">{sc.sector} · {sc.difficulty}</span>
                  {prev && <span className="inline-flex items-center gap-1 text-emerald-400 num"><CheckCircle2 className="h-3 w-3" />{prev.score}%</span>}
                </div>
                <h3 className="mt-2 font-display text-sm font-bold text-white">{sc.title}</h3>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{sc.summary}</p>
                <div className="mt-3 text-[11px] font-mono text-slate-500">{sc.bookRef} · {sc.steps.length} etapa(s)</div>
              </div>
              <button
                type="button"
                onClick={() => startScenario(sc)}
                className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600/20 border border-blue-500/40 py-2 text-xs font-semibold text-cyan-200 hover:bg-blue-600/35"
              >
                <Play className="h-3.5 w-3.5" />
                Iniciar Simulação
              </button>
            </div>
          );
        })}
      </div>

      {simulationResults.length > 0 && (
        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-white mb-2">
            <Flame className="h-4 w-4 text-amber-400" />
            Histórico de Simulações Realizadas
          </div>
          <div className="divide-y divide-[#162440] text-xs">
            {simulationResults.slice(0, 6).map((r) => (
              <div key={r.id} className="flex items-center justify-between py-2">
                <span className="text-slate-200">{r.title}</span>
                <span className="font-mono text-cyan-300 num">{r.score}% · {new Date(r.completedAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
