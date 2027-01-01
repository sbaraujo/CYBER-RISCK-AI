import React, { useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  BookOpen,
  Building2,
  ClipboardCheck,
  Compass,
  Database,
  Flame,
  Gauge,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Network,
  Newspaper,
  Radar,
  RefreshCw,
  Settings,
  ShieldAlert,
  Sun,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandMark';
import { GettingStartedModal } from './GettingStartedGuide';
import { OfflineIndicator, PWAInstallButton } from './PWAInstall';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS } from '../i18n/translations';
import { SYGMA_CONTACTS } from '../data/citizenCourse';
import type { Locale, ModuleId } from '../types/domain';

interface NavGroup {
  labelKey: keyof (typeof TRANSLATIONS)['pt-BR']['navGroups'];
  items: { id: ModuleId; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    labelKey: 'intelligence',
    items: [
      { id: 'executive', icon: LayoutDashboard },
      { id: 'copi', icon: Gauge },
    ],
  },
  {
    labelKey: 'training',
    items: [
      { id: 'academy', icon: GraduationCap },
      { id: 'cases', icon: Newspaper },
      { id: 'manual', icon: BookOpen },
      { id: 'simulator', icon: Flame },
    ],
  },
  {
    labelKey: 'governance',
    items: [
      { id: 'risks', icon: ShieldAlert },
      { id: 'audit', icon: ClipboardCheck },
      { id: 'vulnerabilities', icon: Database },
      { id: 'intel', icon: Radar },
      { id: 'suppliers', icon: Building2 },
    ],
  },
  {
    labelKey: 'resilience',
    items: [
      { id: 'continuity', icon: RefreshCw },
      { id: 'twin', icon: Network },
      { id: 'soc', icon: Activity },
    ],
  },
  {
    labelKey: 'platform',
    items: [
      { id: 'assistant', icon: Bot },
      { id: 'admin', icon: Settings },
    ],
  },
];

