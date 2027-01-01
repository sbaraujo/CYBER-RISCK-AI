import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type {
  Asset,
  AuditRecord,
  BIAProcess,
  CertificateRecord,
  ContinuityPlan,
  CopiIndexResult,
  CopiSnapshot,
  CyberRisk,
  MaturityDomain,
  Supplier,
} from '../types/domain';
import { formatCurrency } from './riskMath';
import { neutralizeCsvCell } from './security';
import {
  CITIZEN_LESSONS,
  EMERGENCY_GUIDES,
  FREE_TOOLS_DIRECTORY,
  SYGMA_CONTACTS,
} from '../data/citizenCourse';
import { BOOK_CHAPTERS } from '../data/bookCatalog';

function addSygmaFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.2);
    doc.line(14, h - 13, w - 14, h - 13);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(
      `${SYGMA_CONTACTS.company} · ${SYGMA_CONTACTS.email} · WhatsApp BR/LATAM: ${SYGMA_CONTACTS.whatsappBr} · EU/AF: ${SYGMA_CONTACTS.whatsappEu}`,
      14,
      h - 8.5,
    );
    doc.text(`Página ${i} de ${pageCount}`, w - 14, h - 8.5, { align: 'right' });
  }
}

function applyHeader(doc: jsPDF, title: string, orgName: string, subtitle: string) {
  doc.setFillColor(7, 13, 25);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 30, 'F');
  doc.setTextColor(34, 211, 238);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('SYGMA CYBERRISK AI', 14, 11);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(title, 14, 20);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(180, 198, 224);
  doc.text(`${orgName}  |  ${subtitle}  |  ${new Date().toLocaleDateString()}`, 14, 26);
  doc.setTextColor(15, 23, 42);
}

