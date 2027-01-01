import React, { useState } from 'react';
import {
  Activity,
  BookOpen,
  Bot,
  Building2,
  ClipboardCheck,
  Compass,
  Database,
  Flame,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  Mail,
  MessageCircle,
  Network,
  Newspaper,
  Radar,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from './BrandMark';
import { GettingStartedModal } from './GettingStartedGuide';
import { PWAInstallButton } from './PWAInstall';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS } from '../i18n/translations';
import { SYGMA_CONTACTS } from '../data/citizenCourse';
import type { Locale, ModuleId } from '../types/domain';

const OFFICIAL_ARTWORK_URL = '/assets/aistudio/Ecr__Futurista_de_Ciberseguran_a_SYGMA_0ed1446d.png';

interface SplashHotspot {
  id: string;
  label: string;
  hint: string;
  left: string;
  top: string;
  width: string;
  height: string;
  moduleId: ModuleId;
}

/**
 * Interactive hotspots aligned directly with every visual element of the
 * official SYGMA CYBERRISK AI opening screen artwork (1672x941).
 */
const SPLASH_HOTSPOTS: SplashHotspot[] = [
  // Top-left SYGMA AIS Logo -> Manual & Contatos
  {
    id: 'logo-manual',
    label: 'SYGMA AIS — Manual & Contatos',
    hint: 'Abrir Manual do Usuário e PDFs',
    left: '1.5%',
    top: '2.5%',
    width: '21%',
    height: '11%',
    moduleId: 'manual',
  },
  // Left column — 6 hexagonal buttons mapped 1:1 to system modules
  {
    id: 'left-academy',
    label: 'Cybersecurity Academy',
    hint: 'Abrir Academia Cyber (24 capítulos)',
    left: '1.6%',
    top: '15.2%',
    width: '18.2%',
    height: '8.2%',
    moduleId: 'academy',
  },
  {
    id: 'left-risks',
    label: 'Risk Assessment',
    hint: 'Abrir Riscos & Ativos (Matriz 5×5)',
    left: '1.6%',
    top: '24.0%',
    width: '18.2%',
    height: '8.2%',
    moduleId: 'risks',
  },
  {
    id: 'left-audit',
    label: 'Audit & Compliance',
    hint: 'Abrir Auditoria & Maturidade',
    left: '1.6%',
    top: '32.7%',
    width: '18.2%',
    height: '8.2%',
    moduleId: 'audit',
  },
  {
    id: 'left-simulator',
    label: 'Incident Response Simulator',
    hint: 'Abrir Simulador de Incidentes',
    left: '1.6%',
    top: '41.4%',
    width: '18.2%',
    height: '8.2%',
    moduleId: 'simulator',
  },
  {
    id: 'left-continuity',
    label: 'Business Continuity',
    hint: 'Abrir Continuidade & DRP',
    left: '1.6%',
    top: '50.1%',
    width: '18.2%',
    height: '8.2%',
    moduleId: 'continuity',
  },
  {
    id: 'left-twin',
    label: 'Cyber Risk Digital Twin',
    hint: 'Abrir Gêmeo Digital',
    left: '1.6%',
    top: '58.8%',
    width: '18.2%',
    height: '8.2%',
    moduleId: 'twin',
  },
  // Center globe / title -> Painel Executivo
  {
    id: 'center-enter',
    label: 'SYGMA CYBERRISK AI — Entrar na Plataforma',
    hint: 'Abrir Painel Executivo',
    left: '28%',
    top: '12%',
    width: '44%',
    height: '62%',
    moduleId: 'executive',
  },
  // Right callout banner -> Curso Prático (Academia Cyber)
  {
    id: 'right-banner',
    label: 'Conhecimento & Resiliência — Curso Prático',
    hint: 'Iniciar os 24 capítulos agora',
    left: '82%',
    top: '62%',
    width: '16.5%',
    height: '18%',
    moduleId: 'academy',
  },
  // Bottom bar — 5 pillar links mapped to system modules
  {
    id: 'bot-security',
    label: 'Segurança Corporativa',
    hint: 'Abrir Painel Executivo',
    left: '2.0%',
    top: '87.5%',
    width: '13.5%',
    height: '11%',
    moduleId: 'executive',
  },
  {
    id: 'bot-compliance',
    label: 'Conformidade (LGPD / RGPD)',
    hint: 'Abrir Auditoria & Maturidade',
    left: '16.2%',
    top: '87.5%',
    width: '14.5%',
    height: '11%',
    moduleId: 'audit',
  },
  {
    id: 'bot-risks',
    label: 'Gestão de Riscos',
    hint: 'Abrir Riscos & Ativos',
    left: '31.4%',
    top: '87.5%',
    width: '13.2%',
    height: '11%',
    moduleId: 'risks',
  },
  {
    id: 'bot-continuity',
    label: 'Continuidade de Negócios',
    hint: 'Abrir Continuidade & DRP',
    left: '45.3%',
    top: '87.5%',
    width: '15.2%',
    height: '11%',
    moduleId: 'continuity',
  },
  {
    id: 'bot-ai',
    label: 'Inteligência Artificial',
    hint: 'Abrir Assistente IA & Base',
    left: '61.0%',
    top: '87.5%',
    width: '15.2%',
    height: '11%',
    moduleId: 'assistant',
  },
];

