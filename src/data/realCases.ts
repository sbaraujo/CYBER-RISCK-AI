export interface ScamExample {
  id: string;
  number: number;
  audience: 'citizen' | 'sme';
  category: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  severity: 'CRÍTICO' | 'ALTO';
  danger: string;
  realWorldScenario: string;
  warningSignals: string[];
  howResolved: string[];
  freeTool: {
    name: string;
    url: string;
    note: string;
  };
}

export interface GlobalCaseSourceLink {
  label: string;
  url: string;
}

export interface GlobalCaseStudy {
  id: string;
  organization: string;
  period: string;
  sector: string;
  attackType: string;
  actorOrVector: string;
  impactMetric: string;
  image: string;
  imageAlt: string;
  summary: string;
  howContained: string;
  lessonsLearned: string[];
  sources: GlobalCaseSourceLink[];
}

export interface EnterpriseVector {
  title: string;
  description: string;
}

export interface HighlightCase {
  title: string;
  period: string;
  summary: string;
}

export interface PrimaryReportSource {
  name: string;
  focus: string;
  url?: string;
}

export const CITIZEN_SCAMS: ScamExample[] = [
  {
    id: 'cit-phishing',
    number: 1,
    audience: 'citizen',
    category: 'Engenharia Social',
    title: 'Phishing, Smishing e Vishing',
    subtitle: 'E-mails, SMS, WhatsApp ou ligações falsas',
    image: '/src/assets/images/golpe_phishing_sms_1798808358021.jpg',
    imageAlt: 'Pessoa recebendo mensagem SMS suspeita de phishing no celular',
    severity: 'CRÍTICO',
    danger:
      'Criminosos enviam mensagens imitando bancos, Correios, Receita Federal, lojas ou redes sociais pedindo clique em link, senha, código SMS ou pagamento urgente de taxa falsa.',
    realWorldScenario:
      'Uma moradora recebeu SMS dizendo que sua encomenda estava parada na alfândega e precisava pagar R$ 28,90 em até 2 horas. O link levava a uma página idêntica à oficial que clonava o cartão.',
    warningSignals: [
      'Tom de urgência extrema ("sua conta será bloqueada hoje")',
      'Endereço do site estranho ou cheio de letras/números aleatórios',
      'Pedido de código de 6 dígitos enviado por SMS ou WhatsApp',
      'Erros de português ou saudação genérica ("Prezado cliente")',
    ],
    howResolved: [
      'Nunca clique no link da mensagem: abra diretamente o aplicativo oficial do banco ou loja.',
      'Antes de acessar qualquer endereço suspeito, cole o link gratuitamente no VirusTotal ou URLScan.io.',
      'Se informou senha ou cartão, troque a senha imediatamente, ative verificação em 2 etapas (2FA) e avise o banco para bloqueio preventivo.',
    ],
    freeTool: {
      name: 'VirusTotal (Verificar Link Grátis)',
      url: 'https://www.virustotal.com/',
      note: 'Analise qualquer link suspeito em dezenas de antivírus antes de clicar.',
    },
  },
  {
    id: 'cit-crypto',
    number: 2,
    audience: 'citizen',
    category: 'Fraude Financeira',
    title: 'Golpes de Investimento e Criptomoedas',
    subtitle: 'Promessas irreais e "pig butchering" (relacionamento + falso investimento)',
    image: '/src/assets/images/golpe_investimento_cripto_1798808355871.jpg',
    imageAlt: 'Tela de celular exibindo aplicativo falso de lucro acelerado em criptomoedas',
    severity: 'CRÍTICO',
    danger:
      'É o golpe que causa o maior prejuízo financeiro individual. Golpistas prometem retorno alto garantido em plataformas falsas ou criam amizade/romance por semanas antes de convencer a vítima a "investir".',
    realWorldScenario:
      'Um profissional conheceu alguém em aplicativo de mensagens que mostrou prints falsos de lucros diários em cripto. Ao tentar sacar após transferir suas economias, o site exigiu mais depósitos em "taxas de liberação" e desapareceu.',
    warningSignals: [
      'Promessa de lucro rápido, garantido ou sem risco',
      'Plataforma desconhecida com gráficos que sempre sobem',
      'Exigência de pagar "imposto ou taxa extra" para conseguir sacar o próprio dinheiro',
      'Contato novo na internet que rapidamente insiste em falar sobre investimentos',
    ],
    howResolved: [
      'Interrompa imediatamente novos depósitos — golpistas sempre inventam novas taxas para tirar mais dinheiro.',
      'Guarde prints de todas as conversas, endereços de carteira, sites e comprovantes bancários.',
      'Acione o banco (MED/bloqueio cautelar no Pix), registre Boletim de Ocorrência e denuncie a plataforma falsa às autoridades (Polícia/CVM/CMVM).',
    ],
    freeTool: {
      name: 'Registrato — Banco Central (Brasil)',
      url: 'https://www.bcb.gov.br/meubc/registrato',
      note: 'Verifique gratuitamente contas, chaves Pix e empréstimos abertos no seu CPF.',
    },
  },
  {
    id: 'cit-techsupport',
    number: 3,
    audience: 'citizen',
    category: 'Acesso Remoto',
    title: 'Suporte Técnico Falso (Tech Support Scams)',
    subtitle: 'Pop-ups alarmantes e falsos técnicos pedindo controle do computador',
    image: '/src/assets/images/golpe_suporte_falso_1798808356139.jpg',
    imageAlt: 'Alerta falso de vírus ocupando a tela de um computador pessoal',
    severity: 'ALTO',
    danger:
      'Um aviso vermelho com sirene trava o navegador dizendo que o computador está infectado e exibe um telefone de "suporte". Quem liga é convencido a instalar programa de acesso remoto e pagar por um conserto falso ou tem dados bancários roubados.',
    realWorldScenario:
      'Um aposentado viu uma janela travada avisando "seu Windows foi bloqueado por vírus". Na ligação, o falso atendente instalou aplicativo remoto para "limpar o sistema" e tentou fazer transferências enquanto a tela estava compartilhada.',
    warningSignals: [
      'Pop-ups barulhentos com contagem regressiva e telefone 0800 na tela',
      'Empresas reais (Microsoft, Apple, Google) nunca ligam do nada avisando de vírus',
      'Pedido para instalar programas de controle remoto (AnyDesk, TeamViewer etc.)',
      'Cobrança em Pix, vale-presente ou cartão para "remover ameaça"',
    ],
    howResolved: [
      'Feche o navegador pelo Gerenciador de Tarefas (Ctrl+Shift+Esc) ou reinicie o computador — não clique em nada no pop-up.',
      'Se chegou a dar acesso remoto, desligue o Wi-Fi/internet imediatamente, remova o programa suspeito e rode varredura antivírus.',
      'Troque as senhas de e-mail e bancos usando outro aparelho seguro e avise a instituição financeira.',
    ],
    freeTool: {
      name: 'Cartilha de Segurança — CERT.br',
      url: 'https://cartilha.cert.br/',
      note: 'Guia gratuito em português com passo a passo para limpar e proteger o computador.',
    },
  },
  {
    id: 'cit-impostor',
    number: 4,
    audience: 'citizen',
    category: 'Impersonação',
    title: 'Golpe do Impostor (Autoridade, Banco ou Familiar)',
    subtitle: 'Alguém finge ser parente em emergência, polícia, banco ou entregador',
    image: '/src/assets/images/golpe_impostor_voz_1798808359086.jpg',
    imageAlt: 'Pessoa atendendo ligação urgente suspeita de falsificação de voz',
    severity: 'CRÍTICO',
    danger:
      'O golpista cria medo e pressa fingindo ser um filho que trocou de número, um gerente da central antifraude do banco ou um fiscal do governo. Em alguns casos, usa até voz clonada por Inteligência Artificial.',
    realWorldScenario:
      'Uma mãe recebeu mensagem com foto da filha dizendo que o celular caiu na água e precisava pagar um boleto urgente de R$ 2.400. Antes de pagar, ela ligou para o número antigo da filha e descobriu que tudo era mentira.',
    warningSignals: [
      'História dramática pedindo dinheiro rápido e "segredo"',
      'Número desconhecido com foto de perfil de um parente ou logotipo de banco',
      'Recusa em fazer chamada de vídeo ou responder a uma pergunta pessoal',
      'Ligação dizendo que houve compra suspeita e pedindo "transferência de segurança"',
    ],
    howResolved: [
      'Combine uma "palavra-senha secreta da família" para confirmar emergências reais.',
      'Desligue a ligação e ligue você mesmo para o número antigo do parente ou para o telefone oficial no verso do cartão do banco.',
      'Se alguém foi enganado no WhatsApp, avise imediatamente os contatos da pessoa e ative a confirmação em duas etapas no aplicativo.',
    ],
    freeTool: {
      name: 'Diretório 2FA Gratuito',
      url: 'https://2fa.directory/',
      note: 'Aprenda em minutos a ativar verificação em 2 etapas no WhatsApp, e-mail e bancos.',
    },
  },
  {
    id: 'cit-romance-shop',
    number: 5,
    audience: 'citizen',
    category: 'Confiança & Consumo',
    title: 'Golpes de Romance e Compras Online Falsas',
    subtitle: 'Relacionamentos falsos que pedem ajuda ou lojas virtuais que nunca entregam',
    image: '/src/assets/images/golpe_compras_romance_1798808358052.jpg',
    imageAlt: 'Mulher conferindo loja online suspeita com preço irreal no notebook',
    severity: 'ALTO',
    danger:
      'Anúncios em redes sociais exibem produtos caros com descontos absurdos (70%–90% off) em sites falsos que só aceitam Pix. Já nos golpes de romance, perfis inventados conquistam confiança afetiva antes de pedir dinheiro para "viagem, doença ou encomenda".',
    realWorldScenario:
      'Um consumidor comprou um eletrodoméstico anunciado por metade do preço em rede social, pagando via Pix para um CNPJ desconhecido. O site saiu do ar no dia seguinte e o produto nunca foi enviado.',
    warningSignals: [
      'Preços muito abaixo do valor normal de mercado',
      'Pagamento exclusivo via Pix ou transferência, sem opção de cartão com proteção',
      'Loja sem CNPJ/NIF válido, sem telefone fixo ou criada há poucos dias',
      'Pessoa conhecida online que evita vídeo e pede ajuda financeira repetida',
    ],
    howResolved: [
      'Pesquise o nome da loja + "reclamação" ou "golpe" antes de pagar e confira se o recebedor do Pix bate com o nome oficial da empresa.',
      'Prefira cartão de crédito ou carteiras digitais que permitam contestação (chargeback) em compras online.',
      'Guarde anúncios, comprovantes e conversas para abrir reclamação formal, Boletim de Ocorrência e contestação bancária.',
    ],
    freeTool: {
      name: 'URLScan.io (Inspecionar Loja Grátis)',
      url: 'https://urlscan.io/',
      note: 'Veja uma foto segura do site e dados técnicos do domínio antes de comprar.',
    },
  },
];

