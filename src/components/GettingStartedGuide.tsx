import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Database,
  Flame,
  Gauge,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  MousePointerClick,
  Network,
  Newspaper,
  Radar,
  RefreshCw,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SYGMA_CONTACTS } from '../data/citizenCourse';
import type { ModuleId } from '../types/domain';

interface ModuleGuideItem {
  id: ModuleId;
  group: string;
  name: string;
  plainPurpose: string;
  whenToUse: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const MODULE_GUIDE_ITEMS: ModuleGuideItem[] = [
  {
    id: 'academy',
    group: 'Comece por Aqui',
    name: 'Academia Cyber (Curso)',
    plainPurpose: 'Curso completo com os 24 módulos explicados em português simples, exemplos do dia a dia, lista de tarefas, links gratuitos e prova de verificação.',
    whenToUse: 'Use primeiro se você quer aprender a se proteger sem precisar ser técnico nem ter o livro físico.',
    icon: GraduationCap,
  },
  {
    id: 'cases',
    group: 'Comece por Aqui',
    name: 'Casos Reais & Golpes',
    plainPurpose: '10 exemplos ilustrados (5 para cidadãos e 5 para PMEs) mostrando o perigo e como resolver, além de 7 grandes ataques globais recentes com fontes oficiais.',
    whenToUse: 'Use para reconhecer na hora como os golpes reais funcionam no dia a dia.',
    icon: Newspaper,
  },
  {
    id: 'manual',
    group: 'Comece por Aqui',
    name: 'Manual & PDFs',
    plainPurpose: 'Este guia de uso, central para baixar e imprimir apostilas em PDF, Cartilha de Emergência contra golpes e diretório de 20 ferramentas 100% gratuitas.',
    whenToUse: 'Use sempre que quiser imprimir material, consultar um link grátis ou agir rápido em caso de golpe.',
    icon: BookOpen,
  },
  {
    id: 'simulator',
    group: 'Comece por Aqui',
    name: 'Simulador de Incidentes',
    plainPurpose: '10 situações parecidas com a vida real (golpe Pix, vírus que trava arquivos, vazamento de senha) para você escolher o que faria — sem risco nenhum.',
    whenToUse: 'Use depois de ler alguns capítulos para treinar decisões com calma.',
    icon: Flame,
  },
  {
    id: 'executive',
    group: 'Visão Geral',
    name: 'Painel Executivo',
    plainPurpose: 'Tela resumo com gráficos simples mostrando o andamento do curso, riscos da empresa e alertas principais em um só lugar.',
    whenToUse: 'Ideal para donos de pequenas empresas verem como está a proteção geral.',
    icon: LayoutDashboard,
  },
  {
    id: 'copi',
    group: 'Visão Geral',
    name: 'Índice COPI',
    plainPurpose: 'Dá uma nota de 0 a 100 para a segurança da sua organização em 5 áreas (Conhecimento, Governança, Riscos, Resiliência e Melhoria Contínua).',
    whenToUse: 'Use para medir sua evolução hoje e comparar daqui a 3 ou 6 meses.',
    icon: Gauge,
  },
  {
    id: 'risks',
    group: 'Organizar a Empresa',
    name: 'Riscos & Ativos',
    plainPurpose: 'Permite anotar o que é mais valioso na empresa (ex.: computador do caixa, lista de clientes) e o tamanho do perigo em uma tabela colorida 5×5.',
    whenToUse: 'Quando você quiser decidir o que proteger primeiro sem gastar dinheiro à toa.',
    icon: ShieldAlert,
  },
  {
    id: 'audit',
    group: 'Organizar a Empresa',
    name: 'Auditoria & Maturidade',
    plainPurpose: 'Listas de checagem (checklists) sobre boas práticas e leis de privacidade (LGPD no Brasil / RGPD na Europa), com espaço para anotar provas.',
    whenToUse: 'Quando sua empresa precisar conferir se está seguindo as regras básicas.',
    icon: ClipboardCheck,
  },
  {
    id: 'vulnerabilities',
    group: 'Organizar a Empresa',
    name: 'Vulnerabilidades',
    plainPurpose: 'Caderno para anotar falhas ou programas desatualizados que precisam ser consertados, indicando o que é mais urgente.',
    whenToUse: 'Para pequenas equipes de TI ou consultores acompanharem correções.',
    icon: Database,
  },
  {
    id: 'intel',
    group: 'Organizar a Empresa',
    name: 'Threat Intelligence',
    plainPurpose: 'Consulta fontes oficiais gratuitas (CISA KEV, NVD e FIRST EPSS) com data de atualização e compara com os equipamentos cadastrados.',
    whenToUse: 'Para saber se alguma falha recém-divulgada afeta algo que sua empresa usa.',
    icon: Radar,
  },
  {
    id: 'suppliers',
    group: 'Organizar a Empresa',
    name: 'Terceiros & Fornecedores',
    plainPurpose: 'Lista das empresas externas que prestam serviço (contador, internet, sistema de notas) e o cuidado que cada uma tem com seus dados.',
    whenToUse: 'Sempre que contratar um serviço externo que acessa dados de clientes.',
    icon: Building2,
  },
  {
    id: 'continuity',
    group: 'Plano B & Emergências',
    name: 'Continuidade & DRP',
    plainPurpose: 'Ajuda a montar seu “Plano B”: o que fazer se faltar luz, cair a internet ou travar o computador principal, além da rotina de backup.',
    whenToUse: 'Para garantir que sua casa ou loja não fique parada num imprevisto.',
    icon: RefreshCw,
  },
  {
    id: 'twin',
    group: 'Plano B & Emergências',
    name: 'Gêmeo Digital',
    plainPurpose: 'Mapa visual em blocos e linhas mostrando o que depende do quê (por exemplo: se a internet cair, o que para junto?).',
    whenToUse: 'Para entender visualmente os pontos mais frágeis do seu negócio.',
    icon: Network,
  },
  {
    id: 'soc',
    group: 'Plano B & Emergências',
    name: 'SOC & Operações',
    plainPurpose: 'Painel de monitoramento para registrar eventos estranhos, acessos fora de hora e acompanhar o tempo de reação.',
    whenToUse: 'Mais usado por técnicos e consultores acompanhando empresas.',
    icon: Activity,
  },
  {
    id: 'assistant',
    group: 'Ajuda & Ajustes',
    name: 'Assistente IA & Base',
    plainPurpose: 'Chat educativo onde você pode tirar dúvidas em português simples com 8 especialistas virtuais baseados no conteúdo do curso.',
    whenToUse: 'Sempre que ficar com dúvida sobre um termo ou situação (requer login Google).',
    icon: Bot,
  },
  {
    id: 'admin',
    group: 'Ajuda & Ajustes',
    name: 'Administração',
    plainPurpose: 'Configuração da empresa/turma, idiomas, quais módulos ficam visíveis e sincronização offline segura.',
    whenToUse: 'Para professores, administradores e consultores SYGMA.',
    icon: Settings,
  },
];

interface GettingStartedModalProps {
  open: boolean;
  onClose: (dontShowAgain?: boolean) => void;
  onNavigateModule?: (id: ModuleId) => void;
}

export const GettingStartedModal: React.FC<GettingStartedModalProps> = ({ open, onClose, onNavigateModule }) => {
  const { setActiveModule } = useApp();
  const [step, setStep] = useState(0);

  if (!open) return null;

  const totalSteps = 5;

  const goToModule = (id: ModuleId) => {
    if (onNavigateModule) {
      onNavigateModule(id);
    } else {
      setActiveModule(id);
    }
    onClose(true);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Como usar este aplicativo passo a passo"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#0b1324] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#162440] bg-[#080f1f] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-500/40">
              <Compass className="h-4 w-4 text-cyan-400" />
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-bold text-white">
                Como Usar Este Aplicativo — Passo a Passo para Leigos
              </h2>
              <p className="text-[11px] text-slate-400">
                Passo {step + 1} de {totalSteps} · {SYGMA_CONTACTS.shortName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onClose(true)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-[#13223d] hover:text-white"
            aria-label="Fechar guia"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Progress Dots */}
        <div className="flex gap-1.5 px-5 pt-3">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setStep(i)}
              className={`h-1.5 flex-1 rounded-full transition ${
                i === step ? 'bg-cyan-400' : i < step ? 'bg-blue-600' : 'bg-[#1a2c4b]'
              }`}
              aria-label={`Ir para passo ${i + 1}`}
            />
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {step === 0 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-4">
                <h3 className="font-display text-lg font-bold text-white">
                  1. Bem-vindo! Você NÃO precisa ser especialista em informática.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  O <strong>SYGMA CYBERRISK AI</strong> foi criado para ensinar <strong>cidadãos comuns, famílias e donos de pequenas empresas</strong> a se protegerem contra golpes de Pix, WhatsApp clonado, links falsos, senhas vazadas e perda de arquivos.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5 space-y-1.5">
                  <div className="font-mono text-[10px] font-bold text-cyan-400">REGRA 1</div>
                  <div className="font-semibold text-white">Tudo já está aqui dentro</div>
                  <p className="text-slate-300 leading-snug">
                    O curso tem <strong>24 capítulos completos</strong> explicados em linguagem simples. Você não precisa comprar nem abrir o livro físico.
                  </p>
                </div>
                <div className="rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5 space-y-1.5">
                  <div className="font-mono text-[10px] font-bold text-emerald-400">REGRA 2</div>
                  <div className="font-semibold text-white">Nada que você clicar estraga nada</div>
                  <p className="text-slate-300 leading-snug">
                    Este é um ambiente seguro de estudo e simulação. Fique à vontade para explorar botões, quizzes e simuladores.
                  </p>
                </div>
                <div className="rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5 space-y-1.5">
                  <div className="font-mono text-[10px] font-bold text-amber-400">REGRA 3</div>
                  <div className="font-semibold text-white">Sem custos ocultos</div>
                  <p className="text-slate-300 leading-snug">
                    Todas as ferramentas externas indicadas no curso (cofre de senhas, verificador de links e cartilhas) são <strong>100% gratuitas</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-white">
                2. Como Navegar na Tela (Onde Clicar?)
              </h3>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-start gap-3 rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5">
                  <MousePointerClick className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-white text-sm">Menu Lateral Esquerdo (ou botão ☰ no celular)</div>
                    <p className="mt-1 text-slate-300 leading-relaxed">
                      É onde ficam todos os módulos do aplicativo. No celular, toque no ícone de <strong>três tracinhos (☰)</strong> no canto superior esquerdo para abrir ou fechar o menu.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5">
                  <HelpCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-white text-sm">Barra Superior (Topo da Tela)</div>
                    <p className="mt-1 text-slate-300 leading-relaxed">
                      No topo você sempre vê: em qual módulo está, o botão <strong>“Como Usar”</strong> (para reabrir este passo a passo quando quiser), o seletor de <strong>idioma</strong> (PT-BR, PT-PT ou EN) e o botão de <strong>Sol/Lua</strong> para mudar entre tela escura ou clara.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5">
                  <CheckCircle2 className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-white text-sm">Modo Demonstração × Entrar com Google</div>
                    <p className="mt-1 text-slate-300 leading-relaxed">
                      No modo Demonstração você pode ler todo o curso e testar tudo agora. Se clicar em <strong>“Entrar com Google”</strong>, seu progresso, notas e certificados ficam salvos na sua conta em qualquer celular ou computador.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-white">
                3. Para Que Serve Cada Item do Menu? (Parte 1 — Essenciais)
              </h3>
              <p className="text-xs text-slate-400">
                Clique em “Abrir” se quiser ir direto para qualquer módulo.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {MODULE_GUIDE_ITEMS.slice(0, 6).map(({ id, name, plainPurpose, whenToUse, icon: Icon }) => (
                  <div key={id} className="rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{name}</span>
                      </div>
                      <p className="mt-1.5 text-[11.5px] leading-snug text-slate-200">{plainPurpose}</p>
                      <p className="mt-1 text-[10.5px] text-slate-400">
                        <strong className="text-slate-300">Quando usar:</strong> {whenToUse}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToModule(id)}
                      className="self-start text-[11px] font-semibold text-cyan-400 hover:underline"
                    >
                      Abrir {name} →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-white">
                4. Para Que Serve Cada Item do Menu? (Parte 2 — Avançados & Apoio)
              </h3>
              <p className="text-xs text-slate-400">
                Estes módulos são opcionais para cidadãos comuns e muito úteis para donos de pequenas empresas e técnicos.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {MODULE_GUIDE_ITEMS.slice(6).map(({ id, name, plainPurpose, icon: Icon }) => (
                  <div key={id} className="rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3 flex items-start gap-2.5">
                    <Icon className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white truncate">{name}</span>
                        <button
                          type="button"
                          onClick={() => goToModule(id)}
                          className="text-[10.5px] font-medium text-cyan-400 hover:underline shrink-0"
                        >
                          Abrir
                        </button>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-300">{plainPurpose}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-white">
                5. Por Onde Começar Agora? (Seu Roteiro Ideal)
              </h3>
              <ol className="space-y-2.5 text-xs text-slate-200">
                <li className="flex items-start gap-3 rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 font-mono text-xs font-bold text-white">1</span>
                  <div>
                    <div className="font-semibold text-white">Abra a “Academia Cyber” (Curso Prático)</div>
                    <p className="mt-0.5 text-slate-300">Na tela de abertura do aplicativo você pode clicar nos ícones da própria imagem ou entrar nos 24 capítulos. Leia o texto básico primeiro — <strong>todas as respostas das perguntas estão explicadas dentro do texto de cada aula!</strong></p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 font-mono text-xs font-bold text-white">2</span>
                  <div>
                    <div className="font-semibold text-white">Marque seu Checklist e responda o Quiz no final da aula</div>
                    <p className="mt-0.5 text-slate-300">Cada capítulo tem tarefas simples para fazer hoje (ex.: ligar verificação em 2 etapas) e perguntas para fixar o conteúdo.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 rounded-xl border border-[#1a2c4b] bg-[#080f1f] p-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 font-mono text-xs font-bold text-white">3</span>
                  <div>
                    <div className="font-semibold text-white">Baixe a Apostila e a Cartilha de Emergência em PDF</div>
                    <p className="mt-0.5 text-slate-300">No menu <strong>Manual & PDFs</strong>, imprima o material para deixar guardado em casa ou perto do caixa da loja.</p>
                  </div>
                </li>
              </ol>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => goToModule('academy')}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <GraduationCap className="h-4 w-4" />
                  Ir para o Curso Agora
                </button>
                <button
                  type="button"
                  onClick={() => goToModule('manual')}
                  className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
                >
                  <BookOpen className="h-4 w-4" />
                  Abrir Manual & PDFs
                </button>
                <button
                  type="button"
                  onClick={() => goToModule('simulator')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#1f3356] bg-[#080f1f] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400"
                >
                  <Flame className="h-4 w-4 text-amber-400" />
                  Testar Simulador
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between border-t border-[#162440] bg-[#080f1f] px-5 py-3.5">
          <button
            type="button"
            onClick={() => onClose(true)}
            className="text-xs text-slate-400 hover:text-white"
          >
            Pular guia
          </button>
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1f3356] px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-[#13223d]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Anterior
              </button>
            )}
            {step < totalSteps - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Próximo
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onClose(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Entendi, começar!
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