const QUICK_ACCESS_MODULES: {
  id: ModuleId;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'academy', label: 'Academia Cyber', desc: '24 capítulos práticos', icon: GraduationCap },
  { id: 'risks', label: 'Riscos & Ativos', desc: 'Matriz 5×5 & ALE/SLE', icon: ShieldAlert },
  { id: 'audit', label: 'Auditoria & Conformidade', desc: 'LGPD, RGPD & maturidade', icon: ClipboardCheck },
  { id: 'simulator', label: 'Simulador de Incidentes', desc: '10 cenários práticos', icon: Flame },
  { id: 'continuity', label: 'Continuidade & DRP', desc: 'Backup & Plano B', icon: RefreshCw },
  { id: 'twin', label: 'Gêmeo Digital', desc: 'Mapa de dependências', icon: Network },
  { id: 'cases', label: '10 Golpes & Casos Reais', desc: 'Cidadãos, PMEs & globais', icon: Newspaper },
  { id: 'manual', label: 'Manual & PDFs', desc: 'Apostila & links grátis', icon: BookOpen },
  { id: 'executive', label: 'Painel Executivo', desc: 'Visão geral & KPIs', icon: LayoutDashboard },
  { id: 'copi', label: 'Índice COPI', desc: 'Nota em 5 dimensões', icon: Gauge },
  { id: 'vulnerabilities', label: 'Vulnerabilidades', desc: 'Falhas & priorização', icon: Database },
  { id: 'intel', label: 'Threat Intel', desc: 'CISA KEV / NVD / EPSS', icon: Radar },
  { id: 'suppliers', label: 'Fornecedores', desc: 'Risco de terceiros', icon: Building2 },
  { id: 'soc', label: 'SOC & Operações', desc: 'Triagem de eventos', icon: Activity },
  { id: 'assistant', label: 'Assistente IA', desc: '8 especialistas virtuais', icon: Bot },
  { id: 'admin', label: 'Administração', desc: 'Multi-tenant & offline', icon: Settings },
];

