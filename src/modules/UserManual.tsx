import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Compass,
  Download,
  ExternalLink,
  FileDown,
  Globe2,
  GraduationCap,
  HelpCircle,
  Mail,
  MessageCircle,
  Printer,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { MODULE_GUIDE_ITEMS } from '../components/GettingStartedGuide';
import { useApp } from '../context/AppContext';
import {
  EMERGENCY_GUIDES,
  FREE_TOOLS_DIRECTORY,
  PART_ILLUSTRATIONS,
  SYGMA_CONTACTS,
  type FreeToolLink,
} from '../data/citizenCourse';
import { calculateCopiIndex } from '../lib/riskMath';
import {
  exportAuditMaturityPdf,
  exportContinuityPlanPdf,
  exportCopiReportPdf,
  exportCourseWorkbookPdf,
  exportEmergencyCheatSheetPdf,
  exportRiskReportPdf,
  exportStudentProgressPdf,
  exportSupplierReportPdf,
  exportUserManualPdf,
} from '../lib/pdfExport';

type ManualTab = 'guide' | 'reports' | 'emergency' | 'tools';

const TOOL_CATEGORIES: ('Todas' | FreeToolLink['category'])[] = [
  'Todas',
  'Senhas & 2FA',
  'Links & Arquivos',
  'Vazamentos & Privacidade',
  'Backup & Proteção',
  'Wi-Fi & Navegação',
  'Oficiais & Guias Gratuitos',
];

