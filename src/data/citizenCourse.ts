export interface FreeToolLink {
  name: string;
  url: string;
  description: string;
  category:
    | 'Senhas & 2FA'
    | 'Links & Arquivos'
    | 'Vazamentos & Privacidade'
    | 'Backup & Proteção'
    | 'Wi-Fi & Navegação'
    | 'Oficiais & Guias Gratuitos';
  isFree: true;
  region?: 'Global' | 'Brasil' | 'Portugal / UE';
}

export interface CitizenLessonSection {
  heading: string;
  body: string;
}

export interface CitizenChapterLesson {
  chapter: number;
  part: 1 | 2 | 3 | 4 | 5;
  simpleTitle: string;
  readTimeMin: number;
  plainSummary: string;
  detailedSections: CitizenLessonSection[];
  quizStudyPoints: string[];
  everydayExample: string;
  keyTakeaways: string[];
  actionChecklist: string[];
  freeTools: { name: string; url: string; note: string }[];
}

export interface EmergencyGuide {
  id: string;
  title: string;
  urgency: 'IMEDIATA' | 'ALTA';
  summary: string;
  steps: string[];
  officialLink?: { label: string; url: string };
}

export const SYGMA_CONTACTS = {
  company: 'SYGMA AIS (Artificial Intelligence Systems)',
  shortName: 'SYGMA AIS',
  email: 'geral@sygmasms.com',
  whatsappBrLabel: 'Brasil & LATAM',
  whatsappBr: '0055 12 97811-9932',
  whatsappBrLink: 'https://wa.me/5512978119932',
  whatsappEuLabel: 'Europa & África',
  whatsappEu: '+351 91506-1887',
  whatsappEuLink: 'https://wa.me/351915061887',
  mission:
    'Capacitação prática em segurança digital, proteção contra golpes e continuidade de negócios para cidadãos comuns e pequenas empresas.',
};

export const PART_ILLUSTRATIONS: Record<1 | 2 | 3 | 4 | 5, { src: string; caption: string }> = {
  1: {
    src: '/src/assets/images/curso_parte1_fundamentos_1798807170156.jpg',
    caption: 'Parte I — Protegendo suas contas, senhas, celular e dados pessoais no dia a dia',
  },
  2: {
    src: '/src/assets/images/curso_parte2_redes_casa_1798807168182.jpg',
    caption: 'Parte II — Wi-Fi seguro em casa ou na loja, equipamentos separados e nuvem protegida',
  },
  3: {
    src: '/src/assets/images/curso_parte3_golpes_backup_1798807170192.jpg',
    caption: 'Parte III — Bloqueando golpes, links falsos e mantendo cópias de segurança confiáveis',
  },
  4: {
    src: '/src/assets/images/curso_parte4_resposta_emergencia_1798807170183.jpg',
    caption: 'Parte IV — Como agir com calma se algo der errado, guardar provas e recuperar o negócio',
  },
  5: {
    src: '/src/assets/images/curso_parte5_ia_futuro_1798807170093.jpg',
    caption: 'Parte V — Uso seguro de Inteligência Artificial, golpes com voz falsa e plano simples de proteção',
  },
};

export const FREE_TOOLS_DIRECTORY: FreeToolLink[] = [
  {
    name: 'Bitwarden',
    url: 'https://bitwarden.com/',
    description: 'Cofre gratuito e confiável para guardar todas as suas senhas sem precisar decorá-las ou anotar em papel.',
    category: 'Senhas & 2FA',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'KeePassXC',
    url: 'https://keepassxc.org/',
    description: 'Cofre de senhas 100% gratuito e offline (fica salvo apenas no seu computador, sem depender de nuvem).',
    category: 'Senhas & 2FA',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'Google Authenticator / Aegis (2FA)',
    url: 'https://2fa.directory/',
    description: 'Diretório gratuito que mostra passo a passo como ativar verificação em 2 etapas em centenas de sites e bancos.',
    category: 'Senhas & 2FA',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'How Secure Is My Password',
    url: 'https://www.security.org/how-secure-is-my-password/',
    description: 'Teste com uma senha parecida (nunca a real!) quanto tempo um computador levaria para descobri-la.',
    category: 'Senhas & 2FA',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'Have I Been Pwned',
    url: 'https://haveibeenpwned.com/',
    description: 'Digite seu e-mail para descobrir gratuitamente se seus dados já apareceram em algum vazamento conhecido.',
    category: 'Vazamentos & Privacidade',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'VirusTotal',
    url: 'https://www.virustotal.com/',
    description: 'Envie um arquivo suspeito ou cole um link antes de clicar: dezenas de antivírus analisam de graça na hora.',
    category: 'Links & Arquivos',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'URLScan.io',
    url: 'https://urlscan.io/',
    description: 'Abre um site suspeito em um ambiente isolado e mostra uma foto da página para você ver se é golpe sem se arriscar.',
    category: 'Links & Arquivos',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'No More Ransom',
    url: 'https://www.nomoreransom.org/pt/',
    description: 'Projeto oficial gratuito da Europol e polícias globais com ferramentas para tentar recuperar arquivos travados por vírus.',
    category: 'Backup & Proteção',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'VeraCrypt',
    url: 'https://www.veracrypt.fr/',
    description: 'Programa gratuito para proteger com senha pen drives e HDs externos com documentos importantes da empresa.',
    category: 'Backup & Proteção',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'Signal',
    url: 'https://signal.org/',
    description: 'Aplicativo de mensagens gratuito focado em privacidade, com proteção forte de ponta a ponta.',
    category: 'Vazamentos & Privacidade',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'Cloudflare 1.1.1.1 (DNS Seguro)',
    url: 'https://one.one.one.one/',
    description: 'Deixa sua navegação mais segura e rápida; use 1.1.1.2 para bloquear automaticamente muitos sites maliciosos.',
    category: 'Wi-Fi & Navegação',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'NextDNS (Plano Gratuito)',
    url: 'https://nextdns.io/',
    description: 'Filtro gratuito contra golpes, sites falsos e rastreadores para celular, computador e roteador de casa/loja.',
    category: 'Wi-Fi & Navegação',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'Cartilha de Segurança — CERT.br',
    url: 'https://cartilha.cert.br/',
    description: 'O guia oficial e totalmente gratuito em português sobre golpes na internet, senhas, WhatsApp e redes sociais.',
    category: 'Oficiais & Guias Gratuitos',
    isFree: true,
    region: 'Brasil',
  },
  {
    name: 'ANPD — Autoridade Nacional (LGPD)',
    url: 'https://www.gov.br/anpd/pt-br',
    description: 'Portal oficial no Brasil para cidadãos e pequenas empresas entenderem seus direitos e deveres na proteção de dados.',
    category: 'Oficiais & Guias Gratuitos',
    isFree: true,
    region: 'Brasil',
  },
  {
    name: 'CNCS — Centro Nacional de Cibersegurança',
    url: 'https://www.cncs.gov.pt/',
    description: 'Portal oficial em Portugal com alertas, cursos gratuitos (Cidadão Ciberseguro) e boas práticas para PMEs.',
    category: 'Oficiais & Guias Gratuitos',
    isFree: true,
    region: 'Portugal / UE',
  },
  {
    name: 'CNPD — Comissão de Proteção de Dados (RGPD)',
    url: 'https://www.cnpd.pt/',
    description: 'Orientações oficiais em Portugal sobre privacidade, direitos do cidadão e obrigações do RGPD.',
    category: 'Oficiais & Guias Gratuitos',
    isFree: true,
    region: 'Portugal / UE',
  },
  {
    name: 'CISA — Guia Para Pequenos Negócios',
    url: 'https://www.cisa.gov/secure-our-world',
    description: 'Campanha educativa gratuita com 4 hábitos essenciais: senhas fortes, 2FA, detectar phishing e atualizar sistemas.',
    category: 'Oficiais & Guias Gratuitos',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'Privacy Guides',
    url: 'https://www.privacyguides.org/',
    description: 'Recomendações independentes e gratuitas de navegadores, e-mails, antivírus e ferramentas que respeitam sua privacidade.',
    category: 'Vazamentos & Privacidade',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'Google Verificação de Segurança',
    url: 'https://myaccount.google.com/security-checkup',
    description: 'Revisão gratuita em 2 minutos de quais aparelhos e aplicativos têm acesso à sua conta Google.',
    category: 'Senhas & 2FA',
    isFree: true,
    region: 'Global',
  },
  {
    name: 'Registrato (Banco Central do Brasil)',
    url: 'https://www.bcb.gov.br/meubc/registrato',
    description: 'Consulte gratuitamente contas bancárias, chaves Pix e empréstimos abertos no seu CPF ou CNPJ.',
    category: 'Oficiais & Guias Gratuitos',
    isFree: true,
    region: 'Brasil',
  },
];

