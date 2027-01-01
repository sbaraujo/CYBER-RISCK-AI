import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { BOOK_CHAPTERS, BOOK_GLOSSARY, BOOK_META, ROLE_LEARNING_PATHS } from '../data/bookCatalog';
import { CITIZEN_LESSONS, PART_ILLUSTRATIONS, SYGMA_CONTACTS } from '../data/citizenCourse';
import { useApp } from '../context/AppContext';
import { authFetch } from '../lib/firebase';
import { exportCertificatePdf, exportCourseWorkbookPdf, exportStudentProgressPdf } from '../lib/pdfExport';

type AcademyTab = 'chapters' | 'paths' | 'glossary' | 'certificates';

export const CyberAcademy: React.FC = () => {
  const {
    user,
    locale,
    organization,
    completedChapters,
    quizScores,
    certificates,
    markChapterCompleted,
    issueCertificate,
    notify,
  } = useApp();

  const [tab, setTab] = useState<AcademyTab>('chapters');
  const [selectedPart, setSelectedPart] = useState<number>(0);
  const [activeChapterNum, setActiveChapterNum] = useState<number>(1);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<number, boolean>>({});
  const [glossarySearch, setGlossarySearch] = useState('');
  const [adaptivePlan, setAdaptivePlan] = useState<{
    focusSummary: string;
    recommendations: { chapter: number; title: string; reason: string; action: string }[];
  } | null>(null);
  const [viewMode, setViewMode] = useState<'citizen' | 'technical'>('citizen');
  const [checkedActions, setCheckedActions] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('sygma_citizen_checklist');
      return saved ? (JSON.parse(saved) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [aiLoading, setAiLoading] = useState(false);

  const toggleAction = (key: string) => {
    setCheckedActions((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('sygma_citizen_checklist', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const filteredChapters = useMemo(
    () => (selectedPart === 0 ? BOOK_CHAPTERS : BOOK_CHAPTERS.filter((c) => c.part === selectedPart)),
    [selectedPart],
  );

  const activeChapter = BOOK_CHAPTERS.find((c) => c.number === activeChapterNum) || BOOK_CHAPTERS[0];

  const handleGradeQuiz = async () => {
    const qList = activeChapter.quiz;
    if (!qList.length) return;
    let correct = 0;
    qList.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) correct += 1;
    });
    const pct = Math.round((correct / qList.length) * 100);
    setQuizSubmitted((prev) => ({ ...prev, [activeChapter.number]: true }));
    await markChapterCompleted(activeChapter.number, pct);
    notify(`Capítulo ${activeChapter.number}: nota ${pct}% (${correct}/${qList.length})`);
  };

  const handleRequestAdaptivePlan = async () => {
    if (!user) {
      notify('Faça login com Google para gerar plano adaptativo via IA.');
      return;
    }
    setAiLoading(true);
    try {
      const weak = BOOK_CHAPTERS.filter((c) => (quizScores[c.number] ?? 100) < 80).map((c) => c.title);
      const res = await authFetch('/api/ai/adaptive-plan', {
        method: 'POST',
        body: JSON.stringify({ locale, completedChapters, weakTopics: weak }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI error');
      setAdaptivePlan(data);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Erro ao consultar IA.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleIssueCertificate = async (path: (typeof ROLE_LEARNING_PATHS)[number]) => {
    const done = path.chapters.filter((ch) => completedChapters.includes(ch)).length;
    const scores = path.chapters.map((ch) => quizScores[ch] ?? 0);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    if (done < path.chapters.length || avg < path.minScore) {
      notify(`Requisito pendente: conclua ${path.chapters.length} capítulos com média ≥ ${path.minScore}%.`);
      return;
    }
    const cert = await issueCertificate(path.roleTitle, avg, done);
    exportCertificatePdf(cert, organization.name);
  };

  const filteredGlossary = useMemo(() => {
    const q = glossarySearch.trim().toLowerCase();
    if (!q) return BOOK_GLOSSARY;
    return BOOK_GLOSSARY.filter(
      (g) => g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q),
    );
  }, [glossarySearch]);

  const progressPct = Math.round((completedChapters.length / BOOK_CHAPTERS.length) * 100);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Academia Prática de Segurança Digital</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Curso completo para cidadãos comuns e pequenas empresas (independente do livro físico) · {SYGMA_CONTACTS.company} · 24 módulos completos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="text-right mr-1">
            <div className="font-mono text-sm font-bold text-cyan-400 num">{completedChapters.length}/24 ({progressPct}%)</div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Progresso geral</div>
          </div>
          <button
            type="button"
            onClick={() => {
              exportCourseWorkbookPdf(organization.name);
              notify('Apostila Completa (24 módulos em PDF) gerada.');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            Apostila PDF
          </button>
          <button
            type="button"
            onClick={() => {
              exportStudentProgressPdf(
                organization.name,
                user?.displayName || user?.email || 'Participante (Demo)',
                completedChapters,
                quizScores,
                certificates,
              );
              notify('Relatório de Progresso (PDF) gerado.');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
          >
            <FileText className="h-3.5 w-3.5 text-emerald-400" />
            Progresso PDF
          </button>
          <button
            type="button"
            onClick={handleRequestAdaptivePlan}
            disabled={aiLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {aiLoading ? 'Gerando...' : 'Plano IA'}
          </button>
        </div>
      </div>

      {adaptivePlan && (
        <div className="rounded-xl border border-cyan-500/30 bg-[#0b1830] p-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-cyan-300">Recomendações de Estudo (IA — Orientação Consultiva)</div>
            <button type="button" onClick={() => setAdaptivePlan(null)} className="text-xs text-slate-400 hover:text-white">
              Fechar
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-300">{adaptivePlan.focusSummary}</p>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
            {adaptivePlan.recommendations.map((rec) => (
              <button
                key={`${rec.chapter}-${rec.title}`}
                type="button"
                onClick={() => {
                  setTab('chapters');
                  setActiveChapterNum(rec.chapter);
                }}
                className="text-left rounded-lg border border-[#1f3356] bg-[#0f1a2e] p-3 hover:border-cyan-400/50"
              >
                <div className="font-mono text-[10px] text-cyan-400">Cap. {rec.chapter}</div>
                <div className="text-xs font-semibold text-white mt-0.5">{rec.title}</div>
                <div className="text-[11px] text-slate-400 mt-1">{rec.reason}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#162440] pb-2">
        {[
          { id: 'chapters' as const, label: '24 Capítulos', icon: BookOpen },
          { id: 'paths' as const, label: 'Trilhas por Papel', icon: GraduationCap },
          { id: 'glossary' as const, label: 'Glossário Técnico', icon: FileText },
          { id: 'certificates' as const, label: 'Certificados', icon: Award },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-[#101c33] hover:text-slate-200'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'chapters' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Chapter List */}
          <div className="lg:col-span-4 space-y-2">
            <select
              aria-label="Parte do livro"
              value={selectedPart}
              onChange={(e) => setSelectedPart(Number(e.target.value))}
              className="w-full rounded-lg border border-[#1f3356] bg-[#0b1324] px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-400"
            >
              <option value={0}>Todas as 5 partes (24 capítulos)</option>
              <option value={1}>Parte I — Fundamentos e Princípios (Cap. 1–5)</option>
              <option value={2}>Parte II — Arquitetura e Infraestrutura (Cap. 6–11)</option>
              <option value={3}>Parte III — Métodos de Proteção e Riscos (Cap. 12–16)</option>
              <option value={4}>Parte IV — Operações, SOC e Forense (Cap. 17–21)</option>
              <option value={5}>Parte V — IA, Infra. Crítica e Projetos (Cap. 22–24)</option>
            </select>

            <div className="max-h-[600px] overflow-y-auto space-y-1.5 pr-1">
              {filteredChapters.map((ch) => {
                const lesson = CITIZEN_LESSONS[ch.number];
                const done = completedChapters.includes(ch.number);
                const active = ch.number === activeChapter.number;
                return (
                  <button
                    key={ch.number}
                    type="button"
                    onClick={() => setActiveChapterNum(ch.number)}
                    className={`w-full text-left rounded-lg border p-3 transition ${
                      active
                        ? 'border-cyan-500/50 bg-blue-600/15'
                        : 'border-[#162440] bg-[#0b1324] hover:border-[#243b63]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold text-cyan-400">
                        MÓD. {String(ch.number).padStart(2, '0')} · {viewMode === 'citizen' ? 'PRÁTICO' : ch.level.toUpperCase()}
                      </span>
                      {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-100 leading-snug">
                      {viewMode === 'citizen' && lesson ? lesson.simpleTitle : ch.title}
                    </div>
                    <div className="mt-1 text-[10px] font-mono text-slate-500">
                      {viewMode === 'citizen' && lesson ? `${lesson.readTimeMin} min · leitura simples` : `${ch.pages} · ${ch.durationMin} min`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chapter Detail & Quiz */}
          <div className="lg:col-span-8 rounded-xl border border-[#162440] bg-[#0b1324] overflow-hidden">
            {/* Part Illustration Banner */}
            <div className="relative h-44 sm:h-52 w-full bg-[#081224] overflow-hidden">
              <img
                src={PART_ILLUSTRATIONS[activeChapter.part].src}
                alt={PART_ILLUSTRATIONS[activeChapter.part].caption}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1324] via-[#0b1324]/45 to-transparent" />
              <div className="absolute bottom-3 left-5 right-5 flex flex-wrap items-end justify-between gap-2">
                <div className="text-[11px] font-mono text-cyan-300">
                  {PART_ILLUSTRATIONS[activeChapter.part].caption}
                </div>
                <div className="flex rounded-lg border border-[#1f3356] bg-[#070d19]/90 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setViewMode('citizen')}
                    className={`rounded px-2.5 py-1 font-medium transition ${
                      viewMode === 'citizen' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Guia Prático (Cidadão)
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('technical')}
                    className={`rounded px-2.5 py-1 font-medium transition ${
                      viewMode === 'technical' ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Visão Técnica (Livro)
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {viewMode === 'citizen' && CITIZEN_LESSONS[activeChapter.number] ? (
                (() => {
                  const lesson = CITIZEN_LESSONS[activeChapter.number];
                  return (
                    <>
                      <div>
                        <div className="text-[11px] font-mono text-cyan-400">
                          Módulo {String(activeChapter.number).padStart(2, '0')} de 24 · Linguagem Simples ({lesson.readTimeMin} min)
                        </div>
                        <h2 className="mt-1 font-display text-xl font-bold text-white">
                          {lesson.simpleTitle}
                        </h2>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-200">{lesson.plainSummary}</p>
                      </div>

                      {lesson.detailedSections.length > 0 && (
                        <div className="space-y-3">
                          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Conteúdo Formativo Completo (Base para as Perguntas)
                          </div>
                          {lesson.detailedSections.map((sec) => (
                            <div
                              key={sec.heading}
                              className="rounded-xl border border-[#1a2c4b] bg-[#091224] p-4 space-y-1.5"
                            >
                              <h3 className="text-sm font-semibold text-white">{sec.heading}</h3>
                              <p className="text-xs sm:text-[13px] leading-relaxed text-slate-300">{sec.body}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {lesson.quizStudyPoints.length > 0 && (
                        <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-4 space-y-2">
                          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                            Pontos-Chave para Revisar Antes da Avaliação
                          </div>
                          <ul className="space-y-1.5 text-xs text-amber-100/95">
                            {lesson.quizStudyPoints.map((pt) => (
                              <li key={pt} className="leading-relaxed">• {pt}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-4">
                        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                          Exemplo real do dia a dia
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-200">{lesson.everydayExample}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-4 space-y-2">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                            Principais Lições (Para Lembrar)
                          </h3>
                          <ul className="space-y-1.5 text-xs text-slate-300">
                            {lesson.keyTakeaways.map((kt) => (
                              <li key={kt} className="leading-snug">• {kt}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-4 space-y-2">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                            O Que Fazer Hoje (Checklist)
                          </h3>
                          <div className="space-y-2">
                            {lesson.actionChecklist.map((act, idx) => {
                              const key = `ch${activeChapter.number}-a${idx}`;
                              const checked = Boolean(checkedActions[key]);
                              return (
                                <label
                                  key={key}
                                  className={`flex items-start gap-2 text-xs cursor-pointer rounded px-1.5 py-1 transition ${
                                    checked ? 'text-emerald-300 line-through opacity-80' : 'text-slate-200 hover:bg-[#101c33]'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleAction(key)}
                                    className="mt-0.5 accent-emerald-400"
                                  />
                                  <span>{act}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {lesson.freeTools.length > 0 && (
                        <div className="border-t border-[#162440] pt-4 space-y-2.5">
                          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white">
                            <Wrench className="h-3.5 w-3.5 text-cyan-400" />
                            Ferramentas 100% Gratuitas & Sites Oficiais
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                            {lesson.freeTools.map((tool) => (
                              <a
                                key={tool.url}
                                href={tool.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group rounded-lg border border-emerald-500/30 bg-emerald-950/15 p-3 transition hover:border-emerald-400"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-white group-hover:text-emerald-200">
                                    {tool.name}
                                  </span>
                                  <ExternalLink className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                </div>
                                <div className="mt-1 text-[11px] text-slate-300">{tool.note}</div>
                                <div className="mt-1.5 font-mono text-[10px] text-emerald-400">
                                  GRATUITA · Abrir site ↗
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()
              ) : (
                <>
                  <div>
                    <div className="text-[11px] font-mono text-cyan-400">{activeChapter.partTitle} · {activeChapter.pages} · {BOOK_META.title}</div>
                    <h2 className="mt-1 font-display text-xl font-bold text-white">
                      Capítulo {activeChapter.number} — {activeChapter.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{activeChapter.summary}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-[#162440] pt-4">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Seções do Capítulo</h3>
                      <ul className="space-y-1 text-xs text-slate-300">
                        {activeChapter.sections.map((s) => (
                          <li key={s} className="leading-snug">• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Normas & Leis</h3>
                        <div className="text-xs text-cyan-300 font-mono">{activeChapter.standards.join(' · ')}</div>
                      </div>
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Estudo de Caso</h3>
                        <p className="text-xs text-slate-300">{activeChapter.caseStudy}</p>
                      </div>
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Exercício Prático</h3>
                        <p className="text-xs text-slate-300">{activeChapter.practicalExercise}</p>
                      </div>
                    </div>
                  </div>

                  {activeChapter.keyFormulas.length > 0 && (
                    <div className="border-t border-[#162440] pt-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Fórmulas e Exemplos</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {activeChapter.keyFormulas.map((f) => (
                          <div key={f.label} className="rounded-lg border border-[#1a2c4b] bg-[#080f1f] p-3">
                            <div className="text-[11px] text-slate-400">{f.label}</div>
                            <div className="mt-1 font-mono text-xs font-bold text-cyan-300">{f.expr}</div>
                            <div className="mt-1 text-[11px] text-slate-400">{f.example}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

            {/* Graded Quiz */}
            {activeChapter.quiz.length > 0 && (
              <div className="border-t border-[#162440] pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Avaliação de Verificação</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Todas as questões abaixo são baseadas diretamente no texto completo deste capítulo.
                    </p>
                  </div>
                  {typeof quizScores[activeChapter.number] === 'number' && (
                    <span className="font-mono text-xs font-bold text-emerald-400 num">
                      Melhor nota: {quizScores[activeChapter.number]}%
                    </span>
                  )}
                </div>

                {activeChapter.quiz.map((q, idx) => {
                  const chosen = selectedAnswers[q.id];
                  const submitted = quizSubmitted[activeChapter.number];
                  return (
                    <div key={q.id} className="rounded-lg border border-[#1a2c4b] bg-[#0d182d] p-4 space-y-2.5">
                      <div className="text-xs font-semibold text-slate-100">
                        {idx + 1}. {q.question}
                      </div>
                      <div className="space-y-1.5">
                        {q.options.map((opt, oi) => {
                          const isSelected = chosen === oi;
                          const isCorrect = oi === q.correctIndex;
                          let cls = 'border-[#1f3356] bg-[#091224] text-slate-300 hover:border-cyan-500/40';
                          if (submitted && isCorrect) cls = 'border-emerald-500 bg-emerald-950/50 text-emerald-200';
                          else if (submitted && isSelected && !isCorrect) cls = 'border-red-500 bg-red-950/50 text-red-200';
                          else if (isSelected) cls = 'border-cyan-400 bg-blue-600/20 text-white';
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                              className={`w-full text-left rounded-lg border px-3 py-2 text-xs transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {submitted && (
                        <div className="rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-[11px] text-slate-300">
                          <span className="font-semibold text-cyan-400">{q.reference}: </span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleGradeQuiz}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    Corrigir e Registrar Nota
                  </button>
                  <button
                    type="button"
                    onClick={() => markChapterCompleted(activeChapter.number)}
                    className="rounded-lg border border-[#1f3356] px-4 py-2 text-xs text-slate-300 hover:bg-[#13223d]"
                  >
                    Marcar Capítulo como Lido
                  </button>
                </div>
              </div>
            )}

            {/* Prev / Next Chapter Navigation */}
            <div className="border-t border-[#162440] pt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={activeChapter.number <= 1}
                onClick={() => setActiveChapterNum((n) => Math.max(1, n - 1))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#080f1f] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Módulo Anterior
              </button>
              <span className="font-mono text-[11px] text-slate-400">
                {String(activeChapter.number).padStart(2, '0')} / 24
              </span>
              <button
                type="button"
                disabled={activeChapter.number >= BOOK_CHAPTERS.length}
                onClick={() => setActiveChapterNum((n) => Math.min(BOOK_CHAPTERS.length, n + 1))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Próximo Módulo
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'paths' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ROLE_LEARNING_PATHS.map((p) => {
            const done = p.chapters.filter((ch) => completedChapters.includes(ch)).length;
            const pct = Math.round((done / p.chapters.length) * 100);
            const avg = Math.round(p.chapters.map((ch) => quizScores[ch] ?? 0).reduce((a, b) => a + b, 0) / p.chapters.length);
            const eligible = done === p.chapters.length && avg >= p.minScore;
            return (
              <div key={p.id} className="rounded-xl border border-[#162440] bg-[#0b1324] p-5 flex flex-col justify-between">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-400">
                    {p.chapters.length} capítulos · Nota mínima {p.minScore}%
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-white">{p.roleTitle}</h3>
                  <p className="mt-1.5 text-xs text-slate-400">{p.description}</p>
                  <div className="mt-3 text-[11px] font-mono text-slate-400">
                    Capítulos: {p.chapters.join(', ')}
                  </div>
                </div>
                <div className="mt-4 border-t border-[#162440] pt-3 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Progresso: {done}/{p.chapters.length} ({pct}%)</span>
                    <span className="text-cyan-300 num">Média atual: {avg}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#162440] overflow-hidden">
                    <div className="h-full bg-cyan-400" style={{ width: `${pct}%` }} />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleIssueCertificate(p)}
                    className={`w-full rounded-lg py-2 text-xs font-semibold transition ${
                      eligible
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                        : 'border border-[#1f3356] bg-[#0c162b] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {eligible ? 'Emitir Certificado Verificado (PDF)' : 'Requisitos pendentes para certificado'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'glossary' && (
        <div className="space-y-4">
          <input
            type="text"
            value={glossarySearch}
            onChange={(e) => setGlossarySearch(e.target.value)}
            placeholder="Buscar termo técnico (ex: ALE, LGPD, Z-Score, ML-KEM)..."
            className="w-full max-w-md rounded-lg border border-[#1f3356] bg-[#0b1324] px-3.5 py-2 text-xs text-slate-100 outline-none focus:border-cyan-400"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredGlossary.map((g) => (
              <div key={g.term} className="rounded-xl border border-[#162440] bg-[#0b1324] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-cyan-300">{g.term}</div>
                  <span className="font-mono text-[10px] text-slate-500">Cap. {g.chapter}</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{g.definition}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'certificates' && (
        <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-6">
          <h3 className="font-display text-base font-bold text-white mb-2">Certificados Emitidos</h3>
          <p className="text-xs text-slate-400 mb-4">
            Certificados só são liberados após conclusão real dos capítulos e aprovação nos quizzes (nunca emitidos automaticamente).
          </p>
          {certificates.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#1f3356] p-8 text-center text-xs text-slate-400">
              Nenhum certificado emitido ainda. Conclua uma trilha em “Trilhas por Papel” para liberar seu certificado em PDF.
            </div>
          ) : (
            <div className="space-y-3">
              {certificates.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#1a2c4b] bg-[#0d182d] p-4">
                  <div>
                    <div className="text-sm font-semibold text-white">{c.trackTitle}</div>
                    <div className="mt-0.5 text-xs font-mono text-slate-400">
                      {c.userName} · Nota {c.score}% · Código: {c.verificationCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => exportCertificatePdf(c, organization.name)}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
                  >
                    Baixar PDF
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
