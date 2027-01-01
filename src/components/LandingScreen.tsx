import React from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Flame,
  Gauge,
  Globe2,
  GraduationCap,
  Mail,
  MessageCircle,
  Network,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from './BrandMark';
import { PWAInstallButton } from './PWAInstall';
import { useApp } from '../context/AppContext';
import { TRANSLATIONS } from '../i18n/translations';
import { SYGMA_CONTACTS } from '../data/citizenCourse';
import type { Locale, ModuleId } from '../types/domain';

const OFFICIAL_ARTWORK_URL = '/assets/aistudio/Ecr__Futurista_de_Ciberseguran_a_SYGMA_0ed1446d.png';

const QUICK_ACCESS_MODULES: {
  id: ModuleId;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'academy', label: 'Curso Prático (24 Cap.)', desc: 'Sem precisar do livro', icon: GraduationCap },
  { id: 'manual', label: 'Manual & PDFs', desc: 'Apostila & links grátis', icon: BookOpen },
  { id: 'simulator', label: 'Simulador de Golpes', desc: '10 cenários práticos', icon: Flame },
  { id: 'risks', label: 'Riscos & Ativos', desc: 'Matriz 5×5 & ALE/SLE', icon: ShieldAlert },
  { id: 'audit', label: 'Auditoria & Conformidade', desc: 'Checklists & maturidade', icon: ClipboardCheck },
  { id: 'continuity', label: 'Continuidade & DRP', desc: 'Backup & plano B', icon: RefreshCw },
  { id: 'twin', label: 'Gêmeo Digital', desc: 'Mapa de dependências', icon: Network },
  { id: 'copi', label: 'Índice COPI', desc: 'Nota em 5 dimensões', icon: Gauge },
];

export const LandingScreen: React.FC = () => {
  const { signIn, enterSandbox, locale, setLocale, errorBanner, clearError } = useApp();
  const t = TRANSLATIONS[locale];

  return (
    <div className="min-h-screen bg-[#070D19] text-slate-100 cyber-grid flex flex-col">
      {/* Clean 3-zone top bar */}
      <header className="border-b border-[#162440] bg-[#070D19]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="rounded-lg border border-[#1f3356] bg-[#0b1324] px-2.5 py-1.5 text-xs font-medium text-slate-200 outline-none focus:border-cyan-400"
            >
              <option value="pt-BR">PT-BR</option>
              <option value="pt-PT">PT-PT</option>
              <option value="en">EN</option>
            </select>
            <PWAInstallButton />
            <button
              type="button"
              onClick={signIn}
              className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              {t.signInGoogle}
            </button>
          </div>
        </div>
      </header>

      {/* Main split hero */}
      <main className="mx-auto flex flex-1 w-full max-w-7xl flex-col gap-10 px-6 py-10 lg:py-12">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10">
          <div className="w-full lg:max-w-lg">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-medium uppercase tracking-wider text-cyan-400">
              <Globe2 className="h-3.5 w-3.5" />
              <span>BR (LGPD · ANPD · PNSIC) · PT / UE (RGPD · NIS2)</span>
            </div>

            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl">
              Segurança Digital Prática para Cidadãos e Pequenas Empresas
            </h1>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300">
              Treinamento completo em linguagem simples — com <strong>24 módulos resumidos</strong>, imagens,
              ferramentas 100% gratuitas, simulador de golpes e apostilas em PDF para imprimir. Não é preciso ser
              especialista nem ter o livro físico.
            </p>

            {errorBanner && (
              <div className="mt-5 flex items-center justify-between rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">
                <span>{errorBanner}</span>
                <button type="button" onClick={clearError} className="ml-3 text-red-300 underline">
                  OK
                </button>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => enterSandbox('academy')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                <GraduationCap className="h-4 w-4" />
                Começar Curso Agora
              </button>
              <button
                type="button"
                onClick={() => enterSandbox('manual')}
                className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-5 py-3 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                Manual & PDFs
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={signIn}
                className="inline-flex items-center gap-2 rounded-lg border border-[#1f3356] bg-[#0b1324] px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-400/60"
              >
                <ShieldCheck className="h-4 w-4 text-cyan-400" />
                {t.signInGoogle}
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-6 border-t border-[#162440] pt-5">
              <div>
                <div className="font-mono text-2xl font-bold text-white num">13</div>
                <div className="mt-1 text-xs text-slate-400">Módulos + COPI</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-cyan-400 num">24</div>
                <div className="mt-1 text-xs text-slate-400">Capítulos & quizzes</div>
              </div>
              <div>
                <div className="font-mono text-2xl font-bold text-white num">10</div>
                <div className="mt-1 text-xs text-slate-400">Simulações tabletop</div>
              </div>
            </div>
          </div>

          {/* Official SYGMA Brand Artwork */}
          <div className="w-full lg:flex-1 max-w-2xl">
            <button
              type="button"
              onClick={() => enterSandbox('academy')}
              className="group block w-full overflow-hidden rounded-2xl border border-[#1a2f52] bg-[#091224] text-left transition hover:border-cyan-400/70"
              aria-label="Abrir tela interativa do curso SYGMA CYBERRISK AI"
            >
              <img
                src={OFFICIAL_ARTWORK_URL}
                alt="SYGMA CYBERRISK AI — Intelligent Cybersecurity, Training & Risk Management Platform"
                className="w-full h-auto object-cover block transition group-hover:scale-[1.01]"
              />
            </button>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 px-1">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
                Clique na imagem para abrir o curso interativo (passo a passo para leigos)
              </span>
              <span>24 Módulos + 8 Agentes IA</span>
            </div>
          </div>
        </div>

        {/* Direct Quick-Access Module Links */}
        <section className="border-t border-[#162440] pt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400">
              Acesso Rápido aos Módulos (Demonstração Interativa)
            </h2>
            <span className="text-[11px] text-slate-500">Clique para abrir diretamente</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {QUICK_ACCESS_MODULES.map(({ id, label, desc, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => enterSandbox(id)}
                className="group rounded-xl border border-[#162440] bg-[#0b1324] p-3 text-left transition hover:border-cyan-500/50 hover:bg-[#0f1d36]"
              >
                <Icon className="h-4 w-4 text-cyan-400 mb-2" />
                <div className="text-xs font-semibold text-white group-hover:text-cyan-200 leading-tight">
                  {label}
                </div>
                <div className="mt-1 text-[10px] text-slate-400 leading-snug">{desc}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Official SYGMA AIS Footer */}
        <footer className="border-t border-[#162440] pt-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-400">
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
    </div>
  );
};