export const AppShell: React.FC<{
  children: React.ReactNode;
  onOpenOpeningScreen?: () => void;
}> = ({ children, onOpenOpeningScreen }) => {
  const {
    user,
    isSandbox,
    exitSandbox,
    signIn,
    signOutUser,
    locale,
    setLocale,
    theme,
    toggleTheme,
    experienceMode,
    toggleExperienceMode,
    activeModule,
    setActiveModule,
    organization,
    errorBanner,
    clearError,
    toast,
    syncQueue,
    flushSyncQueue,
    dataLoading,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const t = TRANSLATIONS[locale];

  useEffect(() => {
    try {
      const seen = localStorage.getItem('sygma_intro_tour_seen_v1');
      if (!seen) setGuideOpen(true);
    } catch {
      // Ignore storage access errors
    }
    const handleOpen = () => setGuideOpen(true);
    window.addEventListener('sygma:open-guide', handleOpen);
    return () => window.removeEventListener('sygma:open-guide', handleOpen);
  }, []);

  const handleCloseGuide = (dontShowAgain = true) => {
    setGuideOpen(false);
    if (dontShowAgain) {
      try {
        localStorage.setItem('sygma_intro_tour_seen_v1', '1');
      } catch {
        // Ignore storage quota errors
      }
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#080f1f] border-r border-[#162440]">
      <div className="flex items-center justify-between px-4 py-4 border-b border-[#162440]">
        <button
          type="button"
          onClick={() => {
            if (onOpenOpeningScreen) onOpenOpeningScreen();
            else exitSandbox();
            setMobileOpen(false);
          }}
          className="text-left focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-md"
          title="Voltar para a Tela de Abertura"
        >
          <BrandLogo />
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded p-1 text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => {
          const visible = group.items.filter((it) => organization.enabledModules.includes(it.id));
          if (!visible.length) return null;
          return (
            <div key={group.labelKey}>
              <div className="px-2.5 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                {t.navGroups[group.labelKey]}
              </div>
              <div className="space-y-0.5">
                {visible.map(({ id, icon: Icon }) => {
                  const active = activeModule === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setActiveModule(id);
                        setMobileOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                        active
                          ? 'bg-blue-600/20 text-cyan-300 border border-cyan-500/30'
                          : 'text-slate-300 hover:bg-[#101c33] hover:text-white border border-transparent'
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
                      <span className="truncate flex-1 text-left">{t.modules[id]}</span>
                      {id === 'admin' && syncQueue.some((q) => q.status === 'conflict') && (
                        <span className="rounded bg-red-500/25 border border-red-500/40 px-1.5 py-0.5 font-mono text-[10px] font-bold text-red-300 num">
                          {syncQueue.filter((q) => q.status === 'conflict').length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-[#162440] p-3 text-xs">
        <div className="rounded-lg border border-[#1a2c4b] bg-[#0c162b] px-3 py-2.5">
          <div className="font-medium text-slate-200 truncate">{organization.name}</div>
          <div className="mt-0.5 text-[10px] font-mono text-slate-400 uppercase">
            {isSandbox ? 'DEMO SANDBOX' : organization.plan} · {organization.country}
          </div>
          <div className="mt-2 border-t border-[#1a2c4b] pt-1.5 space-y-0.5 text-[10px] text-slate-400">
            <div className="font-semibold text-cyan-400">{SYGMA_CONTACTS.shortName}</div>
            <a href={`mailto:${SYGMA_CONTACTS.email}`} className="block truncate hover:text-cyan-300">
              {SYGMA_CONTACTS.email}
            </a>
            <div className="truncate font-mono text-[9.5px]">BR: {SYGMA_CONTACTS.whatsappBr}</div>
            <div className="truncate font-mono text-[9.5px]">EU: {SYGMA_CONTACTS.whatsappEu}</div>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          {user ? (
            <div className="flex w-full gap-1.5">
              {onOpenOpeningScreen && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenOpeningScreen();
                    setMobileOpen(false);
                  }}
                  className="rounded-lg border border-[#1f3356] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-[#13223d] hover:text-white"
                >
                  Início
                </button>
              )}
              <button
                type="button"
                onClick={signOutUser}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#1f3356] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-[#13223d] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t.common.signOut}
              </button>
            </div>
          ) : (
            <div className="flex w-full gap-1.5">
              <button
                type="button"
                onClick={signIn}
                className="flex-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-500"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onOpenOpeningScreen) onOpenOpeningScreen();
                  else exitSandbox();
                  setMobileOpen(false);
                }}
                className="rounded-lg border border-[#1f3356] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-[#13223d]"
              >
                Início
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-[#070D19] dark:bg-[#070D19] text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 no-print">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div className="flex-1 bg-black/60" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Clean Top Header */}
        <header className="no-print flex h-14 shrink-0 items-center justify-between border-b border-[#162440] bg-[#091122] px-4 lg:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg border border-[#1f3356] p-1.5 text-slate-300 hover:text-white"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
              <span className="hidden sm:inline whitespace-nowrap">SYGMA CYBERRISK</span>
              <span className="hidden sm:inline text-slate-600">/</span>
              <span className="font-display text-sm font-semibold text-white whitespace-nowrap truncate">
                {t.modules[activeModule]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (onOpenOpeningScreen) onOpenOpeningScreen();
                else exitSandbox();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-600/20 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-blue-600/35 hover:text-white whitespace-nowrap"
              title="Voltar sempre para a tela inicial"
            >
              <Home className="h-3.5 w-3.5 text-cyan-300" />
              <span>Início</span>
            </button>
            <button
              type="button"
              onClick={toggleExperienceMode}
              className={`hidden md:inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium whitespace-nowrap ${
                experienceMode === 'expert'
                  ? 'border-purple-500/40 bg-purple-500/15 text-purple-200'
                  : 'border-[#1f3356] bg-[#0c162b] text-slate-300 hover:text-white'
              }`}
              title="Alternar entre interface simplificada (Básico) e técnica (Especialista)"
            >
              {experienceMode === 'expert' ? 'Especialista' : 'Básico'}
            </button>
            {syncQueue.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  syncQueue.some((q) => q.status === 'conflict')
                    ? setActiveModule('admin')
                    : flushSyncQueue()
                }
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                  syncQueue.some((q) => q.status === 'conflict')
                    ? 'border-red-500/50 bg-red-500/15 text-red-200'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                }`}
              >
                {syncQueue.some((q) => q.status === 'conflict')
                  ? `${syncQueue.filter((q) => q.status === 'conflict').length} conflito(s) · Revisar`
                  : `${syncQueue.length} ${t.common.syncPending} · ${t.common.syncNow}`}
              </button>
            )}
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap"
              title="Abrir passo a passo introdutório para leigos"
            >
              <Compass className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Como Usar</span>
            </button>
            <PWAInstallButton />
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="rounded-lg border border-[#1f3356] bg-[#0c162b] px-2 py-1 text-[11px] font-medium text-slate-200 outline-none focus:border-cyan-400"
            >
              <option value="pt-BR">PT-BR</option>
              <option value="pt-PT">PT-PT</option>
              <option value="en">EN</option>
            </select>
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? t.common.lightMode : t.common.darkMode}
              className="rounded-lg border border-[#1f3356] bg-[#0c162b] p-1.5 text-slate-300 hover:text-cyan-300"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </header>

        {/* Demo/Sandbox transparency strip */}
        {(isSandbox || organization.demoMode) && (
          <div className="no-print flex items-center justify-between border-b border-cyan-500/20 bg-cyan-950/30 px-4 lg:px-6 py-1.5 text-[11px] text-cyan-200">
            <span>{isSandbox ? t.demoBanner : `${t.liveOrgBanner} · ${t.demoBanner}`}</span>
            {isSandbox && (
              <button type="button" onClick={signIn} className="font-semibold text-cyan-300 underline whitespace-nowrap ml-3">
                Ativar Nuvem + IA
              </button>
            )}
          </div>
        )}

        {errorBanner && (
          <div className="no-print flex items-center justify-between border-b border-red-500/30 bg-red-950/40 px-4 lg:px-6 py-2 text-xs text-red-200">
            <span>{errorBanner}</span>
            <button type="button" onClick={clearError} className="underline ml-3">
              Fechar
            </button>
          </div>
        )}

        <main className="flex-1 overflow-y-auto bg-[#070D19] px-4 py-5 lg:px-6 lg:py-6">
          {dataLoading ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              {t.common.loading}
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 rounded-lg border border-cyan-500/40 bg-[#0d1c36] px-4 py-2.5 text-xs font-medium text-cyan-100">
          {toast}
        </div>
      )}

      <OfflineIndicator pendingCount={syncQueue.length} />
      <GettingStartedModal open={guideOpen} onClose={handleCloseGuide} />
    </div>
  );
};