export const UserManual: React.FC = () => {
  const {
    user,
    locale,
    organization,
    assets,
    risks,
    audits,
    maturity,
    bias,
    continuityPlans,
    suppliers,
    findings,
    kris,
    completedChapters,
    quizScores,
    certificates,
    simulationResults,
    copiWeights,
    copiSnapshots,
    setActiveModule,
    notify,
  } = useApp();

  const [tab, setTab] = useState<ManualTab>('guide');
  const [toolCategory, setToolCategory] = useState<'Todas' | FreeToolLink['category']>('Todas');

  const filteredTools = useMemo(
    () =>
      toolCategory === 'Todas'
        ? FREE_TOOLS_DIRECTORY
        : FREE_TOOLS_DIRECTORY.filter((t) => t.category === toolCategory),
    [toolCategory],
  );

  const handleExportCopi = () => {
    const krisOnTarget = kris.filter((k) =>
      k.direction === 'lower_better'
        ? k.currentValue < k.thresholdWarning
        : k.currentValue > k.thresholdWarning,
    ).length;
    const res = calculateCopiIndex({
      completedChapters: completedChapters.length,
      totalChapters: 24,
      quizScores: Object.values(quizScores),
      auditStatuses: audits.map((a) => a.status),
      maturityLevels: maturity.map((m) => m.currentLevel),
      risks: risks.map((r) => ({
        inherentScore: r.inherentScore,
        residualScore: r.residualScore,
        residualLevel: r.residualLevel,
        status: r.status,
      })),
      simulationScores: simulationResults.map((s) => s.score),
      biaCount: bias.length,
      activeContinuityPlans: continuityPlans.filter((p) => p.status === 'active').length,
      findingStatuses: findings.map((f) => f.status),
      krisOnTarget,
      totalKris: kris.length,
      weights: copiWeights,
    });
    exportCopiReportPdf(organization.name, res, copiSnapshots);
    notify('Relatório COPI em PDF gerado.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-cyan-400" />
            Manual do Usuário, PDFs & Ferramentas Gratuitas
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Guia prático em linguagem simples para cidadãos comuns, alunos e pequenas empresas · {SYGMA_CONTACTS.company}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button
            type="button"
            onClick={() => {
              exportUserManualPdf(organization.name);
              notify('Manual do Usuário (PDF) baixado.');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <Download className="h-3.5 w-3.5" />
            Baixar Manual (PDF)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
          >
            <Printer className="h-3.5 w-3.5 text-cyan-400" />
            Imprimir Tela
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#162440] pb-2 no-print">
        {[
          { id: 'guide' as const, label: 'Como Usar o Sistema', icon: HelpCircle },
          { id: 'reports' as const, label: 'Central de PDFs para Impressão', icon: FileDown },
          { id: 'emergency' as const, label: 'Guia de Emergência (Golpes)', icon: AlertTriangle },
          { id: 'tools' as const, label: 'Ferramentas 100% Gratuitas', icon: Wrench },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              tab === id
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:bg-[#101c33] hover:text-slate-200'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'guide' && (
        <div className="space-y-6">
          {/* Welcome banner with illustration */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-xl border border-[#162440] bg-[#0b1324] overflow-hidden">
            <div className="lg:col-span-7 p-6 flex flex-col justify-center space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-cyan-400">
                Capacitação sem complicação · Não precisa do livro físico
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                Bem-vindo ao seu Guia Prático de Segurança Digital
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Este aplicativo foi preparado pela <strong>{SYGMA_CONTACTS.company}</strong> para ajudar
                <strong> cidadãos comuns, famílias e pequenos negócios</strong> a se protegerem contra golpes
                de Pix, WhatsApp clonado, links falsos, senhas vazadas e perda de arquivos — tudo explicado em
                português claro e direto.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('sygma:open-guide'))}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <Compass className="h-4 w-4" />
                  Abrir Passo a Passo Interativo
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModule('academy')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/40 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  <GraduationCap className="h-4 w-4" />
                  Abrir Curso (24 Capítulos)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportCourseWorkbookPdf(organization.name);
                    notify('Apostila do Curso (PDF) baixada.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#080f1f] px-4 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
                >
                  <Download className="h-3.5 w-3.5 text-cyan-400" />
                  Baixar Apostila (PDF)
                </button>
              </div>
            </div>
            <div className="lg:col-span-5 bg-[#081224]">
              <img
                src={PART_ILLUSTRATIONS[1].src}
                alt={PART_ILLUSTRATIONS[1].caption}
                className="w-full h-full object-cover min-h-[200px]"
              />
            </div>
          </div>

          {/* 3-Step Start */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                step: 'PASSO 01',
                title: 'Estude sem precisar do livro',
                desc: 'Na Academia Cyber, cada um dos 24 capítulos tem um resumo prático em linguagem comum, exemplo real, checklist do que fazer hoje e links para ferramentas gratuitas.',
              },
              {
                step: 'PASSO 02',
                title: 'Pratique sem medo de errar',
                desc: 'Use o Simulador de Incidentes para treinar o que fazer se receber um golpe do Pix, e-mail falso ou perda de celular. No final você vê o que acertou.',
              },
              {
                step: 'PASSO 03',
                title: 'Imprima e compartilhe',
                desc: 'Baixe em PDF o Manual do Usuário, a Apostila de 24 módulos e a Cartilha de Emergência para deixar visível perto do caixa da empresa ou em casa.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-[#162440] bg-[#0b1324] p-5">
                <div className="font-mono text-[10px] font-bold text-cyan-400">{item.step}</div>
                <h3 className="mt-1.5 font-display text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Complete Plain-language 14-module map */}
          <div className="rounded-xl border border-[#162440] bg-[#0b1324] overflow-hidden">
            <div className="border-b border-[#162440] px-5 py-3.5">
              <h3 className="font-display text-sm font-semibold text-white">
                Para que serve cada um dos 14 itens do menu?
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Explicação em linguagem simples para quem está começando agora. Clique em “Abrir” para visitar qualquer módulo.
              </p>
            </div>
            <div className="divide-y divide-[#162440] text-xs">
              {MODULE_GUIDE_ITEMS.map(({ id, group, name, plainPurpose, whenToUse, icon: Icon }) => (
                <div key={id} className="grid grid-cols-1 md:grid-cols-12 gap-2 px-5 py-3.5 items-center">
                  <div className="md:col-span-4 flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-cyan-400 shrink-0" />
                    <div>
                      <div className="font-semibold text-white">{name}</div>
                      <div className="text-[10px] font-mono text-slate-500">{group}</div>
                    </div>
                  </div>
                  <div className="md:col-span-6 space-y-0.5 text-slate-300">
                    <p>{plainPurpose}</p>
                    <p className="text-[11px] text-slate-400"><strong className="text-slate-300">Quando usar:</strong> {whenToUse}</p>
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    <button
                      type="button"
                      onClick={() => setActiveModule(id)}
                      className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-1.5 text-[11px] font-medium text-cyan-300 hover:border-cyan-400"
                    >
                      Abrir →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: 'Manual do Usuário Completo (PDF)',
                badge: 'CAPA + GUIA + FERRAMENTAS',
                desc: 'Documento pronto para impressão com capa SYGMA AIS, passo a passo da plataforma, plano de 30 dias e links gratuitos.',
                action: () => {
                  exportUserManualPdf(organization.name);
                  notify('Manual do Usuário gerado.');
                },
              },
              {
                title: 'Apostila do Curso — 24 Capítulos (PDF)',
                badge: 'MATERIAL DO ALUNO',
                desc: 'Todos os 24 módulos resumidos em linguagem simples com exemplos, checklists imprimíveis e ferramentas gratuitas.',
                action: () => {
                  exportCourseWorkbookPdf(organization.name);
                  notify('Apostila Completa (PDF) gerada.');
                },
              },
              {
                title: 'Cartilha de Emergência — Golpes (PDF)',
                badge: 'IMPRIMIR & COLAR NA PAREDE',
                desc: 'O que fazer nos primeiros minutos em caso de golpe Pix, WhatsApp clonado, celular roubado, vírus ou vazamento de senha.',
                action: () => {
                  exportEmergencyCheatSheetPdf(organization.name);
                  notify('Cartilha de Emergência (PDF) gerada.');
                },
              },
              {
                title: 'Relatório de Progresso do Aluno (PDF)',
                badge: 'TURMAS & CERTIFICAÇÃO',
                desc: `Resumo individual de ${completedChapters.length}/24 capítulos concluídos, notas das avaliações e certificados emitidos.`,
                action: () => {
                  exportStudentProgressPdf(
                    organization.name,
                    user?.displayName || user?.email || 'Participante (Demo)',
                    completedChapters,
                    quizScores,
                    certificates,
                  );
                  notify('Relatório de Progresso (PDF) gerado.');
                },
              },
            ].map((card) => (
              <div key={card.title} className="rounded-xl border border-cyan-500/30 bg-[#0b1324] p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                    {card.badge}
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-white">{card.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{card.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={card.action}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <Download className="h-4 w-4" />
                  Gerar PDF para Impressão
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-5">
            <h3 className="font-display text-sm font-semibold text-white mb-3">
              Relatórios Gerenciais & Técnicos da Organização (PDF)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <button
                type="button"
                onClick={handleExportCopi}
                className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400"
              >
                Índice COPI (PDF)
              </button>
              <button
                type="button"
                onClick={() => exportRiskReportPdf(organization.name, risks, assets, locale)}
                className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400"
              >
                Riscos 5×5 (PDF)
              </button>
              <button
                type="button"
                onClick={() => exportAuditMaturityPdf(organization.name, audits, maturity)}
                className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400"
              >
                Auditoria & Maturidade
              </button>
              <button
                type="button"
                onClick={() => exportContinuityPlanPdf(organization.name, bias, continuityPlans, locale)}
                className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400"
              >
                Continuidade & DRP
              </button>
              <button
                type="button"
                onClick={() => exportSupplierReportPdf(organization.name, suppliers)}
                className="rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400"
              >
                Fornecedores (PDF)
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'emergency' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-950/20 px-5 py-3.5 text-xs text-red-100">
            <span>
              <strong>Ação rápida:</strong> Em caso de golpe financeiro ou perda de celular, mantenha a calma e siga a ordem abaixo.
            </span>
            <button
              type="button"
              onClick={() => {
                exportEmergencyCheatSheetPdf(organization.name);
                notify('Cartilha de Emergência baixada em PDF.');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600/30 border border-red-400/50 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-600/45"
            >
              <Printer className="h-3.5 w-3.5" />
              Baixar Cartilha para Imprimir
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EMERGENCY_GUIDES.map((g) => (
              <div key={g.id} className="rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-white">{g.title}</h3>
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border shrink-0 ${
                      g.urgency === 'IMEDIATA'
                        ? 'border-red-500/40 bg-red-500/15 text-red-300'
                        : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {g.urgency}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{g.summary}</p>
                <ol className="space-y-1.5 text-xs text-slate-200 list-decimal pl-4">
                  {g.steps.map((st, idx) => (
                    <li key={idx} className="leading-relaxed">{st}</li>
                  ))}
                </ol>
                {g.officialLink && (
                  <a
                    href={g.officialLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:underline pt-1"
                  >
                    {g.officialLink.label}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'tools' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {TOOL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setToolCategory(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  toolCategory === cat
                    ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                    : 'border-[#1f3356] bg-[#0b1324] text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredTools.map((tool) => (
              <a
                key={tool.url}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-xl border border-[#162440] bg-[#0b1324] p-4 flex flex-col justify-between transition hover:border-cyan-500/50 hover:bg-[#0f1d36]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                    <span className="text-emerald-400 font-semibold">100% GRATUITA</span>
                    <span className="text-slate-400">{tool.region || 'Global'}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white group-hover:text-cyan-200">{tool.name}</h3>
                    <ExternalLink className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{tool.description}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-[#162440] flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>{tool.category}</span>
                  <span className="text-cyan-400">Abrir site ↗</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Official SYGMA AIS Training & Contact Card */}
      <footer className="rounded-xl border border-cyan-500/30 bg-[#0b172c] p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              {SYGMA_CONTACTS.company}
            </div>
            <p className="text-xs text-slate-300 max-w-2xl">{SYGMA_CONTACTS.mission}</p>
          </div>
          <div className="flex flex-wrap gap-2.5 text-xs">
            <a
              href={`mailto:${SYGMA_CONTACTS.email}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-slate-200 hover:border-cyan-400"
            >
              <Mail className="h-3.5 w-3.5 text-cyan-400" />
              {SYGMA_CONTACTS.email}
            </a>
            <a
              href={SYGMA_CONTACTS.whatsappBrLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-emerald-200 hover:bg-emerald-500/20"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <Globe2 className="h-3 w-3 opacity-80" />
              BR & LATAM: {SYGMA_CONTACTS.whatsappBr}
            </a>
            <a
              href={SYGMA_CONTACTS.whatsappEuLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-emerald-200 hover:bg-emerald-500/20"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <Globe2 className="h-3 w-3 opacity-80" />
              EU & AF: {SYGMA_CONTACTS.whatsappEu}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
