import type { Locale, ModuleId } from '../types/domain';

export interface TranslationPack {
  appTagline: string;
  signInGoogle: string;
  demoBanner: string;
  liveOrgBanner: string;
  navGroups: {
    intelligence: string;
    training: string;
    governance: string;
    resilience: string;
    platform: string;
  };
  modules: Record<ModuleId, string>;
  common: {
    search: string;
    add: string;
    save: string;
    cancel: string;
    delete: string;
    exportPdf: string;
    exportCsv: string;
    seedDemo: string;
    demoDataBadge: string;
    loading: string;
    emptyTitle: string;
    signOut: string;
    offline: string;
    syncPending: string;
    syncNow: string;
    lightMode: string;
    darkMode: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationPack> = {
  'pt-BR': {
    appTagline: 'Plataforma Integrada de Treinamento, Risco Cibernético, Auditoria, Conformidade e Resiliência Empresarial',
    signInGoogle: 'Entrar com Google',
    demoBanner: 'Ambiente de Demonstração — Dados baseados nos estudos de caso do livro (2026)',
    liveOrgBanner: 'Organização Persistida em Nuvem',
    navGroups: {
      intelligence: 'Inteligência & Visão Executiva',
      training: 'Capacitação & Simulação',
      governance: 'Riscos, Auditoria & Conformidade',
      resilience: 'Resiliência & Operações',
      platform: 'IA & Administração',
    },
    modules: {
      executive: 'Painel Executivo',
      copi: 'Índice COPI',
      academy: 'Academia Cyber',
      cases: 'Casos Reais & Golpes',
      manual: 'Manual & PDFs',
      risks: 'Riscos & Ativos',
      audit: 'Auditoria & Maturidade',
      simulator: 'Simulador de Incidentes',
      continuity: 'Continuidade & DRP',
      twin: 'Gêmeo Digital',
      vulnerabilities: 'Vulnerabilidades',
      intel: 'Threat Intelligence',
      suppliers: 'Terceiros & Fornecedores',
      soc: 'SOC & Operações',
      assistant: 'Assistente IA & Base',
      admin: 'Administração',
    },
    common: {
      search: 'Buscar registros...',
      add: 'Novo Registro',
      save: 'Salvar',
      cancel: 'Cancelar',
      delete: 'Excluir',
      exportPdf: 'Exportar PDF',
      exportCsv: 'Exportar CSV',
      seedDemo: 'Carregar Caso Demo',
      demoDataBadge: 'DEMO',
      loading: 'Carregando dados...',
      emptyTitle: 'Nenhum registro encontrado',
      signOut: 'Sair',
      offline: 'Modo Offline — Fila local ativa',
      syncPending: 'pendente(s)',
      syncNow: 'Sincronizar',
      lightMode: 'Tema Claro',
      darkMode: 'Tema Escuro',
    },
  },
  'pt-PT': {
    appTagline: 'Plataforma Integrada de Formação, Risco Cibernético, Auditoria, Conformidade e Resiliência Empresarial',
    signInGoogle: 'Iniciar sessão com Google',
    demoBanner: 'Ambiente de Demonstração — Dados baseados nos casos de estudo do livro (2026)',
    liveOrgBanner: 'Organização Persistida na Cloud',
    navGroups: {
      intelligence: 'Inteligência & Visão Executiva',
      training: 'Formação & Simulação',
      governance: 'Riscos, Auditoria & Conformidade',
      resilience: 'Resiliência & Operações',
      platform: 'IA & Administração',
    },
    modules: {
      executive: 'Painel Executivo',
      copi: 'Índice COPI',
      academy: 'Academia Cyber',
      cases: 'Casos Reais & Burlas',
      manual: 'Manual & PDFs',
      risks: 'Riscos & Ativos',
      audit: 'Auditoria & Maturidade',
      simulator: 'Simulador de Incidentes',
      continuity: 'Continuidade & DRP',
      twin: 'Gémeo Digital',
      vulnerabilities: 'Vulnerabilidades',
      intel: 'Threat Intelligence',
      suppliers: 'Terceiros & Fornecedores',
      soc: 'SOC & Operações',
      assistant: 'Assistente IA & Base',
      admin: 'Administração',
    },
    common: {
      search: 'Pesquisar registos...',
      add: 'Novo Registo',
      save: 'Guardar',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      exportPdf: 'Exportar PDF',
      exportCsv: 'Exportar CSV',
      seedDemo: 'Carregar Caso Demo',
      demoDataBadge: 'DEMO',
      loading: 'A carregar dados...',
      emptyTitle: 'Sem registos encontrados',
      signOut: 'Terminar sessão',
      offline: 'Modo Offline — Fila local ativa',
      syncPending: 'pendente(s)',
      syncNow: 'Sincronizar',
      lightMode: 'Tema Claro',
      darkMode: 'Tema Escuro',
    },
  },
  en: {
    appTagline: 'Enterprise Cybersecurity Training, Risk Assessment, Audit, Compliance & Resilience Platform',
    signInGoogle: 'Sign in with Google',
    demoBanner: 'Demonstration Workspace — Seeded from the 2026 reference textbook cases',
    liveOrgBanner: 'Cloud-Persisted Organization',
    navGroups: {
      intelligence: 'Executive Intelligence',
      training: 'Training & Simulation',
      governance: 'Risk, Audit & Compliance',
      resilience: 'Resilience & Operations',
      platform: 'AI & Administration',
    },
    modules: {
      executive: 'Executive Dashboard',
      copi: 'COPI Index',
      academy: 'Cyber Academy',
      cases: 'Real Cases & Scams',
      manual: 'User Manual & PDFs',
      risks: 'Risks & Assets',
      audit: 'Audit & Maturity',
      simulator: 'Incident Simulator',
      continuity: 'Continuity & DRP',
      twin: 'Digital Twin',
      vulnerabilities: 'Vulnerabilities',
      intel: 'Threat Intelligence',
      suppliers: 'Third-Party Risk',
      soc: 'SOC & Operations',
      assistant: 'AI Assistant & RAG',
      admin: 'Administration',
    },
    common: {
      search: 'Search records...',
      add: 'New Record',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      exportPdf: 'Export PDF',
      exportCsv: 'Export CSV',
      seedDemo: 'Load Demo Case',
      demoDataBadge: 'DEMO',
      loading: 'Loading data...',
      emptyTitle: 'No records found',
      signOut: 'Sign out',
      offline: 'Offline Mode — Local queue active',
      syncPending: 'pending',
      syncNow: 'Sync Now',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
    },
  },
};
