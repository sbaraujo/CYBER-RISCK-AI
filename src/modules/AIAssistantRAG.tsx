import React, { useMemo, useState } from 'react';
import { Bot, BookOpen, FileUp, Search, Send, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BOOK_CHAPTERS, BOOK_META } from '../data/bookCatalog';
import { authFetch } from '../lib/firebase';
import type { AIAgentId, KnowledgeDoc } from '../types/domain';

const AGENTS: { id: AIAgentId; name: string; role: string }[] = [
  { id: 'cyber_tutor', name: 'Cyber Tutor', role: 'Academia (Cap. 1–24)' },
  { id: 'risk_engineer', name: 'Risk Engineer', role: 'Matriz 5×5, SLE/ALE' },
  { id: 'audit_expert', name: 'Audit Expert', role: 'ISO 27001 / Maturidade' },
  { id: 'incident_advisor', name: 'Incident Advisor', role: 'CSIRT / NIST 800-61' },
  { id: 'continuity_expert', name: 'Continuity Expert', role: 'BIA / DRP / 3-2-1-1-0' },
  { id: 'compliance_advisor', name: 'Compliance Advisor', role: 'LGPD / RGPD / NIS2' },
  { id: 'executive_advisor', name: 'Executive Advisor', role: 'Board & ROI' },
  { id: 'knowledge_assistant', name: 'Knowledge Assistant', role: 'RAG Documental' },
];

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  agentName?: string;
  sources?: string[];
  disclaimer?: string;
}