export const SME_SCAMS: ScamExample[] = [
  {
    id: 'sme-bec',
    number: 6,
    audience: 'sme',
    category: 'Fraude Corporativa',
    title: 'Phishing e BEC (Fraude de E-mail Comercial)',
    subtitle: 'Falsos e-mails do CEO ou fornecedores pedindo troca de conta bancária',
    image: '/src/assets/images/pme_bec_email_1798808374549.jpg',
    imageAlt: 'Executiva financeira analisando e-mail fraudulento de alteração de dados bancários',
    severity: 'CRÍTICO',
    danger:
      'É uma das maiores causas de perdas financeiras em PMEs. Criminosos invadem ou imitam o e-mail de um fornecedor real (ou do próprio diretor) e enviam boleto ou dados bancários alterados bem na hora de um pagamento grande.',
    realWorldScenario:
      'O setor financeiro de uma distribuidora recebeu um e-mail aparentemente idêntico ao de seu fornecedor avisando "mudamos de banco, pague nesta nova conta". Graças à regra interna de ligar para confirmar, evitaram um prejuízo de R$ 180 mil.',
    warningSignals: [
      'Alteração repentina de conta bancária, chave Pix ou CNPJ de pagamento',
      'E-mail do "diretor" pedindo sigilo e transferência urgente fora do horário',
      'Pequena diferença no domínio (ex.: forneced0r.com em vez de fornecedor.com)',
      'Resposta direcionada para um e-mail gratuito (campo Responder Para diferente)',
    ],
    howResolved: [
      'Crie a regra de ouro: toda mudança de dados bancários exige confirmação por ligação telefônica usando um número já cadastrado antes (nunca o do e-mail).',
      'Exija dupla aprovação para transferências acima de um valor definido.',
      'Ative verificação em 2 etapas (2FA) no e-mail corporativo e configure SPF, DKIM e DMARC no domínio.',
    ],
    freeTool: {
      name: 'CISA — Secure Our World (PMEs)',
      url: 'https://www.cisa.gov/secure-our-world',
      note: 'Guia gratuito para pequenas empresas treinarem a equipe contra BEC e phishing.',
    },
  },
  {
    id: 'sme-ransomware',
    number: 7,
    audience: 'sme',
    category: 'Sequestro Digital',
    title: 'Ransomware e Extorsão de Dados',
    subtitle: 'Arquivos criptografados + ameaça de vazar informações de clientes',
    image: '/src/assets/images/pme_ransomware_cadeado_1798808374497.jpg',
    imageAlt: 'Servidores de pequena empresa com tela exibindo cadeado de criptografia ransomware',
    severity: 'CRÍTICO',
    danger:
      'Um vírus invade a rede, criptografa sistemas de gestão, notas fiscais e prontuários, e exige resgate em criptomoedas. Muitos ataques atuais também copiam dados confidenciais para ameaçar publicá-los (dupla extorsão).',
    realWorldScenario:
      'Uma clínica odontológica teve os arquivos dos computadores travados na segunda-feira de manhã. Como mantinha backup semanal em disco externo desconectado da rede, conseguiu formatar as máquinas e retomar os atendimentos sem pagar resgate.',
    warningSignals: [
      'Arquivos mudando de nome/extensão ou não abrindo mais',
      'Aparecimento de arquivo de texto "README_RESGATE" na área de trabalho',
      'Lentidão súbita no servidor e antivírus desativado sozinho',
      'Acesso remoto (RDP) ou VPN expostos sem proteção em 2 etapas',
    ],
    howResolved: [
      'Desconecte imediatamente os computadores afetados do Wi-Fi e do cabo de rede para impedir que o vírus se espalhe.',
      'NÃO pague resgate logo de cara: não há garantia de recuperação. Consulte primeiro o projeto gratuito No More Ransom para verificar se existe chave de desbloqueio.',
      'Aplique a regra de backup 3-2-1-1-0 (mantendo uma cópia offline/imutável desconectada) e teste a restauração regularmente.',
    ],
    freeTool: {
      name: 'No More Ransom (Europol / Polícias)',
      url: 'https://www.nomoreransom.org/pt/',
      note: 'Ferramentas oficiais gratuitas para tentar descriptografar arquivos atingidos.',
    },
  },
  {
    id: 'sme-ato',
    number: 8,
    audience: 'sme',
    category: 'Identidade & Acessos',
    title: 'Roubo de Credenciais e Account Takeover',
    subtitle: 'Senhas vazadas ou reutilizadas abrindo portas para e-mail e nuvem',
    image: '/src/assets/images/pme_roubo_credenciais_1798808374014.jpg',
    imageAlt: 'Teclado corporativo com cadeados digitais simbolizando invasão de conta',
    severity: 'ALTO',
    danger:
      'Funcionários costumam usar a mesma senha do trabalho em sites pessoais. Quando um site vaza (ou um vírus rouba senhas salvas no navegador), o invasor testa o mesmo login no e-mail da empresa, ERP, redes sociais e nuvem.',
    realWorldScenario:
      'A conta de Instagram e o e-mail de uma pequena agência foram tomados após um vazamento de dados antigo em que o gestor usava a mesma senha. A recuperação levou 12 dias e só foi evitada nova invasão após instalar cofre de senhas e 2FA.',
    warningSignals: [
      'Avisos de login vindo de cidades ou países diferentes',
      'Regras automáticas criadas sem permissão no e-mail (encaminhando mensagens)',
      'E-mail ou senha da empresa aparecendo em bancos de vazamentos públicos',
      'Membros da equipe compartilhando a mesma senha de administrador',
    ],
    howResolved: [
      'Verifique periodicamente se os e-mails corporativos aparecem em vazamentos no Have I Been Pwned.',
      'Use um gerenciador de senhas gratuito (Bitwarden ou KeePassXC) para criar senhas únicas em cada sistema.',
      'Ative 2FA obrigatório em e-mail, nuvem, bancos e redes sociais, e remova o acesso de ex-funcionários no mesmo dia do desligamento.',
    ],
    freeTool: {
      name: 'Have I Been Pwned (Checar Vazamentos)',
      url: 'https://haveibeenpwned.com/',
      note: 'Descubra de graça se seu e-mail corporativo já foi exposto em vazamentos.',
    },
  },
  {
    id: 'sme-malware',
    number: 9,
    audience: 'sme',
    category: 'Código Malicioso',
    title: 'Malware, Downloaders e Trojans Disfarçados',
    subtitle: 'Instaladores falsos de Zoom, Teams, ChatGPT, atualizações ou faturas',
    image: '/src/assets/images/pme_malware_download_1798808375200.jpg',
    imageAlt: 'Tela de computador com arquivos suspeitos disfarçados de aplicativos conhecidos',
    severity: 'ALTO',
    danger:
      'Criminosos compram anúncios no topo das buscas ou enviam anexos fingindo ser instaladores do Zoom, Teams, ChatGPT, PDF de nota fiscal ou atualização do navegador. Ao executar, o programa instala espiões que roubam senhas e sessões salvas.',
    realWorldScenario:
      'Um colaborador pesquisou no buscador para baixar o aplicativo de videoconferência, clicou no primeiro anúncio patrocinado e instalou um trojan que capturou cookies do navegador e acessou a conta bancária da empresa.',
    warningSignals: [
      'Arquivo recebido como "fatura.pdf.exe", "comprovante.zip" ou script desconhecido',
      'Site de download diferente do site oficial do fabricante',
      'Alerta do navegador bloqueando arquivo perigoso e alguém pedindo para "ignorar"',
      'Instalador exigindo desativar o antivírus antes de abrir',
    ],
    howResolved: [
      'Baixe programas somente nas lojas oficiais (Microsoft Store, App Store, Google Play) ou no endereço oficial do fabricante.',
      'Antes de abrir qualquer anexo ou instalador inesperado, envie o arquivo para análise gratuita no VirusTotal.',
      'Retire permissão de "administrador" do dia a dia dos funcionários para impedir instalações indevidas silenciosas.',
    ],
    freeTool: {
      name: 'Cloudflare 1.1.1.2 (DNS Contra Malware)',
      url: 'https://one.one.one.one/',
      note: 'DNS gratuito que ajuda a bloquear automaticamente sites que distribuem malware.',
    },
  },
  {
    id: 'sme-supplychain',
    number: 10,
    audience: 'sme',
    category: 'Terceiros & Falhas',
    title: 'Cadeia de Suprimentos e Sistemas sem Atualização',
    subtitle: 'Ataques via fornecedores, plugins, VPNs, firewalls ou apps desatualizados',
    image: '/src/assets/images/pme_supply_chain_1798808376736.jpg',
    imageAlt: 'Rede empresarial ilustrando conexão de fornecedor comprometido chegando aos servidores',
    severity: 'CRÍTICO',
    danger:
      'Mesmo quando a pequena empresa cuida das próprias senhas, invasores entram por softwares de terceiros comprometidos, extensões antigas de site ou roteadores, VPNs e firewalls deixados sem atualização (patch) por meses.',
    realWorldScenario:
      'Uma loja virtual teve dados de clientes copiados porque um plugin antigo de pagamento não era atualizado há dois anos. Após o incidente, a empresa adotou rotina mensal de atualizações e revisou quem tinha acesso remoto.',
    warningSignals: [
      'Equipamentos de internet, câmeras ou servidores rodando versão antiga sem suporte',
      'Fornecedores externos com acesso administrativo 24h sem monitoramento',
      'Plugins e sistemas na nuvem sem dono definido para atualizar',
      'Falta de contrato de proteção de dados (LGPD / RGPD) com prestadores críticos',
    ],
    howResolved: [
      'Ative atualizações automáticas em todos os computadores, celulares, roteadores, sites e plugins essenciais.',
      'Dê a terceiros e técnicos apenas o acesso mínimo necessário (e somente durante o tempo do atendimento).',
      'Mantenha uma lista simples de todos os fornecedores digitais e revise anualmente quem continua autorizado.',
    ],
    freeTool: {
      name: 'CNCS — Boas Práticas para PMEs',
      url: 'https://www.cncs.gov.pt/',
      note: 'Alertas de vulnerabilidades, guias e formação gratuita em língua portuguesa.',
    },
  },
];