export const EMERGENCY_GUIDES: EmergencyGuide[] = [
  {
    id: 'pix-scam',
    title: 'Caí em um Golpe do Pix ou Transferência',
    urgency: 'IMEDIATA',
    summary: 'Os primeiros 30 minutos fazem toda a diferença para tentar bloquear o dinheiro.',
    steps: [
      'Ligue imediatamente para o seu banco pelo número oficial (verso do cartão) e peça o bloqueio cautelar / MED (Mecanismo Especial de Devolução).',
      'Tire prints das conversas, número do golpista, comprovante do Pix e chave usada (não apague nada!).',
      'Registre um Boletim de Ocorrência (pode ser online na Delegacia Virtual do seu estado ou PSP/GNR em Portugal).',
      'Consulte se houve abertura indevida de conta ou empréstimo no Registrato (Banco Central).',
    ],
    officialLink: { label: 'Registrato — Banco Central', url: 'https://www.bcb.gov.br/meubc/registrato' },
  },
  {
    id: 'whatsapp-clone',
    title: 'Clonaram ou Roubaram Meu WhatsApp',
    urgency: 'IMEDIATA',
    summary: 'Aja rápido para evitar que peçam dinheiro aos seus amigos, familiares e clientes.',
    steps: [
      'Avise imediatamente familiares, amigos e grupos da empresa (por ligação ou outro app) para NÃO fazerem Pix.',
      'Reinstale o WhatsApp e tente ativar seu número com o código recebido por SMS — isso derruba o invasor.',
      'Se pedirem PIN que você não criou, mande e-mail para support@whatsapp.com pedindo desativação temporária da conta.',
      'Assim que recuperar, ative a “Confirmação em duas etapas” em Configurações → Conta.',
    ],
    officialLink: { label: 'Cartilha WhatsApp — CERT.br', url: 'https://cartilha.cert.br/' },
  },
  {
    id: 'stolen-phone',
    title: 'Roubaram ou Perdi Meu Celular Desbloqueado',
    urgency: 'IMEDIATA',
    summary: 'Proteja bancos, e-mail e número de telefone em poucos minutos.',
    steps: [
      'De outro aparelho, use “Encontrar meu dispositivo” (Android) ou “Buscar iPhone” (Apple) para bloquear ou apagar o celular.',
      'Troque a senha do seu e-mail principal (Google/iCloud) primeiro — ele controla a recuperação de quase todas as outras contas.',
      'Ligue para sua operadora e bloqueie o chip (SIM) e também o IMEI do aparelho.',
      'Avise seus bancos para bloquear acesso pelo aparelho perdido e registre o ocorrido no programa Celular Seguro (Brasil) se cadastrado.',
    ],
    officialLink: { label: 'Verificação Google', url: 'https://myaccount.google.com/security-checkup' },
  },
  {
    id: 'ransomware',
    title: 'Meus Arquivos Foram Travados por Vírus (Ransomware)',
    urgency: 'ALTA',
    summary: 'Não pague resgate por impulso — pagar não garante a devolução e incentiva novos ataques.',
    steps: [
      'Desligue o computador da internet (tire o cabo de rede ou desligue o Wi-Fi) para o vírus não se espalhar para outras máquinas.',
      'Tire foto da tela de bloqueio com o celular para registro e possível perícia.',
      'Não formate o HD antes de verificar no site No More Ransom se existe uma ferramenta gratuita para destravar seus arquivos.',
      'Restaure seus dados a partir do backup externo/nuvem somente após limpar ou reinstalar o sistema.',
    ],
    officialLink: { label: 'No More Ransom (Gratuito)', url: 'https://www.nomoreransom.org/pt/' },
  },
  {
    id: 'leaked-password',
    title: 'Descobri Que Minha Senha ou E-mail Vazou',
    urgency: 'ALTA',
    summary: 'Contas repetem senhas em vários sites — quando um vaza, os bandidos testam em todos.',
    steps: [
      'Troque imediatamente a senha do e-mail principal e de qualquer site onde você usava a mesma senha.',
      'Crie senhas únicas e longas para cada serviço usando um cofre gratuito (ex.: Bitwarden).',
      'Ative a verificação em 2 etapas (2FA) no e-mail, banco, Instagram, WhatsApp e sistema da empresa.',
      'Verifique sessões abertas e desconecte computadores ou celulares que você não reconhece.',
    ],
    officialLink: { label: 'Have I Been Pwned', url: 'https://haveibeenpwned.com/' },
  },
  {
    id: 'phishing-click',
    title: 'Cliquei em um Link Suspeito ou Digitei Meus Dados',
    urgency: 'ALTA',
    summary: 'Se agiu rápido, ainda dá tempo de impedir o prejuízo.',
    steps: [
      'Se digitou sua senha em site falso, troque a senha verdadeira imediatamente (em outro aparelho ou aba limpa).',
      'Se informou dados de cartão de crédito, bloqueie o cartão pelo aplicativo do banco na mesma hora.',
      'Se baixou algum arquivo, não abra; passe o antivírus do computador e teste no VirusTotal se quiser confirmar.',
      'Ative 2FA e acompanhe o extrato bancário e alertas de login nos próximos dias.',
    ],
    officialLink: { label: 'VirusTotal (Gratuito)', url: 'https://www.virustotal.com/' },
  },
];