export function exportRiskReportPdf(orgName: string, risks: CyberRisk[], assets: Asset[], locale: 'pt-BR' | 'pt-PT' | 'en') {
  const doc = new jsPDF({ orientation: 'landscape' });
  applyHeader(doc, 'Relatório de Avaliação de Riscos Cibernéticos', orgName, 'Matriz 5×5 & Análise Financeira (SLE / ALE)');

  const totalAle = risks.reduce((s, r) => s + (r.ale || 0), 0);
  const criticalCount = risks.filter((r) => r.inherentLevel === 'CRITICAL').length;
  doc.setFontSize(10);
  doc.text(`Total de Ativos: ${assets.length}    |    Riscos Registrados: ${risks.length}    |    Críticos (Inerente): ${criticalCount}    |    ALE Total Estimado: ${formatCurrency(totalAle, locale)}`, 14, 40);

  autoTable(doc, {
    startY: 46,
    head: [['Código', 'Risco', 'Depto', 'Inerente', 'Residual', 'Tratamento', 'SLE', 'ALE', 'Status']],
    body: risks.map((r) => [
      r.code,
      r.title,
      r.department,
      `${r.inherentScore} (${r.inherentLevel})`,
      `${r.residualScore} (${r.residualLevel})`,
      r.treatment,
      formatCurrency(r.sle, locale),
      formatCurrency(r.ale, locale),
      r.status,
    ]),
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [15, 26, 46] },
  });

  doc.save(`sygma-risk-report-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportAuditMaturityPdf(orgName: string, audits: AuditRecord[], maturity: MaturityDomain[]) {
  const doc = new jsPDF();
  applyHeader(doc, 'Relatório de Auditoria, Conformidade e Maturidade', orgName, 'ISO 27001 / NIST CSF 2.0 / LGPD-RGPD');

  autoTable(doc, {
    startY: 38,
    head: [['Domínio', 'Ref.', 'Requisito', 'Status']],
    body: audits.map((a) => [a.domain, a.controlRef, a.requirement, a.status]),
    styles: { fontSize: 7.5 },
    headStyles: { fillColor: [15, 26, 46] },
  });

  const finalY = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120) + 12;
  doc.setFontSize(11);
  doc.text('Avaliação de Maturidade (Escala 1–5 — distinta de scores de risco)', 14, finalY);

  autoTable(doc, {
    startY: finalY + 5,
    head: [['Domínio', 'Nível Atual', 'Meta', 'Gap', 'Responsável']],
    body: maturity.map((m) => [
      m.domain,
      m.currentLevel.toFixed(1),
      m.targetLevel.toFixed(1),
      (m.targetLevel - m.currentLevel).toFixed(1),
      m.owner,
    ]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [37, 99, 235] },
  });

  doc.save(`sygma-audit-maturity-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportContinuityPlanPdf(orgName: string, bias: BIAProcess[], plans: ContinuityPlan[], locale: 'pt-BR' | 'pt-PT' | 'en') {
  const doc = new jsPDF();
  applyHeader(doc, 'Plano de Continuidade de Negócio & DRP', orgName, 'BIA (RTO / RPO / MTPD) & Estratégia 3-2-1-1-0');

  autoTable(doc, {
    startY: 38,
    head: [['Processo Crítico', 'RTO (h)', 'RPO (h)', 'MTPD (h)', 'Perda/Hora', 'Estratégia']],
    body: bias.map((b) => [b.processName, String(b.rtoHours), String(b.rpoHours), String(b.mtpdHours), formatCurrency(b.hourlyLoss, locale), b.recoveryStrategy]),
    styles: { fontSize: 7.5 },
    headStyles: { fillColor: [15, 26, 46] },
  });

  let y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 100) + 10;
  for (const plan of plans) {
    if (y > 250) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`${plan.type} — ${plan.title} (v${plan.version})`, 14, y);
    y += 6;
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`Backup: ${plan.backupPolicy}`, 14, y);
    y += 5;
    doc.text(`Comunicação: ${plan.commsProtocol}`, 14, y);
    y += 6;
    plan.steps.forEach((step) => {
      doc.text(step, 16, y);
      y += 4.5;
    });
    y += 6;
  }

  doc.save(`sygma-continuity-plan-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportSupplierReportPdf(orgName: string, suppliers: Supplier[]) {
  const doc = new jsPDF();
  applyHeader(doc, 'Relatório de Risco de Terceiros e Fornecedores', orgName, 'Due Diligence & Conformidade Contratual');

  autoTable(doc, {
    startY: 38,
    head: [['Fornecedor', 'Categoria', 'Criticidade', 'DPA LGPD', 'Score', 'Status', 'Ação']],
    body: suppliers.map((s) => [s.name, s.category, s.criticality, s.lgpdDpaSigned ? 'Sim' : 'Pendente', `${s.questionnaireScore}%`, s.status, s.correctiveAction]),
    styles: { fontSize: 7.5 },
    headStyles: { fillColor: [15, 26, 46] },
  });

  doc.save(`sygma-suppliers-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportCertificatePdf(cert: CertificateRecord, orgName: string) {
  const doc = new jsPDF({ orientation: 'landscape' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  doc.setFillColor(7, 13, 25);
  doc.rect(0, 0, w, h, 'F');
  doc.setDrawColor(34, 211, 238);
  doc.setLineWidth(1.5);
  doc.rect(10, 10, w - 20, h - 20);
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.5);
  doc.rect(14, 14, w - 28, h - 28);

  doc.setTextColor(34, 211, 238);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('SYGMA CYBERRISK AI — ACADEMIA DE CYBERSEGURANÇA', w / 2, 42, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.text('CERTIFICADO DE CONCLUSÃO', w / 2, 66, { align: 'center' });

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('Certifica-se que', w / 2, 86, { align: 'center' });

  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(34, 211, 238);
  doc.text(cert.userName, w / 2, 104, { align: 'center' });

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(226, 232, 240);
  doc.text(`concluiu com aproveitamento a trilha "${cert.trackTitle}"`, w / 2, 122, { align: 'center' });
  doc.text(`baseada na obra "Fundamentos de Cybersegurança Prática" (Sérgio Baptista de Araújo, EDYGMA, 2026).`, w / 2, 132, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(148, 163, 184);
  doc.text(`Organização: ${orgName}  |  Capítulos concluídos: ${cert.completedChapters}  |  Nota final: ${cert.score}%`, w / 2, 154, { align: 'center' });
  doc.text(`Emitido em: ${new Date(cert.issuedAt).toLocaleDateString()}  |  Código de Verificação: ${cert.verificationCode}`, w / 2, 166, { align: 'center' });
  doc.setFontSize(9);
  doc.setTextColor(125, 211, 252);
  doc.text(
    `${SYGMA_CONTACTS.company}  ·  ${SYGMA_CONTACTS.email}  ·  BR/LATAM: ${SYGMA_CONTACTS.whatsappBr}  ·  EU/AF: ${SYGMA_CONTACTS.whatsappEu}`,
    w / 2,
    182,
    { align: 'center' },
  );

  doc.save(`certificado-${cert.verificationCode}.pdf`);
}

export function exportCopiReportPdf(
  orgName: string,
  result: CopiIndexResult,
  snapshots: CopiSnapshot[],
) {
  const doc = new jsPDF();
  applyHeader(
    doc,
    'COPI — Índice de Desempenho Organizacional em Cybersegurança',
    orgName,
    result.methodologyVersion,
  );

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Índice Composto Atual: ${result.overallScore.toFixed(1)} / 100 — ${result.bandLabel}`, 14, 40);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(120, 53, 15);
  doc.text(
    'Aviso: O COPI é um índice proprietário de acompanhamento interno e consultivo. Não constitui certificação oficial.',
    14,
    46,
  );
  doc.setTextColor(15, 23, 42);

  autoTable(doc, {
    startY: 52,
    head: [['Dimensão', 'Nota (0–100)', 'Peso (%)', 'Contribuição', 'Base Verificada']],
    body: result.dimensions.map((d) => [
      d.label,
      d.rawScore !== null ? d.rawScore.toFixed(1) : 'Não avaliado',
      `${d.weightPercent.toFixed(1)}%`,
      d.weightedContribution.toFixed(2),
      `${d.dataPoints} (${d.coveragePercent}%)`,
    ]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [15, 26, 46] },
  });

  const yAfterDims =
    ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 110) + 10;

  if (snapshots.length > 0) {
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text('Evolução Histórica (Snapshots Registrados)', 14, yAfterDims);
    autoTable(doc, {
      startY: yAfterDims + 4,
      head: [['Período / Rótulo', 'Data', 'COPI Global', 'Conhec.', 'Gov.', 'Riscos', 'Resil.', 'Melhoria']],
      body: snapshots.map((s) => [
        s.label,
        new Date(s.recordedAt).toLocaleDateString(),
        s.overallScore.toFixed(1),
        s.dimensionScores.knowledge.toFixed(0),
        s.dimensionScores.governance.toFixed(0),
        s.dimensionScores.risks.toFixed(0),
        s.dimensionScores.resilience.toFixed(0),
        s.dimensionScores.continuousImprovement.toFixed(0),
      ]),
      styles: { fontSize: 7.5 },
      headStyles: { fillColor: [37, 99, 235] },
    });
  }

  let yLim =
    ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 180) + 10;
  if (yLim > 250) {
    doc.addPage();
    yLim = 20;
  }
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Limitações Metodológicas Explícitas', 14, yLim);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  result.limitations.forEach((lim) => {
    yLim += 5;
    doc.text(`• ${lim}`, 14, yLim, { maxWidth: 182 });
  });

  doc.save(`sygma-copi-report-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportUserManualPdf(orgName: string) {
  const doc = new jsPDF();
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Cover page
  doc.setFillColor(7, 13, 25);
  doc.rect(0, 0, w, h, 'F');
  doc.setDrawColor(34, 211, 238);
  doc.setLineWidth(1.2);
  doc.rect(12, 12, w - 24, h - 24);

  doc.setTextColor(34, 211, 238);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(SYGMA_CONTACTS.company.toUpperCase(), w / 2, 65, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.text('MANUAL DO USUÁRIO', w / 2, 102, { align: 'center' });
  doc.setFontSize(14);
  doc.text('SYGMA CYBERRISK AI', w / 2, 114, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(
    'Guia Prático para Cidadãos Comuns, Alunos e Pequenas Empresas',
    w / 2,
    132,
    { align: 'center' },
  );
  doc.text(
    'Aprenda a proteger suas contas, senhas, WhatsApp, Pix, Wi-Fi e dados sem precisar ser especialista.',
    w / 2,
    142,
    { align: 'center', maxWidth: 155 },
  );

  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  doc.text(`Organização / Turma: ${orgName}`, w / 2, 185, { align: 'center' });
  doc.text(`Edição: ${new Date().toLocaleDateString()}`, w / 2, 193, { align: 'center' });

  doc.setTextColor(34, 211, 238);
  doc.setFontSize(9.5);
  doc.text(`E-mail: ${SYGMA_CONTACTS.email}`, w / 2, 236, { align: 'center' });
  doc.text(
    `WhatsApp Brasil & LATAM: ${SYGMA_CONTACTS.whatsappBr}`,
    w / 2,
    244,
    { align: 'center' },
  );
  doc.text(
    `WhatsApp Europa & África: ${SYGMA_CONTACTS.whatsappEu}`,
    w / 2,
    252,
    { align: 'center' },
  );

  // Page 2 — How to use the platform
  doc.addPage();
  applyHeader(doc, 'Manual do Usuário — Primeiros Passos', orgName, 'Guia em Linguagem Simples');

  let y = 40;
  doc.setFontSize(11.5);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Como Começar em 3 Passos', 14, y);
  y += 6;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const startSteps = [
    'Passo 1 — Escolha como entrar: Clique em “Explorar Demonstração” para estudar e testar imediatamente sem cadastro, ou em “Entrar com Google” para salvar seu progresso, notas e certificados na nuvem.',
    'Passo 2 — Faça o Curso Prático (Academia Cyber): Todos os 24 capítulos estão resumidos em linguagem simples, com exemplos do dia a dia, checklists práticos e links para ferramentas 100% gratuitas. Você NÃO precisa ter o livro físico para concluir o curso.',
    'Passo 3 — Baixe e imprima seus materiais: Na aba “Manual & PDFs” você encontra esta apostila, o guia rápido de emergência (Pix, WhatsApp, celular roubado) e seu relatório individual de progresso.',
  ];
  startSteps.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, 180);
    doc.text(wrapped, 14, y);
    y += wrapped.length * 4.8 + 2.5;
  });

  y += 4;
  doc.setFontSize(11.5);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Mapa dos Módulos da Plataforma', 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [['Módulo', 'Para que serve (em linguagem simples)', 'Quem mais usa']],
    body: [
      ['Academia Cyber', 'Curso completo com 24 capítulos resumidos, exemplos reais, quizzes e certificados.', 'Cidadãos, alunos e equipes'],
      ['Manual & PDFs', 'Manual do usuário, apostila completa, cartilha de golpes e links gratuitos.', 'Todos os usuários'],
      ['Simulador de Incidentes', 'Jogos práticos de decisão (“O que você faria agora?”) sem risco real.', 'Turmas, famílias e PMEs'],
      ['Painel Executivo & COPI', 'Nota geral de proteção da empresa (0–100) e evolução ao longo do tempo.', 'Donos de PME e consultorias'],
      ['Riscos & Ativos', 'Lista do que é mais importante proteger e plano simples de redução de riscos.', 'PMEs e gestores'],
      ['Auditoria & Maturidade', 'Checklists de boas práticas (senhas, backup, LGPD/RGPD) e evidências.', 'PMEs e consultores'],
      ['Continuidade & DRP', 'Plano B caso falte luz, internet ou ocorra falha grave / vírus.', 'Pequenas e médias empresas'],
      ['Gêmeo Digital', 'Mapa visual mostrando o que para de funcionar se um sistema cair.', 'Gestores e técnicos'],
      ['Assistente IA & Base', 'Tire dúvidas a qualquer hora com assistentes educativos guiados por fontes seguras.', 'Alunos e empresas'],
      ['Administração', 'Configurações da turma/empresa, perfis de acesso e fila offline segura.', 'Administradores SYGMA'],
    ],
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [15, 26, 46] },
  });

  // Page 3 — 30-day roadmap & free tools summary
  doc.addPage();
  applyHeader(doc, 'Plano Prático de 30 Dias & Ferramentas Gratuitas', orgName, 'Custo Zero de Licença');

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('3. Roteiro Recomendado (15 minutos por dia)', 14, 40);
  autoTable(doc, {
    startY: 44,
    head: [['Semana', 'Foco Principal', 'Ações Práticas Imediatas']],
    body: [
      ['Semana 1', 'Senhas & 2FA', 'Instalar cofre gratuito (Bitwarden), criar senhas únicas e ativar verificação em 2 etapas no e-mail, WhatsApp, Instagram e bancos.'],
      ['Semana 2', 'Celular, PC & Wi-Fi', 'Atualizar sistemas e navegadores, trocar senha padrão do roteador Wi-Fi, criar rede “Convidados” e ativar DNS seguro (1.1.1.2).'],
      ['Semana 3', 'Backup Regra 3-2-1', 'Ativar backup automático em nuvem, copiar documentos essenciais para HD externo e desconectar o HD após a cópia.'],
      ['Semana 4', 'Golpes & Emergência', 'Imprimir a Cartilha de Emergência, combinar palavra secreta com família/equipe e testar 2 cenários no Simulador.'],
    ],
    styles: { fontSize: 8.2, cellPadding: 3 },
    headStyles: { fillColor: [37, 99, 235] },
  });

  const yTools = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 100) + 10;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('4. Ferramentas 100% Gratuitas Recomendadas', 14, yTools);
  autoTable(doc, {
    startY: yTools + 4,
    head: [['Ferramenta', 'Categoria', 'Para que serve', 'Link Oficial']],
    body: FREE_TOOLS_DIRECTORY.slice(0, 14).map((tool) => [
      tool.name,
      tool.category,
      tool.description,
      tool.url,
    ]),
    styles: { fontSize: 7.2, cellPadding: 2.2 },
    columnStyles: { 3: { cellWidth: 46 } },
    headStyles: { fillColor: [15, 26, 46] },
  });

  addSygmaFooter(doc);
  doc.save(`sygma-manual-do-usuario-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportCourseWorkbookPdf(orgName: string) {
  const doc = new jsPDF();
  applyHeader(
    doc,
    'Apostila Prática — Curso Completo (24 Capítulos)',
    orgName,
    'Capacitação para Cidadãos Comuns e Pequenas Empresas · SYGMA AIS',
  );

  let y = 38;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Material autossuficiente: você pode estudar todos os 24 módulos sem precisar do livro físico. Inclui exemplos reais, tarefas rápidas e links para ferramentas gratuitas.',
    14,
    y,
    { maxWidth: 182 },
  );
  doc.setTextColor(15, 23, 42);
  y += 10;

  const ensureSpace = (needed: number, chNum: number) => {
    if (y + needed > 270) {
      doc.addPage();
      applyHeader(doc, 'Apostila Prática — Curso Completo (Continuação)', orgName, `Cap. ${chNum}–24`);
      y = 38;
    }
  };

  BOOK_CHAPTERS.forEach((ch) => {
    const lesson = CITIZEN_LESSONS[ch.number];
    if (!lesson) return;
    ensureSpace(45, ch.number);

    doc.setFillColor(241, 245, 249);
    doc.rect(14, y - 4, 182, 8.5, 'F');
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 26, 46);
    doc.text(`Módulo ${String(ch.number).padStart(2, '0')} — ${lesson.simpleTitle}`, 16, y + 1.5, { maxWidth: 178 });
    y += 9;

    doc.setFontSize(8.2);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    const sumLines = doc.splitTextToSize(lesson.plainSummary, 180);
    doc.text(sumLines, 14, y);
    y += sumLines.length * 4 + 2;

    lesson.detailedSections.forEach((sec) => {
      const bLines = doc.splitTextToSize(sec.body, 178);
      ensureSpace(bLines.length * 3.8 + 10, ch.number);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      doc.setTextColor(15, 26, 46);
      doc.text(sec.heading, 14, y);
      y += 4;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(bLines, 16, y);
      y += bLines.length * 3.75 + 2;
    });

    if (lesson.quizStudyPoints.length > 0) {
      ensureSpace(18, ch.number);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(146, 64, 14);
      doc.text('Pontos-chave para a avaliação:', 14, y);
      y += 4;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(69, 26, 3);
      lesson.quizStudyPoints.forEach((pt) => {
        const pLines = doc.splitTextToSize(`• ${pt}`, 176);
        ensureSpace(pLines.length * 3.6 + 2, ch.number);
        doc.text(pLines, 16, y);
        y += pLines.length * 3.6 + 0.8;
      });
      y += 1.5;
      doc.setTextColor(15, 23, 42);
    }

    ensureSpace(16, ch.number);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('Exemplo no dia a dia: ', 14, y);
    doc.setFont('helvetica', 'normal');
    const exLines = doc.splitTextToSize(lesson.everydayExample, 146);
    doc.text(exLines, 47, y);
    y += Math.max(exLines.length * 3.9, 4.5) + 1.5;

    ensureSpace(18, ch.number);
    doc.setFont('helvetica', 'bold');
    doc.text('O que fazer hoje:', 14, y);
    y += 4;
    doc.setFont('helvetica', 'normal');
    lesson.actionChecklist.forEach((act) => {
      const aLines = doc.splitTextToSize(`[ ] ${act}`, 176);
      ensureSpace(aLines.length * 3.7 + 1, ch.number);
      doc.text(aLines, 16, y);
      y += aLines.length * 3.7 + 0.5;
    });

    if (lesson.freeTools.length > 0) {
      doc.setFontSize(7.5);
      doc.setTextColor(3, 105, 161);
      const toolStr = `Ferramentas gratuitas: ${lesson.freeTools.map((t) => `${t.name} (${t.url})`).join(' · ')}`;
      const tLines = doc.splitTextToSize(toolStr, 180);
      ensureSpace(tLines.length * 3.5 + 3, ch.number);
      doc.text(tLines, 14, y + 1);
      y += tLines.length * 3.5 + 2;
      doc.setTextColor(15, 23, 42);
    }

    y += 6;
  });

  addSygmaFooter(doc);
  doc.save(`sygma-apostila-curso-24-modulos-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportEmergencyCheatSheetPdf(orgName: string) {
  const doc = new jsPDF();
  applyHeader(
    doc,
    'Cartilha de Emergência — Golpes & Incidentes Digitais',
    orgName,
    'Imprima e mantenha próximo ao caixa, computador ou quadro da família',
  );

  let y = 40;
  EMERGENCY_GUIDES.forEach((g) => {
    if (y > 235) {
      doc.addPage();
      applyHeader(doc, 'Cartilha de Emergência (Continuação)', orgName, 'Passo a Passo Imediato');
      y = 40;
    }

    doc.setFillColor(g.urgency === 'IMEDIATA' ? 254 : 254, g.urgency === 'IMEDIATA' ? 226 : 243, g.urgency === 'IMEDIATA' ? 226 : 199);
    doc.rect(14, y - 4, 182, 8.5, 'F');
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(g.urgency === 'IMEDIATA' ? 153 : 146, g.urgency === 'IMEDIATA' ? 27 : 64, g.urgency === 'IMEDIATA' ? 27 : 14);
    doc.text(`[${g.urgency}]  ${g.title}`, 16, y + 1.5);
    y += 8.5;

    doc.setFontSize(8.2);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(71, 85, 105);
    doc.text(g.summary, 14, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    g.steps.forEach((st, idx) => {
      const sLines = doc.splitTextToSize(`${idx + 1}. ${st}`, 178);
      doc.text(sLines, 16, y);
      y += sLines.length * 4 + 1;
    });

    if (g.officialLink) {
      doc.setFontSize(7.5);
      doc.setTextColor(3, 105, 161);
      doc.text(`Site oficial gratuito: ${g.officialLink.label} — ${g.officialLink.url}`, 16, y + 1);
      y += 4;
    }
    y += 5;
  });

  // Quick personal contacts box
  if (y > 240) {
    doc.addPage();
    y = 30;
  }
  doc.setDrawColor(15, 26, 46);
  doc.setLineWidth(0.4);
  doc.rect(14, y, 182, 32);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 26, 46);
  doc.text('Anotações Rápidas (Preencha à caneta após imprimir):', 18, y + 7);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Banco principal (telefone verso do cartão): ____________________________', 18, y + 15);
  doc.text('Operadora do celular (bloqueio SIM/IMEI): ______________________________', 18, y + 22);
  doc.text(`Treinamento & Suporte SYGMA AIS: ${SYGMA_CONTACTS.email} | BR: ${SYGMA_CONTACTS.whatsappBr} | EU: ${SYGMA_CONTACTS.whatsappEu}`, 18, y + 29);

  addSygmaFooter(doc);
  doc.save(`sygma-cartilha-emergencia-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportStudentProgressPdf(
  orgName: string,
  userName: string,
  completedChapters: number[],
  quizScores: Record<number, number>,
  certificates: CertificateRecord[],
) {
  const doc = new jsPDF();
  applyHeader(
    doc,
    'Relatório de Progresso do Aluno — Capacitação Digital',
    orgName,
    `Aluno(a): ${userName}`,
  );

  const totalPct = Math.round((completedChapters.length / BOOK_CHAPTERS.length) * 100);
  const scoredValues = Object.values(quizScores);
  const avgScore = scoredValues.length
    ? Math.round(scoredValues.reduce((a, b) => a + b, 0) / scoredValues.length)
    : 0;

  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'bold');
  doc.text(
    `Módulos concluídos: ${completedChapters.length} / ${BOOK_CHAPTERS.length} (${totalPct}%)    |    Média nas avaliações: ${avgScore}%    |    Certificados: ${certificates.length}`,
    14,
    40,
  );

  autoTable(doc, {
    startY: 46,
    head: [['Cap.', 'Tema Prático (Cidadão & PME)', 'Status', 'Melhor Nota']],
    body: BOOK_CHAPTERS.map((ch) => {
      const lesson = CITIZEN_LESSONS[ch.number];
      const done = completedChapters.includes(ch.number);
      const score = quizScores[ch.number];
      return [
        String(ch.number).padStart(2, '0'),
        lesson ? lesson.simpleTitle : ch.title,
        done ? 'Concluído' : 'Pendente',
        typeof score === 'number' ? `${score}%` : '—',
      ];
    }),
    styles: { fontSize: 7.5, cellPadding: 2 },
    headStyles: { fillColor: [15, 26, 46] },
  });

  addSygmaFooter(doc);
  doc.save(`sygma-progresso-aluno-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportCsv(filename: string, headers: string[], rows: (string | number | boolean)[][]) {
  const escape = (val: string | number | boolean) => {
    const safe = neutralizeCsvCell(val);
    if (/[",\n\r]/.test(safe)) return `"${safe.replace(/"/g, '""')}"`;
    return safe;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