export const ENTERPRISE_THREAT_VECTORS: EnterpriseVector[] = [
  {
    title: 'Ransomware sofisticado (multi-extorsão)',
    description: 'Criptografia de operação inteira combinada com roubo de dados, ameaça de publicação e pressão direta a clientes e reguladores.',
  },
  {
    title: 'Cadeia de suprimentos e fornecedores (SaaS, cloud, integradores)',
    description: 'Comprometimento de ferramentas conectadas ou tokens de integração para atingir dezenas ou centenas de clientes simultaneamente.',
  },
  {
    title: 'Comprometimento de e-mail corporativo (BEC avançado)',
    description: 'Fraudes financeiras altamente direcionadas usando contas reais comprometidas, contexto comercial interno e até áudio sintético.',
  },
  {
    title: 'Exploração de vulnerabilidades zero-day em sistemas críticos',
    description: 'Falhas ainda recém-descobertas em ERPs, VPNs, firewalls e servidores expostos antes mesmo de existir correção ampla.',
  },
  {
    title: 'Espionagem estatal / grupos APT',
    description: 'Operações persistentes e silenciosas voltadas a telecomunicações, governo, propriedade intelectual e infraestrutura estratégica.',
  },
  {
    title: 'Ataques a infraestrutura crítica (energia, saúde, transporte, manufatura)',
    description: 'Paralisação de hospitais, fábricas, logística e serviços essenciais com impactos financeiros bilionários e efeito em cadeia.',
  },
];