export const CITIZEN_LESSONS: Record<number, CitizenChapterLesson> = {
  1: {
    chapter: 1,
    part: 1,
    simpleTitle: 'O Que é Segurança Digital (e Por Que Ela Começa por Você)',
    readTimeMin: 8,
    plainSummary:
      'Segurança digital não é coisa só de especialista ou grande banco. É cuidar de 3 coisas simples: manter seus dados em segredo (Confidencialidade), garantir que ninguém altere seus arquivos ou boletos (Integridade) e manter tudo funcionando quando você precisa (Disponibilidade). A melhor proteção funciona em camadas — como trancar a porta, o portão e guardar objetos de valor num cofre.',
    detailedSections: [
      {
        heading: 'Defesa em Profundidade: nunca dependa de uma só tranca',
        body: 'Imagine sua casa com portão, câmera, porta reforçada e cofre. No mundo digital fazemos o mesmo: combinamos senha forte, código de 2ª etapa, antivírus atualizado, cópia de segurança e atenção redobrada antes de clicar em qualquer link. Se uma barreira falhar, a próxima ainda protege você.',
      },
      {
        heading: 'Zero Trust (Confiança Zero): sempre verificar antes de deixar entrar',
        body: 'Antigamente as empresas achavam que quem estava “dentro” da rede era confiável. Hoje o modelo Zero Trust (padrão NIST SP 800-207) ensina a nunca confiar automaticamente: toda tentativa de acesso é checada. Esse núcleo funciona com 3 peças simples: o PE (Policy Engine — Motor de Política), que decide se o acesso é permitido; o PA (Policy Administrator — Administrador de Política), que libera ou encerra a conexão; e o PEP (Policy Enforcement Point — Ponto de Aplicação de Política), que é a “cancela” que realmente abre ou bloqueia a passagem.',
      },
      {
        heading: 'Disponibilidade na prática: como medir se um sistema é confiável',
        body: 'Para saber quanto tempo um computador ou site fica no ar sem cair, usamos duas medidas simples: MTBF (tempo médio entre falhas — quanto tempo funciona bem) e MTTR (tempo médio para reparo — quanto tempo leva para consertar). A conta é: Disponibilidade A = MTBF ÷ (MTBF + MTTR). Exemplo real: se um sistema funciona por 720 horas seguidas e leva 4 horas para consertar, fazemos 720 ÷ (720 + 4) = 0,994475, ou seja, aproximadamente 99,45% de disponibilidade (cerca de 48,4 horas parado por ano).',
      },
    ],
    quizStudyPoints: [
      'No Zero Trust (NIST SP 800-207), os 3 componentes do núcleo de decisão e aplicação são: PE (Policy Engine), PA (Policy Administrator) e PEP (Policy Enforcement Point).',
      'Disponibilidade: A = MTBF / (MTBF + MTTR). Com MTBF = 720h e MTTR = 4h → 720 / 724 ≈ 99,45%.',
    ],
    everydayExample:
      'Um comerciante recebe um áudio falso no WhatsApp pedindo pagamento urgente para um fornecedor. Com uma regra simples (“sempre ligar para confirmar por voz”), ele evita o prejuízo antes mesmo de precisar de qualquer antivírus.',
    keyTakeaways: [
      'Segurança combina hábitos simples + ferramentas certas, não apenas programas caros.',
      'A maioria dos golpes explora pressa, medo ou curiosidade — desconfie de qualquer “urgência”.',
      'Defesa em camadas e Zero Trust garantem que ninguém entre sem verificação.',
    ],
    actionChecklist: [
      'Ative as atualizações automáticas do celular e do computador hoje.',
      'Combine com sua família ou equipe uma “palavra secreta” para confirmar pedidos de dinheiro urgentes.',
      'Leia o resumo de segurança básica da Cartilha CERT.br ou do CNCS Portugal.',
    ],
    freeTools: [
      { name: 'Cartilha CERT.br', url: 'https://cartilha.cert.br/', note: 'Guia gratuito completo em português.' },
      { name: 'CISA Secure Our World', url: 'https://www.cisa.gov/secure-our-world', note: '4 hábitos essenciais gratuitos.' },
    ],
  },
  2: {
    chapter: 2,
    part: 1,
    simpleTitle: 'Descobrindo O Que Você Tem de Mais Valioso (e Calculando o Risco)',
    readTimeMin: 8,
    plainSummary:
      'Antes de proteger, você precisa listar o que não pode perder: fotos de família, lista de clientes, planilhas financeiras, acesso ao banco, Instagram comercial e e-mail principal. Na segurança, “risco” é a chance de algo ruim acontecer multiplicada pelo estrago que isso causaria no seu bolso ou na sua rotina.',
    detailedSections: [
      {
        heading: 'Dando nota de importância ao que você quer proteger (Criticidade Ca)',
        body: 'Nem tudo na empresa ou em casa tem o mesmo peso. Para priorizar com justiça, a metodologia do curso usa uma nota ponderada de criticidade: Ca = 0,30·I + 0,25·D + 0,20·O + 0,15·L + 0,10·R. O que cada letra significa? I = Impacto no negócio (peso 0,30 ou 30% — é sempre o fator mais importante!); D = Disponibilidade (25%); O = Dependência operacional (20%); L = Requisitos legais (15%); e R = Complexidade de recuperação (10%).',
      },
      {
        heading: 'Como calcular o prejuízo estimado em dinheiro (SLE e ALE)',
        body: 'Duas fórmulas muito simples ajudam donos de pequenas empresas a decidir onde investir: (1) SLE (perda em um único incidente) = Valor do Ativo (AV) × Fator de Exposição (EF, ou seja, qual porcentagem seria perdida); (2) ALE (perda esperada por ano) = SLE × ARO (quantas vezes por ano esse problema costuma acontecer). Exemplo prático: se um equipamento vale R$ 200.000 (AV), um incidente estraga 40% dele (EF = 0,40) e isso acontece em média uma vez a cada 2 anos (ARO = 0,5/ano), então: SLE = 200.000 × 0,40 = R$ 80.000 por incidente, e ALE = 80.000 × 0,5 = R$ 40.000 por ano.',
      },
      {
        heading: 'Risco Inerente × Risco Residual',
        body: 'Risco inerente é o perigo “cru”, antes de você tomar qualquer cuidado. Depois que você cria senhas fortes, ativa backup e treina a equipe, o risco diminui — esse risco que sobra é chamado de risco residual.',
      },
    ],
    quizStudyPoints: [
      'Com AV = R$ 200.000, EF = 40% e ARO = 0,5/ano: SLE = 200.000 × 0,40 = R$ 80.000 e ALE = 80.000 × 0,5 = R$ 40.000/ano.',
      'Na fórmula Ca = 0,30I + 0,25D + 0,20O + 0,15L + 0,10R, o fator de maior peso é o Impacto no negócio (I), com 0,30 (30%).',
    ],
    everydayExample:
      'Se uma padaria perder o computador do caixa sem cópia das notas e do cadastro de entregas, ela para de vender. Listar onde estão os dados mais importantes mostra exatamente por onde começar a se proteger.',
    keyTakeaways: [
      'Priorize sempre o que traz maior impacto no negócio ou na vida da família.',
      'Ameaças vêm da internet (golpistas), de falhas físicas (roubo, falta de luz) e de erros humanos (apagar arquivo).',
      'Calcular SLE e ALE ajuda a perceber que prevenir custa muito menos do que consertar depois.',
    ],
    actionChecklist: [
      'Anote em um papel seguro seus 5 ativos mais importantes (ex.: e-mail, banco, WhatsApp, notas fiscais, fotos).',
      'Marque quais deles não têm nenhuma cópia de segurança hoje.',
      'Verifique se o seu e-mail já apareceu em algum vazamento de dados gratuito.',
    ],
    freeTools: [
      { name: 'Have I Been Pwned', url: 'https://haveibeenpwned.com/', note: 'Verifica vazamentos do seu e-mail.' },
    ],
  },
  3: {
    chapter: 3,
    part: 1,
    simpleTitle: 'Senhas Fortes, Cofre de Senhas e Verificação em 2 Etapas (2FA)',
    readTimeMin: 8,
    plainSummary:
      'Usar a mesma senha em tudo é como usar a mesma chave na porta de casa, no carro e no cofre do trabalho. Em vez de decorar 40 senhas difíceis, use um cofre gratuito que cria e preenche senhas únicas para você — você só precisa lembrar de uma senha mestra forte. E sempre ligue a verificação em 2 etapas (2FA) ou Passkeys.',
    detailedSections: [
      {
        heading: 'Como os sites guardam sua senha com segurança (e por que Argon2id importa)',
        body: 'Um site sério nunca guarda sua senha escrita exatamente como você digitou: ele transforma a senha em um código embaralhado chamado “hash” (uma espécie de liquidificador digital que não volta atrás). Métodos antigos como MD5, SHA-1 e Base64 hoje são fracos e fáceis de quebrar com computadores rápidos. Por isso, o algoritmo moderno recomendado prioritariamente para guardar senhas com segurança é o Argon2id, pois ele exige muita memória do computador do invasor, tornando ataques em massa caríssimos e lentos.',
      },
      {
        heading: 'O poder das frases longas e do cofre gratuito',
        body: 'Quanto mais longa a senha, mais difícil adivinhar. Uma frase de 4 palavras desconexas (ex.: “cafe-verde-nuvem-piano47!”) é muito mais segura e fácil de lembrar do que “Joao1985”. Para todos os demais sites, deixe um cofre gratuito como Bitwarden ou KeePassXC gerar senhas únicas.',
      },
      {
        heading: 'Verificação em 2 Etapas (2FA): sua trava extra',
        body: 'Mesmo se alguém roubar sua senha, não entra sem o segundo fator (um código temporário no seu aplicativo autenticador ou sua digital/Passkey). Sempre prefira aplicativo autenticador (Google Authenticator, Aegis, Microsoft Authenticator) em vez de código por SMS.',
      },
    ],
    quizStudyPoints: [
      'O algoritmo moderno recomendado prioritariamente para armazenamento seguro de senhas é o Argon2id (MD5, SHA-1 e Base64 são inseguros/inadequados).',
    ],
    everydayExample:
      'Mesmo que um golpista descubra sua senha do e-mail num vazamento antigo, ele não consegue entrar se o aplicativo pedir um segundo código no seu celular.',
    keyTakeaways: [
      'Nunca use nome de filho, data de nascimento, “123456” ou o nome da sua empresa.',
      'Código por aplicativo (Authenticator) é muito mais seguro que SMS.',
      'Use uma senha diferente para cada site com ajuda de um cofre gratuito.',
    ],
    actionChecklist: [
      'Instale um cofre gratuito como o Bitwarden ou KeePassXC no celular e no computador.',
      'Ative a verificação em 2 etapas (2FA) no seu e-mail, WhatsApp, Instagram e bancos.',
      'Faça a revisão rápida de acessos na sua conta Google.',
    ],
    freeTools: [
      { name: 'Bitwarden', url: 'https://bitwarden.com/', note: 'Gerenciador gratuito de senhas.' },
      { name: '2FA Directory', url: 'https://2fa.directory/', note: 'Passo a passo para ativar 2FA.' },
      { name: 'Google Security Checkup', url: 'https://myaccount.google.com/security-checkup', note: 'Revise aparelhos conectados.' },
    ],
  },
  4: {
    chapter: 4,
    part: 1,
    simpleTitle: 'Cadeado Verde, Criptografia e Proteção do Futuro',
    readTimeMin: 7,
    plainSummary:
      'Criptografia é embaralhar uma mensagem ou arquivo para que apenas quem tem a chave certa consiga ler. É graças a ela que suas compras e conversas no WhatsApp não podem ser espionadas no caminho. O cadeado (HTTPS) no navegador protege o trajeto — mas atenção: um site falso de golpista também pode ter cadeado!',
    detailedSections: [
      {
        heading: 'Dois tipos simples de criptografia',
        body: 'Na criptografia simétrica, a mesma chave tranca e destranca o cofre (muito rápida para proteger arquivos inteiros). Na assimétrica, há uma chave pública (para trancar) e uma privada (só sua, para abrir). Quando você entra num site seguro (HTTPS / TLS 1.3), os dois métodos trabalham juntos automaticamente.',
      },
      {
        heading: 'A criptografia do futuro (Pós-Quântica — FIPS 203, 204 e 205)',
        body: 'No futuro, computadores quânticos muito potentes poderão quebrar senhas e criptografias antigas. Para preparar bancos, governos e empresas desde já, o instituto NIST padronizou novos algoritmos resistentes a esse cenário: FIPS 203 padroniza o ML-KEM (para encapsulamento e troca segura de chaves), FIPS 204 padroniza o ML-DSA (para assinaturas digitais) e FIPS 205 padroniza o SLH-DSA.',
      },
      {
        heading: 'Cuidados práticos hoje com seus arquivos',
        body: 'Enquanto grandes bancos cuidam dessa migração, o cidadão comum deve proteger pen drives e HDs externos com senha criptografada (como o VeraCrypt gratuito) e nunca confiar apenas no ícone do cadeado sem conferir o nome correto do site.',
      },
    ],
    quizStudyPoints: [
      'No NIST: FIPS 203 corresponde ao algoritmo pós-quântico de encapsulamento de chaves ML-KEM (FIPS 204 = ML-DSA; FIPS 205 = SLH-DSA).',
    ],
    everydayExample:
      'Um contador perde um pen drive com a folha de pagamento dos clientes no ônibus. Se o pen drive estiver protegido com senha criptografada (VeraCrypt), ninguém consegue abrir os documentos.',
    keyTakeaways: [
      'HTTPS / cadeado protege a viagem dos dados, mas NÃO garante que a loja seja honesta.',
      'Sempre confira o endereço completo do site (ex.: cuidado com “bannco.com” em vez de “banco.com”).',
      'Nunca guarde cópias de documentos de clientes em pen drive sem senha.',
    ],
    actionChecklist: [
      'Use sempre aplicativos oficiais e evite baixar programas em sites desconhecidos.',
      'Ative o bloqueio automático de tela (6 dígitos ou biometria) no celular.',
      'Se usa pen drive para trabalho, proteja os arquivos com VeraCrypt (gratuito).',
    ],
    freeTools: [
      { name: 'VeraCrypt', url: 'https://www.veracrypt.fr/', note: 'Criptografia gratuita para pen drives e HDs.' },
      { name: 'Signal', url: 'https://signal.org/', note: 'Mensagens gratuitas com criptografia forte.' },
    ],
  },
  5: {
    chapter: 5,
    part: 1,
    simpleTitle: 'Seus Dados Pessoais e a Lei (LGPD no Brasil & RGPD na Europa)',
    readTimeMin: 7,
    plainSummary:
      'Tanto no Brasil (LGPD — Lei 13.709/2018) quanto em Portugal e Europa (RGPD), seus dados pessoais (CPF, e-mail, foto, histórico médico, telefone) pertencem a VOCÊ. Pequenas empresas também precisam cuidar dos dados de clientes: pedir só o necessário, explicar para que vão usar, não vender listas e avisar quando houver um vazamento grave.',
    detailedSections: [
      {
        heading: 'Dados pessoais × dados sensíveis',
        body: 'Nome, CPF, telefone e e-mail identificam você — são dados pessoais. Já informações de saúde, biometria, religião ou origem racial são dados sensíveis e exigem cuidado dobrado, pois podem causar discriminação ou prejuízos graves se vazarem.',
      },
      {
        heading: 'Prazo legal se ocorrer vazamento no Brasil (Resolução ANPD nº 15/2024)',
        body: 'Se uma empresa descobrir que sofreu um incidente relevante que comprometeu dados pessoais de clientes ou funcionários, ela não pode esconder o fato. No Brasil, conforme a Resolução CD/ANPD nº 15/2024, o prazo geral para comunicar o incidente à ANPD (Autoridade Nacional de Proteção de Dados) é de até 3 dias úteis contados do momento em que tomou conhecimento do impacto.',
      },
      {
        heading: 'Cuidados simples para pequenas empresas',
        body: 'Não compartilhe planilhas de clientes em links abertos, não jogue fichas com CPF no lixo comum sem rasgar e sempre permita que o cliente peça correção ou exclusão dos dados dele.',
      },
    ],
    quizStudyPoints: [
      'Conforme a Resolução CD/ANPD nº 15/2024 (Brasil), o prazo geral de comunicação de incidente relevante à ANPD é de 3 dias úteis.',
    ],
    everydayExample:
      'Uma clínica odontológica ou salão de beleza não precisa pedir o CPF de todo mundo para marcar horário nem jogar fichas impressas de clientes no lixo comum sem rasgar.',
    keyTakeaways: [
      'Colete apenas os dados realmente necessários para atender o cliente.',
      'Nunca exponha planilhas de clientes em links públicos (“qualquer pessoa com o link”).',
      'Comunique vazamentos relevantes nos prazos da lei (3 dias úteis no Brasil).',
    ],
    actionChecklist: [
      'Revise pastas no Google Drive / OneDrive da empresa e remova links “públicos”.',
      'Descarte papéis com CPF/telefone rasgando ou triturando antes do lixo.',
      'Conheça os guias gratuitos da ANPD (Brasil) ou CNPD (Portugal).',
    ],
    freeTools: [
      { name: 'ANPD (Brasil — LGPD)', url: 'https://www.gov.br/anpd/pt-br', note: 'Portal oficial de privacidade no Brasil.' },
      { name: 'CNPD (Portugal — RGPD)', url: 'https://www.cnpd.pt/', note: 'Portal oficial em Portugal.' },
    ],
  },
  6: {
    chapter: 6,
    part: 2,
    simpleTitle: 'Como Organizar a Segurança de Casa e da Pequena Empresa',
    readTimeMin: 6,
    plainSummary:
      'Organizar a segurança é como arrumar a casa em cômodos separados: visitantes não devem ter acesso ao cofre nem ao computador do caixa. Na prática, isso significa criar uma rede Wi-Fi só para clientes/visitas, manter contas separadas no computador e remover programas que ninguém usa mais.',
    detailedSections: [
      {
        heading: 'Zonas e Condutos (Norma IEC 62443 explicada de forma simples)',
        body: 'Na engenharia de segurança (norma internacional IEC 62443), organizamos tudo em dois conceitos muito fáceis de entender: Zonas (grupos de aparelhos com o mesmo nível de cuidado, como “computadores do caixa” ou “câmeras e TV”) e Condutos (Conduits), que são os caminhos de comunicação controlados e vigiados entre uma zona e outra. Assim, se um vírus entrar no celular de um cliente, ele não consegue atravessar para o computador financeiro.',
      },
      {
        heading: 'Menos programas e acessos antigos = menos portas abertas',
        body: 'Cada aplicativo esquecido, extensão de navegador estranha ou senha de ex-funcionário que nunca foi trocada funciona como uma janela destrancada. Revisar e limpar o que não é mais usado fortalece sua rede de graça.',
      },
    ],
    quizStudyPoints: [
      'Na norma IEC 62443, os caminhos de comunicação controlados entre zonas de segurança são chamados de Condutos (Conduits).',
    ],
    everydayExample:
      'Um restaurante oferece Wi-Fi grátis na mesma rede da maquininha e do sistema de pedidos. Separar “Wi-Fi Clientes” de “Wi-Fi Caixa” já corta a maior parte dos riscos.',
    keyTakeaways: [
      'Separe sempre visitantes/clientes dos equipamentos financeiros e de trabalho.',
      'Funcionários temporários ou desligados precisam ter senhas trocadas no mesmo dia.',
      'Desinstale tudo o que não usa mais no celular e no computador.',
    ],
    actionChecklist: [
      'Desinstale aplicativos e extensões de navegador que você não reconhece ou não usa.',
      'Ative uma rede “Convidados” no roteador para visitas e clientes.',
      'Liste quem tem acesso aos perfis sociais e e-mail comercial da sua empresa.',
    ],
    freeTools: [
      { name: 'Privacy Guides', url: 'https://www.privacyguides.org/', note: 'Guia gratuito de ferramentas seguras.' },
    ],
  },
  7: {
    chapter: 7,
    part: 2,
    simpleTitle: 'Wi-Fi Seguro, Roteador e Como Saber Se um Alerta é Real',
    readTimeMin: 7,
    plainSummary:
      'O roteador é o portão de entrada da sua internet. Muitas pessoas nunca trocam a senha padrão de fábrica — e isso deixa a rede vulnerável. Além disso, evite fazer Pix, acessar banco ou digitar senhas importantes usando o Wi-Fi aberto do shopping, hotel ou aeroporto.',
    detailedSections: [
      {
        heading: 'Protegendo o Wi-Fi de casa e da loja',
        body: 'Sempre troque duas senhas no roteador: a senha do Wi-Fi e a senha de configuração (admin) do aparelho. Ative proteção WPA2 ou WPA3, desligue o botão WPS e use um DNS seguro gratuito (como Cloudflare 1.1.1.2 ou NextDNS) que já bloqueia automaticamente muitos sites de golpe antes mesmo de abrirem.',
      },
      {
        heading: 'Como medir a precisão de um detector de invasões (IDS)',
        body: 'Empresas usam programas que vigiam a rede (IDS — Sistema de Detecção de Intrusão). Para saber se o alerta é confiável e não apenas alarme falso, olhamos dois números: VP (Verdadeiro Positivo = ataque real avisado corretamente) e FP (Falso Positivo = alarme falso). A conta da Precisão é: VP ÷ (VP + FP). Exemplo prático: se o sistema apontou VP = 180 ataques reais e FP = 20 alarmes falsos, fazemos 180 ÷ (180 + 20) = 180 ÷ 200 = 0,90, ou seja, 90,0% de precisão.',
      },
    ],
    quizStudyPoints: [
      'Precisão de um IDS = VP / (VP + FP). Com VP = 180 e FP = 20 → 180 / (180 + 20) = 90,0%.',
    ],
    everydayExample:
      'Em uma viagem, um viajante usa o 4G/5G do próprio celular para pagar uma conta em vez do Wi-Fi gratuito “Aeroporto_Gratis” e evita interceptação dos dados.',
    keyTakeaways: [
      'Troque a senha do Wi-Fi E a senha de administração do roteador.',
      'Prefira sempre criptografia WPA2 ou WPA3 nas configurações do Wi-Fi.',
      'Em redes públicas, use seu 4G/5G para acessar bancos ou fazer pagamentos.',
    ],
    actionChecklist: [
      'Configure o DNS seguro Cloudflare 1.1.1.2 (ou NextDNS) no seu celular/roteador.',
      'Desative o recurso “WPS” no roteador de casa/escritório se disponível.',
      'Em locais públicos, use os dados móveis (4G/5G) para transações bancárias.',
    ],
    freeTools: [
      { name: 'Cloudflare 1.1.1.1', url: 'https://one.one.one.one/', note: 'DNS seguro e gratuito.' },
      { name: 'NextDNS', url: 'https://nextdns.io/', note: 'Bloqueador gratuito de golpes e anúncios.' },
    ],
  },
  8: {
    chapter: 8,
    part: 2,
    simpleTitle: 'Protegendo Celulares, Notebooks e Registros do Windows',
    readTimeMin: 7,
    plainSummary:
      'O perigo número 1 no dia a dia são programas e sistemas desatualizados. Cada atualização do Windows, Mac, Android ou iPhone fecha buracos que os bandidos já sabem explorar. Mantenha sempre o antivírus nativo ligado (o Windows Defender já é excelente e gratuito!) e baixe aplicativos apenas das lojas oficiais.',
    detailedSections: [
      {
        heading: 'Cuidados básicos que evitam vírus no computador',
        body: 'Evite programas pirateados (“cracks”), que frequentemente trazem vírus escondidos que roubam senhas do navegador. Bloqueie sempre a tela ao sair da mesa (tecla Windows + L) e ative atualizações automáticas.',
      },
      {
        heading: 'O “diário de bordo” do Windows (Event IDs que todo gestor deve conhecer)',
        body: 'Assim como uma loja tem livro de ocorrências, o Windows anota tudo o que acontece no sistema usando códigos numéricos chamados Event IDs: 4624 significa login feito com sucesso; 4625 significa tentativa de senha errada; 4720 mostra que uma nova conta de usuário foi criada; e atenção especial ao Event ID 1102 — ele registra explicitamente que o log (registro) de auditoria de segurança foi limpo/apagado, o que costuma ser um forte sinal de invasor tentando esconder seus rastros!',
      },
    ],
    quizStudyPoints: [
      'O Event ID 1102 do Windows indica que o log de auditoria de segurança foi limpo (4624 = logon bem-sucedido; 4625 = falha; 4720 = conta criada).',
    ],
    everydayExample:
      'Um vendedor instala um programa “pirata” de edição de vídeo para economizar e acaba instalando junto um espião que rouba todas as senhas salvas no navegador.',
    keyTakeaways: [
      'Programas pirateados (“cracks”) são a fonte mais comum de vírus em residências e PMEs.',
      'O Windows Defender gratuito, mantido atualizado, protege muito bem contra ameaças comuns.',
      'Fique atento a alertas de criação de contas desconhecidas ou limpeza de logs (Event ID 1102).',
    ],
    actionChecklist: [
      'Clique em “Verificar atualizações” no seu celular e no computador hoje.',
      'Confirme que a proteção em tempo real do antivírus está ativada.',
      'Apague arquivos baixados antigos suspeitos da pasta Downloads.',
    ],
    freeTools: [
      { name: 'VirusTotal', url: 'https://www.virustotal.com/', note: 'Analisa qualquer arquivo suspeito de graça.' },
    ],
  },
  9: {
    chapter: 9,
    part: 2,
    simpleTitle: 'Nuvem Segura (Google Drive, Fotos, E-mail e SaaS)',
    readTimeMin: 6,
    plainSummary:
      '“Nuvem” é guardar seus arquivos e sistemas em servidores seguros de empresas como Google, Microsoft ou Apple. Isso protege contra computador queimado ou celular perdido — desde que você proteja sua conta com senha forte, 2FA e controle quem pode ver suas pastas compartilhadas.',
    detailedSections: [
      {
        heading: 'O que é sua responsabilidade e o que é da empresa de nuvem',
        body: 'Na nuvem existem 3 formatos principais: IaaS (você aluga a máquina), PaaS (aluga o ambiente para criar apps) e SaaS (usa o sistema pronto, como Gmail, Google Drive, Instagram ou sistema financeiro online). Em qualquer um deles existe a Responsabilidade Compartilhada: o provedor cuida dos prédios físicos, da rede e dos servidores, mas mesmo no SaaS existe uma camada que continua sempre sob controle e responsabilidade DO CLIENTE: a gestão dos seus dados, identidades e acessos dos usuários (senhas, 2FA e quem pode acessar cada pasta).',
      },
      {
        heading: 'Boas práticas rápidas na nuvem',
        body: 'Revise pelo menos a cada 3 meses quais aplicativos externos têm permissão na sua conta Google/Microsoft e remova ex-colegas de pastas compartilhadas.',
      },
    ],
    quizStudyPoints: [
      'No modelo SaaS (e também em IaaS/PaaS) de responsabilidade compartilhada, a gestão de dados, identidades e acessos dos usuários permanece sempre sob controle do cliente.',
    ],
    everydayExample:
      'Um escritório de advocacia guarda contratos no Google Drive e ativa 2FA para toda a equipe. Quando um notebook queima, em 10 minutos todos voltam a trabalhar em outro aparelho.',
    keyTakeaways: [
      'A empresa de nuvem cuida dos servidores, mas você é sempre responsável pelas suas senhas, dados e acessos.',
      'Sua conta de e-mail/nuvem é a “chave mestra” da sua vida digital.',
      'Revise periodicamente aplicativos de terceiros e links compartilhados.',
    ],
    actionChecklist: [
      'Confira quais aplicativos têm permissão de leitura na sua conta Google ou Microsoft.',
      'Revise pastas compartilhadas e remova pessoas que não precisam mais acessar.',
      'Garanta que o backup automático de fotos/arquivos importantes esteja ligado.',
    ],
    freeTools: [
      { name: 'Google Verificação de Segurança', url: 'https://myaccount.google.com/security-checkup', note: 'Revisão gratuita de acessos.' },
    ],
  },
  10: {
    chapter: 10,
    part: 2,
    simpleTitle: 'Sites, Aplicativos e Compras Online Sem Cair em Loja Falsa',
    readTimeMin: 7,
    plainSummary:
      'Promoções impossíveis (“iPhone pela metade do preço no Pix”) em anúncios de redes sociais são a isca mais usada hoje. Antes de comprar ou clicar, pesquise o nome da loja + “golpe”, verifique o endereço do site e teste links estranhos antes de abrir.',
    detailedSections: [
      {
        heading: 'Como se proteger ao comprar e navegar',
        body: 'Use sempre cartão virtual temporário em compras online. Se chegar aviso de entrega ou imposto por SMS/e-mail, ignore o link da mensagem e abra o site oficial digitando o endereço por conta própria.',
      },
      {
        heading: 'Como programadores evitam invasão de banco de dados (SQL Injection)',
        body: 'Muitas lojas virtuais guardam produtos e clientes em bancos de dados consultados por uma linguagem chamada SQL. O ataque de SQL Injection acontece quando um golpista digita comandos maliciosos dentro de um campo comum (como “buscar” ou “login”) para enganar o banco de dados. A prática que elimina estruturalmente essa falha é usar consultas parametrizadas (também chamadas de prepared statements), que separam rigidamente o comando do banco do texto digitado pelo usuário.',
      },
    ],
    quizStudyPoints: [
      'A prática que elimina estruturalmente a vulnerabilidade de SQL Injection é usar consultas parametrizadas / prepared statements.',
    ],
    everydayExample:
      'Antes de pagar um boleto enviado por e-mail ou clicar no aviso de “taxa de entrega pendente”, você cola o link no URLScan.io ou VirusTotal e descobre que é uma página clonada.',
    keyTakeaways: [
      'Prefira cartão virtual temporário em compras online em vez do cartão principal.',
      'Desconfie de desconto grande apenas para pagamento em Pix/boleto.',
      'Sistemas bem feitos usam consultas parametrizadas (prepared statements) para bloquear SQL Injection.',
    ],
    actionChecklist: [
      'Crie um cartão virtual no app do seu banco para compras online.',
      'Antes de clicar em qualquer link estranho, teste gratuitamente no URLScan.io.',
      'Verifique sempre o beneficiário final antes de confirmar um Pix ou boleto.',
    ],
    freeTools: [
      { name: 'URLScan.io', url: 'https://urlscan.io/', note: 'Visualiza sites suspeitos com segurança.' },
      { name: 'VirusTotal', url: 'https://www.virustotal.com/', note: 'Checa links em dezenas de filtros.' },
    ],
  },
  11: {
    chapter: 11,
    part: 2,
    simpleTitle: 'Câmeras, Smart TVs, Casa Inteligente (IoT) e Equipamentos Industriais',
    readTimeMin: 6,
    plainSummary:
      'Câmeras Wi-Fi, babás eletrônicas, lâmpadas inteligentes, fechaduras e maquininhas também são pequenos computadores conectados à internet. Se você mantiver a senha de fábrica (“admin / 1234”), estranhos podem invadir sua câmera ou usar seu aparelho para atacar outros.',
    detailedSections: [
      {
        heading: 'Cuidados simples em casa e na loja',
        body: 'Ao tirar qualquer aparelho inteligente da caixa, a primeira coisa é trocar a senha padrão, atualizar o aplicativo oficial e conectá-lo a uma rede Wi-Fi separada (“Convidados”) do seu computador financeiro.',
      },
      {
        heading: 'Por que equipamentos industriais e prediais (OT/SCADA) exigem cuidado extra',
        body: 'Em fábricas, hospitais, estações de energia e grandes prédios existem controladores antigos chamados CLPs/OT/SCADA que controlam bombas, portas, energia e temperatura no mundo físico. Diferente de um computador comum, varreduras ativas agressivas (testes de rede que enviam muitos pacotes de uma vez) devem ser evitadas diretamente em redes OT/SCADA legadas, pois podem travar os CLPs e comprometer a continuidade física e a segurança operacional das pessoas.',
      },
    ],
    quizStudyPoints: [
      'Varreduras ativas agressivas devem ser evitadas diretamente em redes OT/SCADA legadas porque podem travar CLPs e comprometer a continuidade física/segurança operacional.',
    ],
    everydayExample:
      'Uma loja instala câmeras IP baratas sem trocar a senha padrão. Ao colocar as câmeras na rede “Convidados” e trocar a senha imediatamente, ela evita invasões e vazamento de imagens.',
    keyTakeaways: [
      'Troque imediatamente a senha de fábrica de câmeras, DVRs e aparelhos inteligentes.',
      'Separe equipamentos inteligentes em uma rede Wi-Fi própria.',
      'Em ambientes industriais/hospitalares (OT/SCADA), nunca faça varreduras agressivas diretas.',
    ],
    actionChecklist: [
      'Troque a senha padrão de qualquer câmera Wi-Fi, DVR ou fechadura digital.',
      'Atualize o aplicativo/firmware da câmera pelo app oficial do fabricante.',
      'Compre equipamentos apenas de marcas que oferecem atualizações de segurança.',
    ],
    freeTools: [
      { name: 'Cartilha IoT — CERT.br', url: 'https://cartilha.cert.br/', note: 'Dicas gratuitas para casa conectada.' },
    ],
  },
  12: {
    chapter: 12,
    part: 3,
    simpleTitle: 'Como Escolher O Que Proteger Primeiro Sem Gastar Muito',
    readTimeMin: 6,
    plainSummary:
      'Você não precisa gastar fortunas para estar bem protegido. Regra de ouro para pequenas empresas e famílias: foque primeiro no que traz 80% de proteção de graça (2FA, senhas fortes, atualizações, backup e treinamento contra golpes). Só invista em ferramentas pagas depois de fazer o básico bem feito.',
    detailedSections: [
      {
        heading: 'Como saber se um investimento em segurança vale a pena (Benefício Líquido e ROI)',
        body: 'Donos de empresa podem usar uma conta muito simples para decidir: compare o quanto o risco custava por ano ANTES do cuidado (ALE_antes) com o quanto passa a custar DEPOIS (ALE_depois), e desconte o preço da ferramenta ou controle. Benefício líquido anual = (ALE_antes − ALE_depois) − Custo do Controle. Exemplo prático: se um risco causava perda esperada de R$ 100.000/ano, uma proteção que custa R$ 25.000/ano reduz esse risco para R$ 25.000/ano. A economia no risco é R$ 75.000; descontando os R$ 25.000 gastos, o benefício líquido anual é R$ 50.000/ano (ROI de 200%, pois 50.000 ÷ 25.000 = 2).',
      },
      {
        heading: 'RTO e RPO em linguagem simples',
        body: 'RPO pergunta: “quantas horas de trabalho eu aguento perder se o computador queimar agora?”. RTO pergunta: “em quanto tempo preciso voltar a atender os clientes?”. Essas duas perguntas guiam seu plano de backup.',
      },
    ],
    quizStudyPoints: [
      'Benefício líquido anual = (ALE_antes − ALE_depois) − Custo. Ex.: (100.000 − 25.000) − 25.000 = R$ 50.000/ano (ROI de 200%).',
    ],
    everydayExample:
      'Uma pequena clínica troca o plano de comprar um equipamento caro por: cofre gratuito de senhas, backup automático em HD externo + nuvem e 30 minutos de conversa mensal com a equipe sobre golpes.',
    keyTakeaways: [
      'Comece sempre pelos hábitos gratuitos antes de assinar softwares caros.',
      'Use a conta simples de benefício líquido para justificar investimentos em segurança.',
      'Acompanhe sua evolução no Módulo de Riscos & Índice COPI.',
    ],
    actionChecklist: [
      'Faça um checklist simples das 4 prioridades: Senhas, 2FA, Atualizações e Backup.',
      'Defina uma pessoa responsável por revisar a segurança da empresa 1 vez por mês.',
      'Exporte seu resumo em PDF na central de relatórios deste app.',
    ],
    freeTools: [
      { name: 'CISA Secure Our World', url: 'https://www.cisa.gov/secure-our-world', note: 'Prioridades gratuitas para PMEs.' },
    ],
  },
  13: {
    chapter: 13,
    part: 3,
    simpleTitle: 'Atualizações, Falhas e Testes de Invasão Autorizados',
    readTimeMin: 6,
    plainSummary:
      'Uma “vulnerabilidade” é um defeito de fabricação em um programa ou celular. Quando o fabricante descobre, ele solta uma atualização para consertar. Quem adia a atualização (“lembrar mais tarde”) continua com a porta destrancada mesmo depois de o conserto já estar disponível de graça.',
    detailedSections: [
      {
        heading: 'Priorize o que está exposto e tem atualização pendente',
        body: 'Dê prioridade máxima para manter atualizados o navegador (Chrome, Edge, Safari, Firefox), o celular/computador e o aplicativo do banco. Aparelhos muito antigos que não recebem mais atualizações ficam mais fáceis de invadir.',
      },
      {
        heading: 'Teste de invasão profissional (Pentest) precisa de contrato escrito: RoE',
        body: 'Quando uma empresa contrata especialistas para testar se seus sistemas têm brechas (o chamado teste de intrusão ou pentest), existe um documento obrigatório antes de começar: o RoE (Rules of Engagement — Regras de Engajamento). Ele define por escrito o escopo permitido, os horários de teste, o que NÃO pode ser tocado e os contatos de emergência, garantindo segurança jurídica para todos (no Brasil conforme a Lei 12.737/2012 e em Portugal conforme a Lei 109/2009).',
      },
    ],
    quizStudyPoints: [
      'Antes de iniciar um teste de intrusão (pentest), o documento essencial que define escopo, janelas e limites legais é o RoE (Rules of Engagement).',
    ],
    everydayExample:
      'Basta deixar um roteador ou navegador sem atualizar por um ano para cair em golpes que nem precisariam que você clicasse em um link.',
    keyTakeaways: [
      'Atualizar não é só mudar o visual — é o conserto mais barato e eficaz que existe.',
      'Nunca autorize testes de invasão sem um RoE assinado definindo regras e limites.',
      'Evite usar celulares ou computadores que não recebem mais atualizações.',
    ],
    actionChecklist: [
      'Atualize seu navegador principal hoje e reinicie o programa.',
      'Verifique se há atualização pendente nos aplicativos bancários e WhatsApp.',
      'Desative “lembrar mais tarde” e ligue atualizações automáticas durante a noite.',
    ],
    freeTools: [
      { name: 'CNCS Alertas', url: 'https://www.cncs.gov.pt/', note: 'Avisos oficiais em português.' },
    ],
  },
  14: {
    chapter: 14,
    part: 3,
    simpleTitle: 'Golpes Mais Comuns (Phishing, Pix, Boleto Falso e Ransomware)',
    readTimeMin: 8,
    plainSummary:
      'A imensa maioria dos ataques não invade computadores como nos filmes — ela engana pessoas! Os golpes mais comuns hoje são: e-mail ou SMS falso de banco/entrega (phishing), boleto com código de barras alterado, clonagem de WhatsApp, falsa central telefônica e vírus que sequestra arquivos (ransomware).',
    detailedSections: [
      {
        heading: 'Como funciona o Ransomware com “Dupla Extorsão”',
        body: 'Ransomware é o vírus que tranca todos os arquivos do computador e exige pagamento (resgate) para devolver o acesso. Hoje, os criminosos vão além usando a chamada dupla extorsão: primeiro eles copiam secretamente seus documentos importantes e, além de criptografar/travar os sistemas, ameaçam vazar esses dados roubados (exfiltrados) na internet caso você não pague! Por isso, ter cópia de segurança offline e proteger senhas vale ouro.',
      },
      {
        heading: 'Sinais claros de tentativa de golpe',
        body: 'Desconfie imediatamente se a mensagem tiver: senso de urgência (“sua conta será bloqueada hoje”), pedido de segredo, erro de português, promessa boa demais ou solicitação de Pix para “testar” ou “estornar” um valor. Bancos nunca ligam pedindo código de SMS ou senha.',
      },
    ],
    quizStudyPoints: [
      'Na dupla extorsão do ransomware, o atacante faz duas coisas: criptografa sistemas E ameaça vazar dados exfiltrados (roubados).',
    ],
    everydayExample:
      'Você recebe um SMS dizendo “Seu pacote está retido na alfândega, pague agora clicando aqui”. Respirar 10 segundos e abrir o site oficial digitando o endereço salva você na hora.',
    keyTakeaways: [
      'Nunca pague resgate por impulso: pagar não garante devolução dos arquivos.',
      'Bancos NUNCA ligam pedindo sua senha, código de SMS ou instalação de app de acesso remoto.',
      'Dupla extorsão = travar arquivos + ameaçar vazar dados roubados.',
    ],
    actionChecklist: [
      'Leia os 6 guias de emergência no Manual do Usuário deste aplicativo.',
      'Avise idosos e funcionários da empresa sobre o golpe da falsa central do banco.',
      'Salve o site No More Ransom nos favoritos para prevenção contra sequestro de arquivos.',
    ],
    freeTools: [
      { name: 'No More Ransom (PT)', url: 'https://www.nomoreransom.org/pt/', note: 'Ajuda gratuita contra ransomware.' },
      { name: 'URLScan.io', url: 'https://urlscan.io/', note: 'Analisa links de SMS/e-mail suspeito.' },
    ],
  },
  15: {
    chapter: 15,
    part: 3,
    simpleTitle: 'Segurança Física: Documentos, Celular, Energia e Sala de Servidores',
    readTimeMin: 6,
    plainSummary:
      'Não adianta ter a melhor senha do mundo se o celular fica em cima do balcão da loja ou a senha do banco está num post-it colado no monitor. Segurança física protege também contra quedas de energia, chuva, incêndio e acesso de estranhos ao roteador ou computador.',
    detailedSections: [
      {
        heading: 'Cuidados simples no espaço físico',
        body: 'Recolha papéis com senhas coladas, mantenha fichas com CPF trancadas em armário, posicione o roteador longe do alcance de clientes e use filtro de linha ou nobreak nos equipamentos principais.',
      },
      {
        heading: 'Como medir a eficiência de energia de uma sala de servidores (PUE)',
        body: 'Empresas que mantêm servidores usam um indicador muito simples chamado PUE (Power Usage Effectiveness): basta dividir a Energia Total gasta pela sala pela Energia usada apenas pelos equipamentos de TI (PUE = E_total ÷ E_TI). Quanto mais próximo de 1,00, menos energia é desperdiçada com refrigeração e perdas. Exemplo prático: se um data center consome 180 kW no total e 120 kW vão para os equipamentos de TI, então PUE = 180 ÷ 120 = 1,50.',
      },
    ],
    quizStudyPoints: [
      'PUE = Energia Total / Energia de TI. Com 180 kW total e 120 kW de TI → PUE = 180 / 120 = 1,50.',
    ],
    everydayExample:
      'Um nobreak simples no roteador e no caixa evita perder a venda ou corromper o banco de dados numa queda rápida de luz.',
    keyTakeaways: [
      'Nunca cole senhas no monitor, debaixo do teclado ou na gaveta aberta.',
      'Bloqueie a tela do computador e guarde documentos com CPF/clientes em armário trancado.',
      'O PUE mede eficiência energética: quanto menor (perto de 1,00), melhor.',
    ],
    actionChecklist: [
      'Recolha qualquer post-it com senha visível no seu espaço de trabalho.',
      'Ative o bloqueio automático de tela após 2 a 5 minutos sem uso.',
      'Mantenha o roteador fora do alcance direto de clientes/visitantes.',
    ],
    freeTools: [
      { name: 'Bitwarden', url: 'https://bitwarden.com/', note: 'Substitui o papelzinho de senhas.' },
    ],
  },
  16: {
    chapter: 16,
    part: 3,
    simpleTitle: 'Backup Completo (Regra 3-2-1-1-0): Nunca Perca Suas Fotos e Empresa',
    readTimeMin: 7,
    plainSummary:
      'Se o seu celular for roubado ou um vírus travar o computador hoje, você perderia tudo? O segredo para dormir tranquilo é aplicar a regra moderna de cópias de segurança conhecida como 3-2-1-1-0.',
    detailedSections: [
      {
        heading: 'Entenda cada número da Regra 3-2-1-1-0',
        body: '3 = mantenha 3 cópias dos arquivos importantes (o original + 2 backups). 2 = guarde em 2 tipos diferentes de lugar/mídia (ex.: computador + HD externo). 1 = mantenha pelo menos 1 cópia fora de casa ou da empresa (na nuvem). O próximo “1” é a camada contra vírus sequestradores (ransomware): 1 cópia imutável ou offline (desconectada da tomada/internet, chamada air-gapped ou protegida por bloqueio WORM), que nenhum vírus consegue apagar. E o “0” significa 0 erros comprovados em teste de restauração — ou seja, abrir os arquivos de vez em quando para ter certeza de que funcionam!',
      },
      {
        heading: 'Dica prática para cidadãos comuns',
        body: 'Se você deixar o HD externo sempre conectado no computador, um vírus pode apagar o computador e o HD ao mesmo tempo. Copie seus arquivos, ejete e guarde o HD desconectado na gaveta.',
      },
    ],
    quizStudyPoints: [
      'Na regra 3-2-1-1-0, os dois últimos dígitos significam: “1” cópia imutável/offline (air-gapped/WORM) e “0” erros em teste de restauração.',
    ],
    everydayExample:
      'Uma fotógrafa teve o notebook infectado por vírus, mas conseguiu entregar o casamento no prazo porque tinha uma cópia na nuvem e outra em um HD guardado desligado na gaveta.',
    keyTakeaways: [
      'Backup plugado o tempo todo também pode ser apagado por vírus.',
      'Backup que nunca foi testado abrindo arquivos pode estar vazio na emergência.',
      'Siga os 5 passos da Regra 3-2-1-1-0 para dormir tranquilo.',
    ],
    actionChecklist: [
      'Separe suas pastas mais importantes (Documentos, Fotos, Notas Fiscais, Planilhas).',
      'Ative a cópia automática em nuvem (Google Drive, OneDrive ou iCloud).',
      'Faça uma cópia mensal em um HD externo, teste abrindo 1 arquivo e guarde desconectado.',
    ],
    freeTools: [
      { name: 'VeraCrypt', url: 'https://www.veracrypt.fr/', note: 'Proteja seu HD de backup com senha.' },
    ],
  },
  17: {
    chapter: 17,
    part: 4,
    simpleTitle: 'Rotina Mensal, Organização e Normas de Boas Práticas',
    readTimeMin: 6,
    plainSummary:
      'Segurança não é um projeto que acaba — é um hábito leve, como trancar a casa antes de dormir. Uma pequena revisão de 15 minutos uma vez por mês mantém sua família e seu negócio sempre um passo à frente de golpistas e vazamentos.',
    detailedSections: [
      {
        heading: 'Como empresas organizam boas práticas (ISO/IEC 27002:2022)',
        body: 'Assim como uma casa tem uma lista de tarefas de manutenção, empresas que querem se organizar de forma profissional seguem a norma internacional ISO/IEC 27002:2022. Essa versão moderna simplificou a lista antiga e hoje reúne 93 controles organizados em 4 temas claros: Organizacionais (37 regras e responsabilidades), Pessoas (8 cuidados com treinamento e equipe), Físicos (14 proteções de portas, chaves e salas) e Tecnológicos (34 configurações de senhas, redes e backups).',
      },
      {
        heading: 'O check-up mensal de 15 minutos para cidadãos e PMEs',
        body: 'Escolha um dia fixo do mês (ex.: todo dia 1º) para checar: atualizações, backup funcionando, quem ainda tem acesso às contas e alertas de novos golpes.',
      },
    ],
    quizStudyPoints: [
      'A ISO/IEC 27002:2022 é composta por 93 controles organizados em 4 temas (37 organizacionais, 8 pessoas, 14 físicos e 34 tecnológicos).',
    ],
    everydayExample:
      'Todo dia 1º do mês, o dono da loja checa em 15 minutos: atualizações, backup, quem tem acesso às contas e se surgiu algum novo golpe no WhatsApp.',
    keyTakeaways: [
      'Não espere um susto acontecer para revisar suas senhas e cópias.',
      'A ISO/IEC 27002:2022 organiza a proteção empresarial em 93 controles divididos em 4 temas.',
      'Acompanhe a evolução da empresa no Índice COPI dentro deste sistema.',
    ],
    actionChecklist: [
      'Coloque um lembrete recorrente mensal no celular: “Check-up de Segurança (15 min)”.',
      'Revise extratos bancários e chaves Pix cadastradas.',
      'Relembre a equipe sobre os sinais de mensagens falsas.',
    ],
    freeTools: [
      { name: 'Google Security Checkup', url: 'https://myaccount.google.com/security-checkup', note: 'Parte do check-up mensal gratuito.' },
    ],
  },
  18: {
    chapter: 18,
    part: 4,
    simpleTitle: 'Sinais de Alerta: Como Perceber Comportamentos Estranhos (e Z-Score)',
    readTimeMin: 6,
    plainSummary:
      'Antes de um problema virar prejuízo grande, normalmente aparecem pistas: celular esquentando demais sem uso, bateria acabando rápido, avisos de login em outra cidade, mensagens enviadas que você não escreveu ou programas abrindo sozinhos. Ao notar algo fora do normal, aja logo!',
    detailedSections: [
      {
        heading: 'Como centrais de segurança descobrem algo “fora do normal” (Z-Score)',
        body: 'Imagine que uma loja recebe em média 100 acessos por hora (μ = 100), variando naturalmente em torno de 20 para mais ou para menos (σ = 20). Se de repente aparecerem 180 acessos na mesma hora (X = 180), claramente algo estranho está acontecendo! Os sistemas usam uma conta simples chamada Z-Score para medir o quanto isso fugiu do normal: Z = (X − μ) ÷ σ. No nosso exemplo: Z = (180 − 100) ÷ 20 = 80 ÷ 20 = 4,0. Sempre que o resultado passa de 3,0, é tratado como anomalia crítica que exige atenção imediata.',
      },
      {
        heading: 'Alertas simples que você mesmo pode ligar hoje',
        body: 'No dia a dia, você não precisa de software caro para perceber desvios: ligue as notificações de compra no cartão, os alertas de login no e-mail e consulte o Registrato no Banco Central.',
      },
    ],
    quizStudyPoints: [
      'Z-Score = (X − μ) / σ. Com μ = 100, σ = 20 e X = 180 → Z = (180 − 100) / 20 = 4,0 (anomalia crítica acima de 3σ).',
    ],
    everydayExample:
      'Você recebe um e-mail do Google dizendo “Novo login em São Paulo” enquanto está em outra cidade. Trocar a senha naquele minuto interrompe o invasor.',
    keyTakeaways: [
      'Ative sempre as notificações de compra no cartão e de novo login no e-mail.',
      'Desconfie se o celular ficar lento subitamente logo após instalar um app novo.',
      'Um Z-Score acima de 3,0 sinaliza comportamento muito fora do padrão normal.',
    ],
    actionChecklist: [
      'Ligue os alertas por push/e-mail no aplicativo de todos os seus bancos.',
      'Confira a lista de dispositivos conectados ao seu WhatsApp (Aparelhos conectados).',
      'Consulte gratuitamente o Registrato do Banco Central (se estiver no Brasil).',
    ],
    freeTools: [
      { name: 'Registrato (BCB)', url: 'https://www.bcb.gov.br/meubc/registrato', note: 'Veja contas e empréstimos no seu CPF/CNPJ.' },
      { name: 'Have I Been Pwned', url: 'https://haveibeenpwned.com/', note: 'Alertas de vazamento de e-mail.' },
    ],
  },
  19: {
    chapter: 19,
    part: 4,
    simpleTitle: 'Plano de Ação em Emergências: O Que Fazer Sem Entrar em Pânico',
    readTimeMin: 7,
    plainSummary:
      'Na hora do susto, muita gente apaga provas, clica em mais links ou demora para avisar o banco. Ter os passos anotados antes (nosso Manual do Usuário tem uma cartilha pronta para imprimir!) ajuda você a agir em ordem: 1) Conter o problema; 2) Avisar banco e conhecidos; 3) Guardar provas; 4) Recuperar e aprender.',
    detailedSections: [
      {
        heading: 'Prazos legais para avisar as autoridades (Brasil × Portugal/Europa)',
        body: 'Quando ocorre um vazamento grave de dados pessoais, a lei define um prazo para avisar o órgão oficial. Como vimos no Capítulo 5, no Brasil (LGPD / Res. ANPD 15/2024) o prazo geral é de 3 dias úteis. Já em Portugal e na União Europeia (Art. 33 do RGPD), o prazo de referência para notificar a autoridade supervisora (como a CNPD em Portugal) é de 72 horas após tomar conhecimento da violação.',
      },
      {
        heading: 'Os primeiros 30 minutos em golpes financeiros',
        body: 'Ligue para o banco pelo telefone oficial (verso do cartão), peça bloqueio cautelar/MED em caso de Pix, troque a senha do e-mail principal em outro aparelho confiável e avise familiares caso tenham clonado seu WhatsApp.',
      },
    ],
    quizStudyPoints: [
      'No RGPD europeu (Portugal/UE, Art. 33), o prazo de referência para notificar a autoridade supervisora sobre violação de dados é de 72 horas.',
    ],
    everydayExample:
      'A equipe da empresa tem impressa a Cartilha de Emergência da SYGMA AIS ao lado do caixa, com os telefones dos bancos e o passo a passo exato em caso de golpe Pix ou WhatsApp clonado.',
    keyTakeaways: [
      'Agilidade nos primeiros 30 minutos aumenta muito a chance de bloqueio financeiro.',
      'Saiba a diferença dos prazos legais: 3 dias úteis (BR/ANPD) e 72 horas (PT/UE/RGPD).',
      'Treine cenários reais usando o Simulador de Incidentes deste aplicativo.',
    ],
    actionChecklist: [
      'Baixe e imprima a Cartilha de Emergência em PDF no módulo Manual do Usuário.',
      'Anote os telefones oficiais dos seus bancos (nunca procure no Google na hora do desespero).',
      'Faça 1 exercício rápido no Simulador de Incidentes com sua equipe ou família.',
    ],
    freeTools: [
      { name: 'Cartilha CERT.br', url: 'https://cartilha.cert.br/', note: 'Orientações em português.' },
      { name: 'CNCS Portugal', url: 'https://www.cncs.gov.pt/', note: 'Apoio oficial em Portugal.' },
    ],
  },
  20: {
    chapter: 20,
    part: 4,
    simpleTitle: 'Seus Direitos, Leis da Internet e Como Denunciar Golpes',
    readTimeMin: 6,
    plainSummary:
      'Tanto no Brasil quanto em Portugal/União Europeia existem leis que protegem o cidadão contra invasão de celular, golpe digital, estelionato e uso indevido da sua imagem ou dados. Guardar os registros certos ajuda a polícia, os bancos e os órgãos de defesa do consumidor a agirem.',
    detailedSections: [
      {
        heading: 'Quanto tempo os provedores guardam registros? (Marco Civil da Internet)',
        body: 'Muita gente pergunta: “Se eu registrar boletim de ocorrência depois de um golpe, a polícia consegue rastrear quem acessou?”. No Brasil, o Marco Civil da Internet (Lei nº 12.965/2014) obriga as empresas a guardar dois tipos de registros por um prazo mínimo: provedores de internet devem guardar registros de conexão (qual casa usava determinado IP) por 1 ano (Art. 13); e aplicativos/sites devem guardar registros de acesso às aplicações por 6 meses (Art. 15). Por isso, não demore para denunciar!',
      },
      {
        heading: 'Como denunciar de forma rápida',
        body: 'Registre Boletim de Ocorrência online na Delegacia Virtual do seu estado (no Brasil) ou queixa na PSP/GNR (em Portugal). Tenha em mãos os prints com número real visível, comprovante do pagamento e data/hora.',
      },
    ],
    quizStudyPoints: [
      'No Marco Civil da Internet (Lei 12.965/2014): registros de conexão devem ser guardados por 1 ano (Art. 13) e registros de acesso a aplicações por 6 meses (Art. 15).',
    ],
    everydayExample:
      'Uma vítima de falsa loja online reúne prints da conversa, comprovante do pagamento e endereço do site e registra Boletim de Ocorrência online rapidamente — dentro do prazo de guarda dos provedores.',
    keyTakeaways: [
      'Não demore para denunciar: registros legais expiram em 6 meses (aplicações) ou 1 ano (conexão).',
      'Nunca tenha vergonha de denunciar: golpistas aplicam a mesma armadilha em centenas de pessoas.',
      'Seus dados vazados podem ser reclamados junto à ANPD (Brasil) ou CNPD (Portugal).',
    ],
    actionChecklist: [
      'Salve em uma pasta os contatos da Delegacia Virtual do seu estado ou PSP/GNR (PT).',
      'Guarde sempre comprovantes digitais e e-mails completos em caso de fraude.',
      'Consulte orientações oficiais em caso de dúvida jurídica.',
    ],
    freeTools: [
      { name: 'ANPD (Brasil)', url: 'https://www.gov.br/anpd/pt-br', note: 'Canal oficial de privacidade no BR.' },
      { name: 'CNPD (Portugal)', url: 'https://www.cnpd.pt/', note: 'Canal oficial de privacidade em PT.' },
    ],
  },
  21: {
    chapter: 21,
    part: 4,
    simpleTitle: 'Como Guardar Provas Digitais Sem Estragar Evidências',
    readTimeMin: 6,
    plainSummary:
      'Se você sofreu um golpe, difamação ou invasão, tirar foto da tela, salvar o link completo, anotar data/hora e NÃO apagar a conversa original já garante um excelente ponto de partida para a polícia ou seu advogado.',
    detailedSections: [
      {
        heading: 'Cuidados imediatos ao salvar uma prova',
        body: 'Nos prints de WhatsApp, abra o perfil do golpista para mostrar o número real de telefone (e não apenas o nome salvo). Não recorte demais, não edite e não apague o bate-papo original.',
      },
      {
        heading: 'O “lacre digital” das provas (SHA-256 e SHA-512)',
        body: 'Quando peritos ou advogados guardam um arquivo de prova (como um vídeo, print ou áudio), como provam meses depois que ninguém alterou uma única vírgula? Eles geram um código matemático único do arquivo chamado hash — como uma impressão digital. Os algoritmos recomendados atualmente para comprovar integridade forense são o SHA-256 ou o SHA-512. Padrões antigos como MD5, SHA-1 e CRC32 hoje não são confiáveis porque permitem falsificações (colisões), e Base64 nem é hash.',
      },
    ],
    quizStudyPoints: [
      'Os algoritmos de hash recomendados atualmente para comprovar integridade de evidência forense são SHA-256 ou SHA-512 (MD5 e SHA-1 são obsoletos).',
    ],
    everydayExample:
      'Em vez de bloquear e apagar o chat do golpista imediatamente, a vítima salva os prints com o número de telefone visível, guarda o comprovante original e mantém uma cópia intacta.',
    keyTakeaways: [
      'Nos prints de WhatsApp, deixe sempre o número real do golpista visível.',
      'Não edite, não recorte demais e não apague a conversa original.',
      'Para provar integridade de arquivos em processos, usa-se hash SHA-256 ou SHA-512.',
    ],
    actionChecklist: [
      'Se ocorrer um incidente, crie uma pasta com data do dia (ex.: “Provas_2027_01”).',
      'Guarde uma cópia das provas também na nuvem ou em outro aparelho.',
      'Lembre-se: preservar provas ajuda inclusive em pedidos de devolução no banco.',
    ],
    freeTools: [
      { name: 'Cartilha CERT.br', url: 'https://cartilha.cert.br/', note: 'Boas práticas de registro.' },
    ],
  },
  22: {
    chapter: 22,
    part: 5,
    simpleTitle: 'Usando Inteligência Artificial (IA) Com Segurança e Sem Cair em Voz Falsa',
    readTimeMin: 7,
    plainSummary:
      'Ferramentas de IA (como ChatGPT, Gemini e tradutores) ajudam muito no trabalho e nos estudos — mas atenção a dois cuidados: (1) nunca cole senhas, CPF, contratos confidenciais ou prontuários médicos em chats abertos; e (2) golpistas já usam IA para imitar a voz e o rosto de parentes (deepfake) pedindo dinheiro!',
    detailedSections: [
      {
        heading: 'Regra de ouro ao usar IA no trabalho e em casa',
        body: 'Trate qualquer chat público de IA como uma conversa em praça pública: use para tirar dúvidas, escrever rascunhos e organizar ideias, mas jamais cole senhas, dados bancários ou dados pessoais de clientes. E sempre confira informações de saúde, leis ou finanças.',
      },
      {
        heading: 'Ameaças específicas contra sistemas de IA (MITRE ATLAS)',
        body: 'Assim como existem golpes voltados para bancos e celulares, hoje existem ataques criados especialmente para enganar sistemas de Inteligência Artificial (por exemplo, mandar um texto escondido tentando obrigar a IA a obedecer a um comando malicioso). A matriz oficial que cataloga essas táticas e técnicas adversariais contra sistemas de IA é chamada MITRE ATLAS (Adversarial Threat Landscape for Artificial-Intelligence Systems).',
      },
    ],
    quizStudyPoints: [
      'A matriz de ameaças que cataloga táticas e técnicas adversariais específicas contra sistemas de Inteligência Artificial é a MITRE ATLAS.',
    ],
    everydayExample:
      'Uma mãe recebe ligação com a voz idêntica do filho chorando e pedindo Pix imediato. Ela desliga, liga de volta para o número antigo dele e descobre que era voz clonada por IA.',
    keyTakeaways: [
      'Nunca digite segredos da empresa, senhas ou dados pessoais de clientes em IA pública.',
      'Desconfie de áudios ou vídeos urgentes de parentes pedindo dinheiro — confirme por ligação direta.',
      'O catálogo global de ataques contra sistemas de IA chama-se MITRE ATLAS.',
    ],
    actionChecklist: [
      'Combine uma pergunta/palavra-chave familiar que um golpista ou IA não saberia.',
      'Antes de usar texto da IA na empresa, revise fatos, números e links.',
      'Oriente sua equipe sobre o que pode ou não ser colado em assistentes de IA.',
    ],
    freeTools: [
      { name: 'CISA Secure Our World', url: 'https://www.cisa.gov/secure-our-world', note: 'Conscientização contra golpes modernos.' },
    ],
  },
  23: {
    chapter: 23,
    part: 5,
    simpleTitle: 'Protegendo Serviços Essenciais, Infraestrutura e Fornecedores',
    readTimeMin: 6,
    plainSummary:
      'Mesmo um pequeno negócio depende de serviços essenciais: internet, energia, sistema de emissão de notas, contabilidade e fornecedores. Ter um “Plano B” simples (ex.: rotear o 4G do celular se a internet cair, ter lista impressa de fornecedores) evita que sua empresa pare completamente.',
    detailedSections: [
      {
        heading: 'Plano B simples para pequenos negócios',
        body: 'Teste se você consegue receber pagamentos e emitir pedidos usando apenas o 4G/5G do celular se a internet fixa cair. E mantenha anotados em papel seguro os contatos do contador, banco e suporte técnico.',
      },
      {
        heading: 'Separação segura em grandes infraestruturas (Purdue e IDMZ)',
        body: 'Em hospitais, energia elétrica, água e fábricas (infraestruturas críticas), os sistemas são organizados em andares chamados Níveis da Arquitetura Purdue: nos andares de baixo (Níveis 0 a 3) ficam as máquinas e sensores físicos (OT), e nos andares de cima (Níveis 4 e 5) ficam os computadores de escritório e internet (IT). Para que um e-mail malicioso do escritório nunca chegue diretamente às máquinas críticas, existe uma “sala de quarentena” obrigatória bem no meio — a IDMZ (Nível 3.5), posicionada exatamente entre a rede corporativa (IT, Níveis 4–5) e a rede de controle industrial (OT, Níveis 0–3).',
      },
    ],
    quizStudyPoints: [
      'Na Arquitetura Purdue, a IDMZ (Nível 3.5) fica posicionada entre a rede corporativa (IT, Níveis 4–5) e a rede de controle industrial (OT, Níveis 0–3).',
    ],
    everydayExample:
      'Quando a internet do bairro cai no sábado, a loja continua vendendo usando o roteador 4G do celular e uma maquininha com chip próprio.',
    keyTakeaways: [
      'Tenha sempre um meio alternativo de internet e de contato com clientes.',
      'Exija cuidado básico de quem tem acesso aos dados dos seus clientes.',
      'Em infraestruturas críticas, a IDMZ (Nível 3.5) separa o escritório (IT) da automação (OT).',
    ],
    actionChecklist: [
      'Teste por 5 minutos se você consegue vender/trabalhar usando o 4G/5G do celular.',
      'Salve os dados do seu contador e provedor de internet em um local acessível offline.',
      'Revise quem de fora (ex.: freelancer, agência) ainda tem senha da sua rede social.',
    ],
    freeTools: [
      { name: 'CNCS Portugal (PMEs)', url: 'https://www.cncs.gov.pt/', note: 'Boas práticas gratuitas para negócios.' },
    ],
  },
  24: {
    chapter: 24,
    part: 5,
    simpleTitle: 'Seu Plano de 30 Dias e Como Empresas Evoluem em 12 Meses',
    readTimeMin: 7,
    plainSummary:
      'Parabéns por chegar até aqui! Você não precisa ser especialista em TI para proteger sua família, seus dados e sua pequena empresa. O segredo é começar aos poucos, com passos simples e constantes.',
    detailedSections: [
      {
        heading: 'Para você e sua família: Plano Prático de 30 Dias',
        body: 'Divida em 4 semanas leves: Semana 1 (instale cofre gratuito de senhas e ative 2FA no e-mail, WhatsApp e bancos); Semana 2 (atualize celular/PC/navegador e troque a senha do Wi-Fi); Semana 3 (organize backup 3-2-1-1-0 com cópia em nuvem + HD externo desconectado); Semana 4 (imprima a Cartilha de Emergência e converse com 2 pessoas próximas).',
      },
      {
        heading: 'Para empresas maiores: o Projeto Integrador de 12 Meses',
        body: 'Empresas de médio porte precisam de mais fôlego para mudar cultura, processos e tecnologia sem travar o negócio. No estudo de caso final do curso — o Projeto Integrador da Organização Integrada Alfa (150 colaboradores) — o plano completo distribui 12 entregáveis estruturados ao longo de 12 meses (1 ano), garantindo evolução controlada, verificável e duradoura.',
      },
    ],
    quizStudyPoints: [
      'No Projeto Integrador da Organização Integrada Alfa (150 colaboradores), o horizonte planejado para os 12 entregáveis é de 12 meses.',
    ],
    everydayExample:
      'Um grupo de pequenos comerciantes participa do treinamento da SYGMA AIS e em 30 dias sai de “senhas iguais em tudo e sem backup” para proteção completa com custo zero de licença.',
    keyTakeaways: [
      'Cidadãos e pequenas empresas: apliquem o plano em 4 semanas (30 dias).',
      'Organização Integrada Alfa (150 colaboradores): 12 entregáveis planejados ao longo de 12 meses.',
      'Reavalie sua evolução regularmente usando o Índice COPI deste aplicativo.',
    ],
    actionChecklist: [
      'Compartilhe o conhecimento deste curso com pelo menos 1 familiar ou colega.',
      'Imprima seu Manual e Apostila em PDF para consulta rápida offline.',
      'Emita seu certificado após concluir as perguntas de verificação.',
    ],
    freeTools: [
      { name: 'Cartilha CERT.br', url: 'https://cartilha.cert.br/', note: 'Referência permanente gratuita.' },
      { name: 'Have I Been Pwned', url: 'https://haveibeenpwned.com/', note: 'Monitoramento gratuito de vazamentos.' },
      { name: 'Bitwarden', url: 'https://bitwarden.com/', note: 'Seu cofre de senhas gratuito.' },
    ],
  },
};