interface LandingScreenProps {
  onNavigate?: (moduleId: ModuleId) => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({ onNavigate }) => {
  const { user, signIn, enterSandbox, locale, setLocale, errorBanner, clearError } = useApp();
  const [hoveredSpot, setHoveredSpot] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const t = TRANSLATIONS[locale];

  const handleOpenModule = (moduleId: ModuleId) => {
    if (onNavigate) {
      onNavigate(moduleId);
    } else {
      enterSandbox(moduleId);
    }
  };

  const activeSpot = SPLASH_HOTSPOTS.find((s) => s.id === hoveredSpot);

  return (
    <div className="min-h-screen bg-[#070D19] text-slate-100 cyber-grid flex flex-col">
      {/* Compact top bar */}
      <header className="border-b border-[#162440] bg-[#070D19]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3">
          <BrandLogo />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              <Compass className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Como Usar</span>
            </button>
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="rounded-lg border border-[#1f3356] bg-[#0b1324] px-2 py-1.5 text-xs font-medium text-slate-200 outline-none focus:border-cyan-400"
            >
              <option value="pt-BR">PT-BR</option>
              <option value="pt-PT">PT-PT</option>
              <option value="en">EN</option>
            </select>
            <PWAInstallButton />
            {user ? (
              <button
                type="button"
                onClick={() => handleOpenModule('executive')}
                className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500 whitespace-nowrap"
              >
                Abrir Painel ({user.displayName?.split(' ')[0] || 'Conta'})
              </button>
            ) : (
              <button
                type="button"
                onClick={signIn}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500 whitespace-nowrap"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.signInGoogle}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex flex-1 w-full max-w-7xl flex-col gap-5 px-4 sm:px-6 py-5">
        {errorBanner && (
          <div className="flex items-center justify-between rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">
            <span>{errorBanner}</span>
            <button type="button" onClick={clearError} className="ml-3 text-red-300 underline">
              OK
            </button>
          </div>
        )}

        {/* Full Interactive Opening Screen right at the start */}
        <section className="overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#081020] shadow-2xl">
          <div className="relative w-full aspect-[1672/941] select-none bg-[#070d19]">
            <img
              src={OFFICIAL_ARTWORK_URL}
              alt="SYGMA CYBERRISK AI — Tela de Abertura Interativa da Plataforma"
              className="block h-full w-full object-cover"
              draggable={false}
            />

            {SPLASH_HOTSPOTS.map((spot) => {
              const isCenter = spot.id === 'center-enter';
              const isHovered = hoveredSpot === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleOpenModule(spot.moduleId)}
                  onMouseEnter={() => setHoveredSpot(spot.id)}
                  onMouseLeave={() => setHoveredSpot(null)}
                  onFocus={() => setHoveredSpot(spot.id)}
                  onBlur={() => setHoveredSpot(null)}
                  aria-label={`${spot.label}: ${spot.hint}`}
                  title={`${spot.label} — ${spot.hint}`}
                  style={{
                    left: spot.left,
                    top: spot.top,
                    width: spot.width,
                    height: spot.height,
                  }}
                  className={`absolute rounded-lg transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                    isCenter
                      ? isHovered
                        ? 'bg-cyan-400/10 ring-1 ring-cyan-300/60'
                        : 'bg-transparent'
                      : isHovered
                        ? 'bg-cyan-400/20 ring-2 ring-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.45)]'
                        : 'bg-transparent hover:bg-cyan-400/15'
                  }`}
                />
              );
            })}

            {activeSpot && (
              <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full border border-cyan-400/60 bg-[#070d19]/92 px-4 py-1.5 text-xs font-medium text-cyan-100 shadow-lg backdrop-blur-sm whitespace-nowrap">
                <span className="font-bold text-cyan-300">{activeSpot.label}</span>
                <span className="mx-1.5 text-slate-500">·</span>
                <span>{activeSpot.hint}</span>
              </div>
            )}
          </div>

          {/* Action Dock right beneath the opening screen */}
          <div className="border-t border-[#162440] bg-[#0a1326] p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleOpenModule('academy')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                <GraduationCap className="h-4 w-4" />
                Entrar na Academia (24 Cap.)
              </button>
              <button
                type="button"
                onClick={() => handleOpenModule('executive')}
                className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                <LayoutDashboard className="h-4 w-4" />
                Painel Executivo
              </button>
              <button
                type="button"
                onClick={() => handleOpenModule('cases')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-semibold text-red-200 hover:bg-red-500/20"
              >
                <Newspaper className="h-3.5 w-3.5 text-red-400" />
                10 Golpes & Casos Reais
              </button>
              <button
                type="button"
                onClick={() => handleOpenModule('manual')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] bg-[#0c162b] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400/60"
              >
                <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
                Manual & PDFs
              </button>
            </div>
            <div className="text-[11px] font-mono text-slate-400 lg:text-right">
              Clique diretamente nos ícones da imagem acima para navegar
            </div>
          </div>
        </section>

        {/* Accessible direct links to all 15 system modules */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400">
              Todos os Módulos do Sistema (Acesso Direto)
            </h2>
            <span className="text-[11px] text-slate-500">15 módulos · BR (LGPD) · PT/UE (RGPD)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {QUICK_ACCESS_MODULES.map(({ id, label, desc, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleOpenModule(id)}
                className="group rounded-xl border border-[#162440] bg-[#0b1324] p-3 text-left transition hover:border-cyan-500/50 hover:bg-[#0f1d36]"
              >
                <Icon className="h-4 w-4 text-cyan-400 mb-1.5" />
                <div className="text-xs font-semibold text-white group-hover:text-cyan-200 leading-tight">
                  {label}
                </div>
                <div className="mt-0.5 text-[10px] text-slate-400 leading-snug">{desc}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Official SYGMA AIS Footer */}
        <footer className="border-t border-[#162440] pt-4 pb-2 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            <div className="font-semibold text-white">{SYGMA_CONTACTS.company}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Treinamentos práticos em segurança digital para cidadãos comuns e pequenas empresas.
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${SYGMA_CONTACTS.email}`}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-cyan-300"
            >
              <Mail className="h-3.5 w-3.5 text-cyan-400" />
              {SYGMA_CONTACTS.email}
            </a>
            <a
              href={SYGMA_CONTACTS.whatsappBrLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              BR & LATAM: {SYGMA_CONTACTS.whatsappBr}
            </a>
            <a
              href={SYGMA_CONTACTS.whatsappEuLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              EU & AF: {SYGMA_CONTACTS.whatsappEu}
            </a>
          </div>
        </footer>
      </main>

      <GettingStartedModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onNavigateModule={handleOpenModule}
      />
    </div>
  );
};