export const GLOBAL_CASE_STUDIES: GlobalCaseStudy[] = [
  {
    id: 'case-bybit',
    organization: 'Bybit',
    period: 'Fevereiro de 2025',
    sector: 'Corretora de Criptomoedas',
    attackType: 'Roubo massivo de ativos digitais (supply chain / interface de assinatura)',
    actorOrVector: 'Atribuído ao grupo Lazarus',
    impactMetric: '~US$ 1,5 bilhão em Ethereum',
    image: '/src/assets/images/caso_global_cripto_1798808375958.jpg',
    imageAlt: 'Ilustração editorial de grande ataque cibernético a cofre digital e criptoativos',
    summary:
      'Em fevereiro de 2025, um dos maiores roubos de ativos digitais da história atingiu a corretora Bybit, drenando cerca de US$ 1,5 bilhão em Ethereum durante uma operação envolvendo carteira fria (cold wallet).',
    howContained:
      'A empresa comunicou o incidente publicamente de forma transparente, manteve saques ativos com liquidez de emergência, envolveu investigadores de blockchain para rastrear fundos e reforçou validações de assinatura.',
    lessonsLearned: [
      'Aprovar transações exige verificação independente do que realmente está sendo assinado (não confiar só na interface visual).',
      'Transparência rápida e plano de contingência de liquidez reduzem o pânico de clientes e parceiros.',
      'Fornecedores de ferramentas críticas (carteiras/custódia) fazem parte direta do risco de negócio.',
    ],
    sources: [
      {
        label: 'Infosecurity Magazine — Top 10 Cyberattacks of 2025',
        url: 'https://www.infosecurity-magazine.com/news-features/top-10-cyberattacks-of-2025/',
      },
      {
        label: 'BleepingComputer — Biggest Cyberattack Stories of 2025',
        url: 'https://www.bleepingcomputer.com/news/security/the-biggest-cybersecurity-and-cyberattack-stories-of-2025/',
      },
    ],
  },
  {
    id: 'case-jlr',
    organization: 'Jaguar Land Rover (JLR)',
    period: 'Agosto – Outubro de 2025',
    sector: 'Indústria Automotiva / Manufatura',
    attackType: 'Interrupção operacional em larga escala',
    actorOrVector: 'Ataque cibernético afetando produção industrial',
    impactMetric: '~5 semanas parado · ~£1,9 bilhão no Reino Unido',
    image: '/src/assets/images/caso_global_industria_1798808377589.jpg',
    imageAlt: 'Ilustração de linha de montagem industrial paralisada por ataque cibernético',
    summary:
      'Um ataque cibernético atingiu severamente as operações da Jaguar Land Rover, interrompendo fábricas por cerca de cinco semanas e gerando efeito cascata em fornecedores, com impacto econômico estimado em aproximadamente £1,9 bilhão no Reino Unido.',
    howContained:
      'Desligamento controlado de sistemas afetados, retomada gradual e isolada das linhas industriais e coordenação com toda a cadeia de fornecedores dependentes da montadora.',
    lessonsLearned: [
      'Um incidente digital em grande fábrica paralisa empregos, fornecedores e logística no mundo físico.',
      'Separação rigorosa entre rede administrativa (TI) e rede de fábrica (OT) é vital para sobreviver a ataques.',
      'Planos de continuidade (BCP/DRP) precisam prever semanas de operação degradada, não apenas horas.',
    ],
    sources: [
      {
        label: 'Infosecurity Magazine — Top 10 Cyberattacks of 2025',
        url: 'https://www.infosecurity-magazine.com/news-features/top-10-cyberattacks-of-2025/',
      },
      {
        label: 'RedAsiaInc — Cyber Risk Timeline',
        url: 'https://www.redasiainc.com/cyber-risk/timeline',
      },
    ],
  },
  {
    id: 'case-change-healthcare',
    organization: 'Change Healthcare / UnitedHealth',
    period: '2024',
    sector: 'Saúde / Processamento de Seguros',
    attackType: 'Ransomware de alto impacto nacional',
    actorOrVector: 'Grupo ALPHV / BlackCat',
    impactMetric: 'Paralisação massiva de farmácias, pagamentos e clínicas',
    image: '/src/assets/images/caso_global_saude_cloud_1798808377037.jpg',
    imageAlt: 'Ilustração editorial sobre impacto de ciberataques em saúde e nuvem corporativa',
    summary:
      'Ataque de ransomware conduzido pelo grupo ALPHV/BlackCat contra a Change Healthcare (subsidiária da UnitedHealth), interrompendo o processamento de receitas, cobranças médicas e pagamentos em milhares de hospitais, clínicas e farmácias.',
    howContained:
      'Isolamento emergencial da plataforma comprometida, linhas financeiras alternativas para clínicas afetadas, reconstrução de infraestrutura limpa e revisão profunda de autenticação remota.',
    lessonsLearned: [
      'Serviços centralizados sem alternativas criam pontos únicos de falha para todo um setor.',
      'MFA (verificação em duas etapas) obrigatório em todos os portais de acesso remoto teria elevado drasticamente a barreira ao ataque.',
      'Até mesmo cidadãos comuns sentem o impacto na farmácia e no atendimento médico quando um intermediário crítico cai.',
    ],
    sources: [
      {
        label: 'Folha da Segurança — Maiores Ataques Cibernéticos do Mundo',
        url: 'https://folhadaseguranca.com.br/maiores-ataques-ciberneticos-do-mundo/',
      },
    ],
  },
  {
    id: 'case-salesforce-drift',
    organization: 'Salesforce / Salesloft Drift (ShinyHunters)',
    period: '2025',
    sector: 'SaaS / Nuvem Corporativa / Múltiplas Indústrias',
    attackType: 'Ataque à cadeia de suprimentos via integrações OAuth / SaaS',
    actorOrVector: 'Grupo ShinyHunters (exfiltração via integrações)',
    impactMetric: 'Múltiplas grandes empresas afetadas (Qantas, Google, Cisco etc.)',
    image: '/src/assets/images/caso_global_saude_cloud_1798808377037.jpg',
    imageAlt: 'Ilustração sobre conexões SaaS e nuvem afetadas por roubo de dados',
    summary:
      'Campanha de extorsão e roubo de dados explorando integrações de terceiros e credenciais de aplicativos conectados a plataformas SaaS (como Salesloft Drift / Salesforce), afetando grandes marcas globais como Qantas, Google e Cisco.',
    howContained:
      'Revogação imediata de tokens OAuth comprometidos, desconexão temporária de integrações de terceiros afetadas, auditoria de logs de acesso em massa e notificação às empresas e titulares impactados.',
    lessonsLearned: [
      'Aplicativos e conectores integrados à nuvem precisam de revisão contínua e menor privilégio possível.',
      'Tokens de integração roubados permitem baixar dados silenciosamente mesmo sem saber a senha do usuário.',
      'O risco cibernético vai além do próprio servidor: envolve cada ferramenta SaaS conectada.',
    ],
    sources: [
      {
        label: 'BleepingComputer — Biggest Cyberattack Stories of 2025',
        url: 'https://www.bleepingcomputer.com/news/security/the-biggest-cybersecurity-and-cyberattack-stories-of-2025/',
      },
      {
        label: 'Infosecurity Magazine — Top 10 Cyberattacks of 2025',
        url: 'https://www.infosecurity-magazine.com/news-features/top-10-cyberattacks-of-2025/',
      },
    ],
  },
  {
    id: 'case-clop-oracle',
    organization: 'Clop / Oracle E-Business Suite',
    period: '2025',
    sector: 'ERP Corporativo / Múltiplas Organizações',
    attackType: 'Exploração em massa de vulnerabilidade zero-day',
    actorOrVector: 'Grupo de extorsão Clop',
    impactMetric: 'Múltiplas corporações globais alvo de extorsão',
    image: '/src/assets/images/caso_global_saude_cloud_1798808377037.jpg',
    imageAlt: 'Ilustração representando exploração de falha em sistema ERP corporativo',
    summary:
      'Em 2025, o grupo Clop voltou a explorar falhas críticas (zero-day) em software corporativo amplamente utilizado — Oracle E-Business Suite — para extrair grandes volumes de dados e pressionar empresas com ameaças de vazamento.',
    howContained:
      'Aplicação acelerada de correções de emergência (patches), restrição de exposição direta de ERPs na internet, bloqueio de indicadores de comprometimento e auditoria de exfiltração.',
    lessonsLearned: [
      'Sistemas ERP e financeiros não devem ficar expostos diretamente à internet pública.',
      'Velocidade para aplicar patches críticos é determinante para evitar invasões automatizadas em massa.',
      'Ter inventário atualizado de softwares permite saber em minutos se sua empresa está exposta.',
    ],
    sources: [
      {
        label: 'Infosecurity Magazine — Top 10 Cyberattacks of 2025',
        url: 'https://www.infosecurity-magazine.com/news-features/top-10-cyberattacks-of-2025/',
      },
    ],
  },
  {
    id: 'case-asahi',
    organization: 'Asahi (Japão)',
    period: 'Setembro de 2025',
    sector: 'Bebidas / Bens de Consumo / Cadeia Industrial',
    attackType: 'Ransomware com impacto operacional e de distribuição',
    actorOrVector: 'Ransomware corporativo',
    impactMetric: 'Sistemas de pedidos e distribuição paralisados no Japão',
    image: '/src/assets/images/caso_global_industria_1798808377589.jpg',
    imageAlt: 'Ilustração de impacto operacional em indústria de produção e logística',
    summary:
      'Em setembro de 2025, o grupo japonês Asahi sofreu um ataque de ransomware que comprometeu sistemas essenciais de processamento de pedidos e entregas, demonstrando como até setores tradicionais ficam vulneráveis à parada digital.',
    howContained:
      'Ativação de contingência operacional manual, isolamento dos servidores atingidos, investigação forense e recuperação controlada dos sistemas centrais.',
    lessonsLearned: [
      'Empresas de alimentos, bebidas e varejo também são alvos prioritários porque não podem ficar dias sem entregar.',
      'Procedimentos manuais de contingência ajudam a manter entregas críticas funcionando durante uma crise.',
      'Simulações regulares (tabletop) preparam lideranças para decidir rápido sob pressão.',
    ],
    sources: [
      {
        label: 'Infosecurity Magazine — Top 10 Cyberattacks of 2025',
        url: 'https://www.infosecurity-magazine.com/news-features/top-10-cyberattacks-of-2025/',
      },
    ],
  },
  {
    id: 'case-coupang',
    organization: 'Coupang (Coreia do Sul)',
    period: 'Final de 2025',
    sector: 'E-commerce / Varejo Digital',
    attackType: 'Vazamento massivo de dados de clientes',
    actorOrVector: 'Comprometimento e exfiltração de base de dados',
    impactMetric: 'Dezenas de milhões de clientes expostos',
    image: '/src/assets/images/caso_global_saude_cloud_1798808377037.jpg',
    imageAlt: 'Ilustração editorial de vazamento de dados pessoais em grande varejista',
    summary:
      'No final de 2025, um incidente de segurança de grande proporção expôs informações de dezenas de milhões de consumidores da gigante de e-commerce Coupang na Coreia do Sul, reforçando o risco de ataques contra grandes bases de dados pessoais.',
    howContained:
      'Contenção do vetor de acesso, revisão de privilégios internos e externos, cooperação com reguladores e alerta aos usuários para redobrar a atenção contra golpes de phishing pós-vazamento.',
    lessonsLearned: [
      'Vazamentos massivos alimentam ondas de phishing e ligações falsas contra os próprios clientes.',
      'Coletar e reter apenas os dados estritamente necessários (LGPD/RGPD) reduz o estrago em qualquer incidente.',
      'Monitoramento de extrações anormais de dados ajuda a interromper o vazamento mais cedo.',
    ],
    sources: [
      {
        label: 'CM Alliance — Dec 2025 Biggest Cyber Attacks & Data Breaches',
        url: 'https://www.cm-alliance.com/cybersecurity-blog/dec-2025-biggest-cyber-attacks-ransomware-attacks-and-data-breaches',
      },
    ],
  },
];