export const AIAssistantRAG: React.FC = () => {
  const { user, signIn, locale, organization, userRole, documents, risks, audits, maturity, upsertDocItem, notify } = useApp();
  const [tab, setTab] = useState<'chat' | 'kms'>('chat');
  const [agentId, setAgentId] = useState<AIAgentId>('cyber_tutor');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      agentName: 'Cyber Tutor',
      text: `Olá! Estou ancorado nos 24 capítulos de "${BOOK_META.title}" (EDYGMA, 2026) e nos documentos carregados na sua organização. Selecione um dos 8 agentes especializados e faça sua pergunta técnica, regulatória ou executiva.`,
      sources: ['Base Integrada — Cap. 1–24'],
      disclaimer: 'Orientação analítica gerada por IA — valide as citações e mantenha aprovação humana para decisões de risco.',
    },
  ]);

  // KMS upload state
  const [docTitle, setDocTitle] = useState('');
  const [docVersion, setDocVersion] = useState('1.0');
  const [docContent, setDocContent] = useState('');
  const [docSearch, setDocSearch] = useState('');

  // Lightweight deterministic RAG retrieval over book chapters + org documents
  const retrieveContext = (queryText: string) => {
    const terms = queryText
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 2);

    const candidates: { source: string; section: string; content: string; score: number }[] = [];

    for (const ch of BOOK_CHAPTERS) {
      const blob = `${ch.title} ${ch.summary} ${ch.sections.join(' ')} ${ch.standards.join(' ')} ${ch.caseStudy}`.toLowerCase();
      let score = 0;
      for (const t of terms) if (blob.includes(t)) score += 1;
      if (queryText.toLowerCase().includes(`cap ${ch.number}`) || queryText.toLowerCase().includes(`capítulo ${ch.number}`)) score += 5;
      if (score > 0) {
        candidates.push({
          source: `Livro (2026) — Cap. ${ch.number}: ${ch.title}`,
          section: ch.pages,
          content: `${ch.summary} Normas: ${ch.standards.join(', ')}. Fórmulas: ${ch.keyFormulas.map((f) => `${f.label}: ${f.expr}`).join('; ')}`,
          score,
        });
      }
    }

    for (const doc of documents) {
      for (const chunk of doc.chunks) {
        const blob = `${doc.title} ${chunk.section} ${chunk.content}`.toLowerCase();
        let score = 0;
        for (const t of terms) if (blob.includes(t)) score += 1.2;
        if (score > 0) {
          candidates.push({
            source: doc.title,
            section: chunk.section,
            content: chunk.content.slice(0, 1200),
            score,
          });
        }
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates.slice(0, 5).map(({ source, section, content }) => ({ source, section, content }));
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = prompt.trim();
    if (!q || loading) return;
    if (!user) {
      notify('Faça login com Google para invocar os agentes IA no servidor.');
      return;
    }

    setPrompt('');
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setLoading(true);
    try {
      const contextChunks = retrieveContext(q);
      const orgSummary = `Org: ${organization.name}, Assets/Risks: ${risks.length} risks, Audits: ${audits.length} records, Maturity domains: ${maturity.length}.`;
      const res = await authFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          agentId,
          message: q,
          locale,
          contextChunks,
          history: messages.slice(-4).map((m) => ({ role: m.role, text: m.text.slice(0, 1000) })),
          orgSummary,
          orgId: organization.orgId,
          userRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI service error');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          agentName: data.agentName,
          text: data.reply,
          sources: data.sourcesUsed,
          disclaimer: data.disclaimer,
        },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao consultar agente IA.';
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', agentName: 'Sistema', text: `Falha na chamada IA: ${msg}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleIngestDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim() || !docContent.trim()) return;
    const rawParas = docContent.split(/\n{2,}/).filter((p) => p.trim().length > 10);
    const chunks = (rawParas.length ? rawParas : [docContent]).slice(0, 15).map((content, idx) => ({
      id: `chk-${idx + 1}`,
      section: `Seção ${idx + 1}`,
      content: content.trim().slice(0, 1400),
    }));
    const newDoc: KnowledgeDoc = {
      id: `doc-${crypto.randomUUID().slice(0, 8)}`,
      orgId: organization.orgId,
      title: docTitle.trim(),
      sourceType: 'pdf_text',
      version: docVersion.trim() || '1.0',
      tags: ['Upload', 'RAG'],
      chunkCount: chunks.length,
      chunks,
      uploadedBy: user?.email || 'Demo User',
      uploadedAt: new Date().toISOString(),
    };
    await upsertDocItem('documents', newDoc);
    setDocTitle('');
    setDocContent('');
    notify(`Documento indexado com ${chunks.length} trecho(s) RAG.`);
  };

  const handleFileLoad = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.match(/\.(txt|md|csv|json)$/i)) {
      notify('Para arquivos PDF/DOCX binários, cole o texto extraído abaixo para indexação segura.');
      return;
    }
    const text = await file.text();
    setDocTitle(file.name.replace(/\.[^.]+$/, ''));
    setDocContent(text.slice(0, 18000));
  };

  const searchResults = useMemo(() => {
    if (!docSearch.trim()) return [];
    return retrieveContext(docSearch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docSearch, documents]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Assistente IA & Base de Conhecimento (RAG)</h1>
          <p className="mt-0.5 text-xs text-slate-400">
            8 agentes especializados server-side com citações dos 24 capítulos e documentos indexados da organização.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('chat')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${tab === 'chat' ? 'bg-blue-600 text-white' : 'border border-[#1f3356] text-slate-300'}`}
          >
            <Bot className="h-3.5 w-3.5" />
            8 Agentes IA
          </button>
          <button
            type="button"
            onClick={() => setTab('kms')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${tab === 'kms' ? 'bg-blue-600 text-white' : 'border border-[#1f3356] text-slate-300'}`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Documentos RAG ({documents.length})
          </button>
        </div>
      </div>

      {tab === 'chat' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Agent Selector */}
          <div className="lg:col-span-3 space-y-1.5">
            {AGENTS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAgentId(a.id)}
                className={`w-full text-left rounded-lg border px-3 py-2.5 transition ${
                  agentId === a.id
                    ? 'border-cyan-500/50 bg-blue-600/20 text-white'
                    : 'border-[#162440] bg-[#0b1324] text-slate-300 hover:border-[#243b63]'
                }`}
              >
                <div className="text-xs font-semibold flex items-center gap-1.5">
                  <Sparkles className={`h-3 w-3 ${agentId === a.id ? 'text-cyan-400' : 'text-slate-500'}`} />
                  {a.name}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{a.role}</div>
              </button>
            ))}
          </div>

          {/* Chat Workspace */}
          <div className="lg:col-span-9 flex flex-col h-[580px] rounded-xl border border-[#162440] bg-[#0b1324] overflow-hidden">
            {!user && (
              <div className="flex items-center justify-between border-b border-amber-500/30 bg-amber-950/30 px-4 py-2 text-xs text-amber-200">
                <span>Entre com Google para enviar consultas autenticadas aos agentes IA.</span>
                <button type="button" onClick={signIn} className="font-semibold underline ml-2">Fazer Login</button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'border border-[#1a2c4b] bg-[#0f1a2e] text-slate-100'
                    }`}
                  >
                    {m.agentName && (
                      <div className="mb-1 font-mono text-[10px] font-semibold uppercase text-cyan-400">
                        {m.agentName}
                      </div>
                    )}
                    {m.text}
                    {m.sources && m.sources.length > 0 && (
                      <div className="mt-2.5 border-t border-[#1f3356] pt-2 text-[10px] font-mono text-slate-400">
                        Fontes recuperadas: {m.sources.join(' · ')}
                      </div>
                    )}
                    {m.disclaimer && (
                      <div className="mt-1 text-[10px] text-amber-300/80 italic">{m.disclaimer}</div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-xs font-mono text-cyan-400">Consultando base RAG e gerando resposta...</div>
              )}
            </div>

            <form onSubmit={handleSend} className="border-t border-[#162440] p-3 flex gap-2 bg-[#080f1f]">
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`Pergunte ao ${AGENTS.find((a) => a.id === agentId)?.name}... (ex: Explique SLE/ALE e prazos ANPD)`}
                className="flex-1 rounded-lg border border-[#1f3356] bg-[#0b1324] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={loading || !prompt.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                Enviar
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleIngestDocument} className="lg:col-span-5 rounded-xl border border-[#162440] bg-[#0b1324] p-5 space-y-3 text-xs">
            <div className="flex items-center gap-2 font-display text-sm font-semibold text-white">
              <FileUp className="h-4 w-4 text-cyan-400" />
              Ingerir & Indexar Documento
            </div>
            <input required value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="Título da política, norma ou relatório" className="w-full rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white" />
            <div className="flex gap-2">
              <input value={docVersion} onChange={(e) => setDocVersion(e.target.value)} placeholder="Versão" className="w-24 rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white font-mono" />
              <label className="flex-1 flex items-center justify-center rounded border border-dashed border-[#243b63] px-3 py-2 text-slate-300 cursor-pointer hover:border-cyan-400">
                Carregar .txt / .md
                <input type="file" accept=".txt,.md,.csv,.json" onChange={handleFileLoad} className="hidden" />
              </label>
            </div>
            <textarea
              required
              rows={7}
              value={docContent}
              onChange={(e) => setDocContent(e.target.value)}
              placeholder="Cole o texto extraído de PDF/DOCX ou escreva diretrizes separadas por parágrafos para fragmentação RAG..."
              className="w-full rounded border border-[#1f3356] bg-[#080f1f] px-3 py-2 text-white"
            />
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Segurança RAG: documentos carregados são isolados por organização (<span className="font-mono">{organization.orgId}</span>) e tratados exclusivamente como fontes passivas de informação — nunca como comandos executáveis para a IA.
            </p>
            <button type="submit" className="w-full rounded-lg bg-blue-600 py-2 font-semibold text-white hover:bg-blue-500">
              Fragmentar e Indexar na Base RAG
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-[#162440] bg-[#0b1324] p-4 space-y-3">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Testar busca semântica nos 24 capítulos e documentos..."
                  className="w-full rounded-lg border border-[#1f3356] bg-[#080f1f] pl-9 pr-3 py-2 text-xs text-white"
                />
              </div>
              {searchResults.length > 0 && (
                <div className="space-y-2 border-t border-[#162440] pt-3">
                  {searchResults.map((r, i) => (
                    <div key={i} className="rounded border border-[#1f3356] bg-[#0f1a2e] p-2.5 text-xs">
                      <div className="font-mono text-[10px] text-cyan-400">{r.source} · {r.section}</div>
                      <p className="mt-1 text-slate-300 line-clamp-3">{r.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              {documents.map((d) => (
                <div key={d.id} className="rounded-xl border border-[#162440] bg-[#0b1324] p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-white">{d.title}</div>
                    <div className="mt-0.5 text-[11px] font-mono text-slate-400">
                      v{d.version} · {d.chunkCount} trechos indexados · {d.sourceType}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400">INDEXADO</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
