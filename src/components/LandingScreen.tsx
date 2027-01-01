import React, { useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  Bot,
  Building2,
  ClipboardCheck,
  Clock,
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

const OFFICIAL_ARTWORK_URL = '/assets/aistudio/Painel_Executivo_de_Ciberseguran_a_SYGMA_e164782d.png';

type HotspotAction = 'module' | 'guide' | 'signout';

interface SplashHotspot {
  id: string;
  label: string;
  hint: string;
  left: string;
  top: string;
  width: string;
  height: string;
  moduleId?: ModuleId;
  action?: HotspotAction;
}

/**
 * Interactive hotspots aligned directly with every visual element of the
 * official SYGMA CYBERRISK AI Executive Panel artwork (1672x941).
 */
const SPLASH_HOTSPOTS: SplashHotspot[] = [
  // Top bar
  {
    id: 'logo-manual',
    label: 'SYGMA AIS — Manual & Contatos',
    hint: 'Abrir Manual do Usuário e PDFs',
    left: '1.0%',
    top: '1.4%',
    width: '19.0%',
    height: '9.0%',
    moduleId: 'manual',
  },
  {
    id: 'top-notifications',
    label: 'Alertas e Eventos SOC',
    hint: 'Abrir SOC & Operações',
    left: '84.9%',
    top: '1.8%',
    width: '4.4%',
    height: '7.5%',
    moduleId: 'soc',
  },
  {
    id: 'top-settings',
    label: 'Configurações da Plataforma',
    hint: 'Abrir Administração',
    left: '90.0%',
    top: '1.8%',
    width: '4.4%',
    height: '7.5%',
    moduleId: 'admin',
  },
  {
    id: 'top-help',
    label: 'Ajuda & Passo a Passo',
    hint: 'Abrir guia “Como Usar”',
    left: '95.0%',
    top: '1.8%',
    width: '4.1%',
    height: '7.5%',
    action: 'guide',
  },

  // Left navigation sidebar (14 entries matching artwork top-to-bottom)
  {
    id: 'side-home',
    label: 'Painel Principal',
    hint: 'Abrir Painel Executivo',
    left: '0.5%',
    top: '13.8%',
    width: '14.1%',
    height: '5.1%',
    moduleId: 'executive',
  },
  {
    id: 'side-academy',
    label: 'Cybersecurity Academy',
    hint: 'Abrir Academia Cyber (24 capítulos)',
    left: '0.5%',
    top: '19.6%',
    width: '14.1%',
    height: '5.2%',
    moduleId: 'academy',
  },
  {
    id: 'side-risks',
    label: 'Risk Assessment',
    hint: 'Abrir Riscos & Ativos (Matriz 5×5)',
    left: '0.5%',
    top: '25.2%',
    width: '14.1%',
    height: '4.9%',
    moduleId: 'risks',
  },
  {
    id: 'side-audit',
    label: 'Audit & Compliance',
    hint: 'Abrir Auditoria & Maturidade',
    left: '0.5%',
    top: '30.5%',
    width: '14.1%',
    height: '4.9%',
    moduleId: 'audit',
  },
  {
    id: 'side-simulator',
    label: 'Incident Response Simulator',
    hint: 'Abrir Simulador de Incidentes',
    left: '0.5%',
    top: '35.8%',
    width: '14.1%',
    height: '5.2%',
    moduleId: 'simulator',
  },
  {
    id: 'side-continuity',
    label: 'Business Continuity',
    hint: 'Abrir Continuidade & DRP',
    left: '0.5%',
    top: '41.4%',
    width: '14.1%',
    height: '4.8%',
    moduleId: 'continuity',
  },
  {
    id: 'side-twin',
    label: 'Cyber Risk Digital Twin',
    hint: 'Abrir Gêmeo Digital',
    left: '0.5%',
    top: '46.6%',
    width: '14.1%',
    height: '5.2%',
    moduleId: 'twin',
  },
  {
    id: 'side-exec-intel',
    label: 'Executive Intelligence',
    hint: 'Abrir Índice COPI & Inteligência',
    left: '0.5%',
    top: '52.2%',
    width: '14.1%',
    height: '4.8%',
    moduleId: 'copi',
  },
  {
    id: 'side-assistant',
    label: 'AI Assistant',
    hint: 'Abrir Assistente IA (8 especialistas)',
    left: '0.5%',
    top: '57.3%',
    width: '14.1%',
    height: '4.7%',
    moduleId: 'assistant',
  },
  {
    id: 'side-vulns',
    label: 'Vulnerability Management',
    hint: 'Abrir Gestão de Vulnerabilidades',
    left: '0.5%',
    top: '62.4%',
    width: '14.1%',
    height: '5.2%',
    moduleId: 'vulnerabilities',
  },
  {
    id: 'side-suppliers',
    label: 'Third Party Risk',
    hint: 'Abrir Risco de Fornecedores',
    left: '0.5%',
    top: '68.0%',
    width: '14.1%',
    height: '4.8%',
    moduleId: 'suppliers',
  },
  {
    id: 'side-intel',
    label: 'Threat Intel & Radar',
    hint: 'Abrir Inteligência de Ameaças (CISA KEV / NVD / EPSS)',
    left: '0.5%',
    top: '73.1%',
    width: '14.1%',
    height: '4.7%',
    moduleId: 'intel',
  },
  {
    id: 'side-soc',
    label: 'SOC Operations',
    hint: 'Abrir SOC & Operações',
    left: '0.5%',
    top: '78.2%',
    width: '14.1%',
    height: '4.7%',
    moduleId: 'soc',
  },
  {
    id: 'side-admin',
    label: 'Platform Administration',
    hint: 'Abrir Administração da Plataforma',
    left: '0.5%',
    top: '83.3%',
    width: '14.1%',
    height: '4.9%',
    moduleId: 'admin',
  },
  {
    id: 'side-exit',
    label: 'Sair do Sistema',
    hint: 'Encerrar sessão / reiniciar acesso',
    left: '0.7%',
    top: '89.7%',
    width: '13.6%',
    height: '5.9%',
    action: 'signout',
  },

  // Row 1 — KPI Cards
  {
    id: 'kpi-copi',
    label: 'COPI — Índice de Desempenho',
    hint: 'Abrir Índice COPI v2.0 (5 dimensões)',
    left: '15.6%',
    top: '21.8%',
    width: '22.3%',
    height: '13.3%',
    moduleId: 'copi',
  },
  {
    id: 'kpi-maturity',
    label: 'Maturidade Cibernética',
    hint: 'Abrir Auditoria & Maturidade',
    left: '38.4%',
    top: '21.8%',
    width: '22.2%',
    height: '13.3%',
    moduleId: 'audit',
  },
  {
    id: 'kpi-critical',
    label: 'Riscos Críticos',
    hint: 'Abrir Riscos & Ativos (Matriz 5×5)',
    left: '61.2%',
    top: '21.8%',
    width: '18.2%',
    height: '13.3%',
    moduleId: 'risks',
  },
  {
    id: 'kpi-high',
    label: 'Riscos Altos',
    hint: 'Abrir Riscos & Ativos (Matriz 5×5)',
    left: '80.0%',
    top: '21.8%',
    width: '18.4%',
    height: '13.3%',
    moduleId: 'risks',
  },

  // Row 2 — Exposure map, Threats & Security State
  {
    id: 'card-map',
    label: 'Mapa de Exposição Global',
    hint: 'Abrir Gêmeo Digital & Dependências',
    left: '15.6%',
    top: '36.2%',
    width: '32.8%',
    height: '23.8%',
    moduleId: 'twin',
  },
  {
    id: 'card-threats',
    label: 'Ameaças e Vulnerabilidades',
    hint: 'Abrir Threat Intel ao vivo (CISA KEV / NVD / EPSS)',
    left: '49.0%',
    top: '36.2%',
    width: '27.6%',
    height: '23.8%',
    moduleId: 'intel',
  },
  {
    id: 'card-security-state',
    label: 'Estado de Segurança',
    hint: 'Abrir Auditoria & Conformidade',
    left: '77.2%',
    top: '36.2%',
    width: '21.2%',
    height: '23.8%',
    moduleId: 'audit',
  },

  // Row 3 — Incidents, Audits, Continuity & Updates
  {
    id: 'card-incidents',
    label: 'Incidentes e Eventos',
    hint: 'Abrir SOC & Operações',
    left: '15.6%',
    top: '61.0%',
    width: '21.5%',
    height: '18.4%',
    moduleId: 'soc',
  },
  {
    id: 'card-audits',
    label: 'Auditorias e Conformidade',
    hint: 'Abrir Relatório de Auditoria',
    left: '37.7%',
    top: '61.0%',
    width: '23.4%',
    height: '18.4%',
    moduleId: 'audit',
  },
  {
    id: 'card-continuity',
    label: 'Continuidade de Negócios',
    hint: 'Abrir Plano de Continuidade & DRP',
    left: '61.7%',
    top: '61.0%',
    width: '17.7%',
    height: '18.4%',
    moduleId: 'continuity',
  },
  {
    id: 'card-updates',
    label: 'Atualizações do Sistema',
    hint: 'Abrir Administração & Histórico v3.0',
    left: '80.0%',
    top: '61.0%',
    width: '18.4%',
    height: '18.4%',
    moduleId: 'admin',
  },
  {
    id: 'customize-panel',
    label: 'Personalizar Painel',
    hint: 'Configurar módulos e preferências',
    left: '89.7%',
    top: '79.8%',
    width: '8.9%',
    height: '2.6%',
    moduleId: 'admin',
  },

  // Row 4 — Bottom Quick Access Strip (12 module tiles)
  { id: 'tile-academy', label: 'Academia', hint: 'Abrir Academia Cyber', left: '16.0%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'academy' },
  { id: 'tile-risks', label: 'Riscos', hint: 'Abrir Riscos & Ativos', left: '22.9%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'risks' },
  { id: 'tile-audit', label: 'Auditoria', hint: 'Abrir Auditoria & Conformidade', left: '29.8%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'audit' },
  { id: 'tile-incidents', label: 'Incidentes', hint: 'Abrir Simulador de Incidentes', left: '36.7%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'simulator' },
  { id: 'tile-continuity', label: 'Continuidade', hint: 'Abrir Continuidade & DRP', left: '43.6%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'continuity' },
  { id: 'tile-twin', label: 'Digital Twin', hint: 'Abrir Gêmeo Digital', left: '50.5%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'twin' },
  { id: 'tile-intel', label: 'Inteligência', hint: 'Abrir Threat Intel ao vivo', left: '57.3%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'intel' },
  { id: 'tile-ai', label: 'Assistente IA', hint: 'Abrir Assistente IA', left: '64.2%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'assistant' },
  { id: 'tile-vulns', label: 'Vulnerabilidades', hint: 'Abrir Vulnerabilidades', left: '71.1%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'vulnerabilities' },
  { id: 'tile-suppliers', label: 'Terceiros', hint: 'Abrir Risco de Fornecedores', left: '78.0%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'suppliers' },
  { id: 'tile-soc', label: 'SOC', hint: 'Abrir SOC & Operações', left: '84.9%', top: '83.0%', width: '6.6%', height: '10.6%', moduleId: 'soc' },
  { id: 'tile-admin', label: 'Administração', hint: 'Abrir Administração', left: '91.7%', top: '83.0%', width: '6.5%', height: '10.6%', moduleId: 'admin' },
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
  const { user, signIn, signOutUser, enterSandbox, exitSandbox, locale, setLocale, errorBanner, clearError } = useApp();
  const [hoveredSpot, setHoveredSpot] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [lastAccess, setLastAccess] = useState<string | null>(null);
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    try {
      const prev = localStorage.getItem('sygma_last_access');
      if (prev) setLastAccess(prev);
      localStorage.setItem('sygma_last_access', new Date().toISOString());
    } catch {
      // Ignore storage access errors
    }

    const timer = window.setInterval(() => setNow(new Date()), 1000);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const dateLocale = locale === 'en' ? 'en-US' : locale === 'pt-PT' ? 'pt-PT' : 'pt-BR';
  const liveDate = now.toLocaleDateString(dateLocale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const liveTime = now.toLocaleTimeString(dateLocale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const liveTimeShort = now.toLocaleTimeString(dateLocale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const lastAccessLabel = lastAccess
    ? new Date(lastAccess).toLocaleString(dateLocale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : `${liveDate} ${liveTimeShort}`;

  const handleOpenModule = (moduleId: ModuleId) => {
    if (onNavigate) {
      onNavigate(moduleId);
    } else {
      enterSandbox(moduleId);
    }
  };

  const handleHotspotClick = (spot: SplashHotspot) => {
    if (spot.action === 'guide') {
      setGuideOpen(true);
      return;
    }
    if (spot.action === 'signout') {
      if (user) {
        signOutUser();
      } else {
        exitSandbox();
      }
      return;
    }
    if (spot.moduleId) {
      handleOpenModule(spot.moduleId);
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
              alt="SYGMA CYBERRISK AI — Painel Executivo Interativo da Plataforma"
              className="block h-full w-full object-cover"
              draggable={false}
            />

            {/* Real-time system clock & status overlay covering the static date in top bar */}
            <div
              style={{ left: '72.0%', top: '1.6%', width: '12.6%', height: '7.4%' }}
              className="pointer-events-none absolute flex items-center gap-1.5 rounded-md bg-[#040c1a]/95 px-2 backdrop-blur-sm border border-cyan-500/20"
            >
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  isOnline ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-amber-400'
                }`}
              />
              <div className="min-w-0 leading-tight">
                <div className="text-[clamp(7px,0.72vw,12px)] font-semibold text-white whitespace-nowrap">
                  {isOnline ? 'Sistema Online' : 'Modo Offline'}
                </div>
                <div className="font-mono text-[clamp(6px,0.58vw,10px)] text-cyan-200 whitespace-nowrap tabular-nums">
                  {liveDate} {liveTime}
                </div>
              </div>
            </div>

            {/* Real-time access timestamp overlay inside "Ameaças e Vulnerabilidades" card */}
            <div
              style={{ left: '65.3%', top: '37.1%', width: '10.8%', height: '2.9%' }}
              className="pointer-events-none absolute flex items-center justify-end rounded bg-[#071326]/95 px-1.5"
            >
              <span className="font-mono text-[clamp(5.5px,0.54vw,9.5px)] text-cyan-200 whitespace-nowrap tabular-nums">
                Atual: {liveDate} {liveTimeShort}
              </span>
            </div>

            {/* Real-time system date overlay inside "Atualizações do Sistema" card */}
            <div
              style={{ left: '83.7%', top: '71.4%', width: '7.8%', height: '2.3%' }}
              className="pointer-events-none absolute flex items-center rounded bg-[#061329]/95 px-1"
            >
              <span className="font-mono text-[clamp(5.5px,0.54vw,9.5px)] text-slate-200 whitespace-nowrap tabular-nums">
                Data: {liveDate}
              </span>
            </div>

            {SPLASH_HOTSPOTS.map((spot) => {
              const isHovered = hoveredSpot === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => handleHotspotClick(spot)}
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
                    isHovered
                      ? 'bg-cyan-400/18 ring-2 ring-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.45)]'
                      : 'bg-transparent hover:bg-cyan-400/12'
                  }`}
                />
              );
            })}

            {activeSpot && (
              <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full border border-cyan-400/60 bg-[#070d19]/92 px-4 py-1.5 text-xs font-medium text-cyan-100 shadow-lg backdrop-blur-sm whitespace-nowrap z-10">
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
            <div className="flex flex-col lg:items-end gap-0.5 text-[11px] font-mono text-slate-400">
              <div className="inline-flex items-center gap-1.5 text-cyan-300 tabular-nums">
                <Clock className="h-3 w-3" />
                <span>Acesso: {lastAccessLabel}</span>
              </div>
              <div className="text-[10px] text-slate-500">
                Imagem ilustrativa interativa · dados reais e relógio do sistema nos módulos
              </div>
            </div>
          </div>
        </section>

        {/* Accessible direct links to all 16 system modules */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400">
              Todos os Módulos do Sistema (Acesso Direto)
            </h2>
            <span className="text-[11px] text-slate-500">16 módulos · BR (LGPD) · PT/UE (RGPD)</span>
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