export const ADDITIONAL_HIGHLIGHTS: HighlightCase[] = [
  {
    title: 'Telecomunicações — Salt Typhoon',
    period: '2024–2025',
    summary:
      'Campanhas de espionagem cibernética estatal infiltradas em operadoras de telecomunicações, destacando riscos em infraestrutura crítica de comunicações.',
  },
  {
    title: 'CDK Global (Fornecedor de TI automotivo)',
    period: '2024',
    summary:
      'Ataque de ransomware em provedor de software que paralisou cerca de 15 mil concessionárias de veículos, ilustrando o impacto em cascata de um único fornecedor.',
  },
  {
    title: 'Cadeia de Suprimentos Cloud / SaaS',
    period: '2024–2026',
    summary:
      'Aumento acelerado de ataques que miram bibliotecas, aplicativos integrados e provedores de nuvem para atingir centenas de empresas de uma só vez.',
  },
];

export const PRIMARY_SOURCES: PrimaryReportSource[] = [
  {
    name: 'Infosecurity Magazine — Top 10 Cyberattacks of 2025',
    focus: 'Resumo documentado dos maiores incidentes globais de 2025 (Bybit, JLR, Salesforce/Drift, Clop/Oracle, Asahi).',
    url: 'https://www.infosecurity-magazine.com/news-features/top-10-cyberattacks-of-2025/',
  },
  {
    name: 'BleepingComputer — Biggest Cyberattack Stories of 2025',
    focus: 'Cobertura técnica detalhada de grandes ataques, extorsões e falhas de cadeia de suprimentos.',
    url: 'https://www.bleepingcomputer.com/news/security/the-biggest-cybersecurity-and-cyberattack-stories-of-2025/',
  },
  {
    name: 'RedAsiaInc — Cyber Risk Timeline',
    focus: 'Linha do tempo de incidentes corporativos e impacto econômico em setores industriais.',
    url: 'https://www.redasiainc.com/cyber-risk/timeline',
  },
  {
    name: 'CM Alliance — Dec 2025 Biggest Cyber Attacks & Data Breaches',
    focus: 'Levantamento mensal de ransomware e vazamentos de dados (incluindo o caso Coupang).',
    url: 'https://www.cm-alliance.com/cybersecurity-blog/dec-2025-biggest-cyber-attacks-ransomware-attacks-and-data-breaches',
  },
  {
    name: 'Folha da Segurança — Maiores Ataques Cibernéticos do Mundo',
    focus: 'Panorama em português incluindo o impacto do ataque à Change Healthcare / UnitedHealth.',
    url: 'https://folhadaseguranca.com.br/maiores-ataques-ciberneticos-do-mundo/',
  },
  {
    name: 'FBI IC3 (2024 / 2025) · Verizon DBIR · Kaspersky / Sophos / ENISA',
    focus: 'Relatórios anuais de referência sobre perdas globais por golpes de investimento, BEC, ransomware e tendências de ameaças.',
  },
];
