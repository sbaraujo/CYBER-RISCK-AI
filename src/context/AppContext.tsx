import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, authFetch, db, handleFirestoreError, logOut, OperationType, signInWithGoogle } from '../lib/firebase';
import { buildDemoSeedData } from '../data/demoData';
import { DEFAULT_COPI_WEIGHTS, DEFAULT_MATRIX_THRESHOLDS, normalizeCopiWeights } from '../lib/riskMath';
import { isValidRole, type AuthState } from '../lib/rbac';
import {
  enqueueSyncItem,
  getCachedSnapshot,
  listSyncQueue,
  putSyncItem,
  removeSyncItem,
  setCachedSnapshot,
  updateSyncItem,
} from '../lib/offlineDb';
import type {
  Asset,
  AuditFinding,
  AuditRecord,
  BIAProcess,
  CertificateRecord,
  ContinuityPlan,
  CopiSnapshot,
  CopiWeights,
  CyberRisk,
  ExecutiveApproval,
  KRIItem,
  KnowledgeDoc,
  Locale,
  MaturityDomain,
  ModuleId,
  OfflineSyncItem,
  Organization,
  Role,
  SOCEvent,
  Supplier,
  TwinEdgeData,
  TwinNodeData,
  Vulnerability,
} from '../types/domain';

const ALL_MODULES: ModuleId[] = [
  'executive',
  'copi',
  'academy',
  'cases',
  'manual',
  'risks',
  'audit',
  'simulator',
  'continuity',
  'twin',
  'vulnerabilities',
  'intel',
  'suppliers',
  'soc',
  'assistant',
  'admin',
];

const DEMO_ORG_ID = 'demo-sygma-hospital';

function toIsoTimestamp(val: unknown): string | undefined {
  if (!val) return undefined;
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return undefined;
}

function stripDocId<T extends Record<string, unknown>>(item: T): Omit<T, 'id'> {
  const { id: _ignored, ...rest } = item;
  return rest;
}

function buildDemoCopiSnapshots(orgId: string): CopiSnapshot[] {
  return [
    {
      id: 'copi-baseline-m0',
      orgId,
      label: 'Baseline (Mês 0)',
      periodTag: 'M0',
      recordedAt: '2026-07-01T12:00:00.000Z',
      overallScore: 34.2,
      bandLabel: 'Inicial / Exposto',
      weights: { ...DEFAULT_COPI_WEIGHTS },
      dimensionScores: {
        knowledge: 22,
        governance: 38,
        risks: 31,
        resilience: 42,
        continuousImprovement: 38,
      },
      notes: 'Diagnóstico inicial pré-programa de capacitação e revisão de controles (dados de demonstração).',
      recordedBy: 'Sistema (Demo)',
      isDemo: true,
    },
    {
      id: 'copi-cycle-m3',
      orgId,
      label: 'Ciclo 1 (Mês 3)',
      periodTag: 'M3',
      recordedAt: '2026-10-01T12:00:00.000Z',
      overallScore: 51.6,
      bandLabel: 'Em Desenvolvimento',
      weights: { ...DEFAULT_COPI_WEIGHTS },
      dimensionScores: {
        knowledge: 48,
        governance: 52,
        risks: 49,
        resilience: 58,
        continuousImprovement: 51,
      },
      notes: 'Após conclusão dos módulos de fundamentos, segmentação inicial OT/IT e revisão de BIA.',
      recordedBy: 'Sistema (Demo)',
      isDemo: true,
    },
    {
      id: 'copi-review-m6',
      orgId,
      label: 'Revisão (Mês 6)',
      periodTag: 'M6',
      recordedAt: '2027-01-01T12:00:00.000Z',
      overallScore: 63.8,
      bandLabel: 'Estruturado / Gerenciado',
      weights: { ...DEFAULT_COPI_WEIGHTS },
      dimensionScores: {
        knowledge: 61,
        governance: 64,
        risks: 63,
        resilience: 71,
        continuousImprovement: 60,
      },
      notes: 'Após exercícios tabletop trimestrais, política 3-2-1-1-0 WORM e fechamento parcial de achados.',
      recordedBy: 'Sistema (Demo)',
      isDemo: true,
    },
  ];
}

export interface AppContextValue {
  user: User | null;
  authReady: boolean;
  authState: AuthState;
  isSandbox: boolean;
  enterSandbox: (targetModule?: ModuleId) => void;
  exitSandbox: () => void;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  locale: Locale;
  setLocale: (loc: Locale) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  experienceMode: 'basic' | 'expert';
  toggleExperienceMode: () => void;
  activeModule: ModuleId;
  setActiveModule: (mod: ModuleId) => void;
  organization: Organization;
  effectiveRole: Role | null;
  previewRole: Role | null;
  userRole: Role;
  setUserRolePreview: (r: Role | null) => void;
  matrixThresholds: { moderateMin: number; highMin: number; criticalMin: number };
  updateMatrixThresholds: (t: { moderateMin: number; highMin: number; criticalMin: number }) => Promise<void>;
  updateOrgSettings: (patch: Partial<Organization>) => Promise<void>;
  copiWeights: CopiWeights;
  updateCopiWeights: (weights: CopiWeights) => Promise<void>;
  copiSnapshots: CopiSnapshot[];
  recordCopiSnapshot: (snap: CopiSnapshot) => Promise<void>;
  dataLoading: boolean;
  errorBanner: string | null;
  clearError: () => void;
  toast: string | null;
  notify: (msg: string) => void;
  syncQueue: OfflineSyncItem[];
  flushSyncQueue: () => Promise<void>;
  resolveSyncConflict: (itemId: string, decision: 'keep_local' | 'keep_server' | 'dismiss') => Promise<void>;
  simulateOfflineConflict: () => Promise<void>;
  // Domain collections
  assets: Asset[];
  risks: CyberRisk[];
  vulnerabilities: Vulnerability[];
  audits: AuditRecord[];
  findings: AuditFinding[];
  maturity: MaturityDomain[];
  kris: KRIItem[];
  bias: BIAProcess[];
  continuityPlans: ContinuityPlan[];
  suppliers: Supplier[];
  socEvents: SOCEvent[];
  twinNodes: TwinNodeData[];
  twinEdges: TwinEdgeData[];
  approvals: ExecutiveApproval[];
  documents: KnowledgeDoc[];
  certificates: CertificateRecord[];
  completedChapters: number[];
  quizScores: Record<number, number>;
  simulationResults: { id: string; scenarioId: string; title: string; score: number; completedAt: string }[];
  auditLogs: { id: string; action: string; actor: string; target: string; createdAt: string }[];
  // Mutations
  upsertDocItem: <T extends { id: string }>(colName: string, item: T) => Promise<void>;
  deleteDocItem: (colName: string, id: string) => Promise<void>;
  seedDemoIntoOrg: () => Promise<void>;
  markChapterCompleted: (chapterNum: number, score?: number) => Promise<void>;
  recordSimulationResult: (scenarioId: string, title: string, score: number) => Promise<void>;
  issueCertificate: (trackTitle: string, score: number, chapterCount: number) => Promise<CertificateRecord>;
  logAction: (action: string, target: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const makeDefaultDemoOrg = (ownerId = 'sandbox-user'): Organization => ({
  orgId: DEMO_ORG_ID,
  name: 'Organização Integrada Alfa (Demo)',
  sector: 'Saúde / Infraestrutura Crítica',
  country: 'BR',
  plan: 'enterprise',
  ownerId,
  demoMode: true,
  matrixThresholdModerate: DEFAULT_MATRIX_THRESHOLDS.moderateMin,
  matrixThresholdHigh: DEFAULT_MATRIX_THRESHOLDS.highMin,
  matrixThresholdCritical: DEFAULT_MATRIX_THRESHOLDS.criticalMin,
  enabledModules: ALL_MODULES,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authState, setAuthState] = useState<AuthState>('LOADING');
  const [isSandbox, setIsSandbox] = useState(false);
  const [locale, setLocaleState] = useState<Locale>('pt-BR');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [experienceMode, setExperienceMode] = useState<'basic' | 'expert'>('basic');
  const [activeModule, setActiveModule] = useState<ModuleId>('executive');
  const [organization, setOrganization] = useState<Organization>(makeDefaultDemoOrg());
  // Zero implicit privilege: effectiveRole comes strictly from trusted membership doc; previewRole is UI-only
  const [effectiveRole, setEffectiveRole] = useState<Role | null>(null);
  const [previewRole, setPreviewRole] = useState<Role | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [syncQueue, setSyncQueue] = useState<OfflineSyncItem[]>([]);

  // Collections
  const [assets, setAssets] = useState<Asset[]>([]);
  const [risks, setRisks] = useState<CyberRisk[]>([]);
  const [vulnerabilities, setVulnerabilities] = useState<Vulnerability[]>([]);
  const [audits, setAudits] = useState<AuditRecord[]>([]);
  const [findings, setFindings] = useState<AuditFinding[]>([]);
  const [maturity, setMaturity] = useState<MaturityDomain[]>([]);
  const [kris, setKris] = useState<KRIItem[]>([]);
  const [bias, setBias] = useState<BIAProcess[]>([]);
  const [continuityPlans, setContinuityPlans] = useState<ContinuityPlan[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [socEvents, setSocEvents] = useState<SOCEvent[]>([]);
  const [twinNodes, setTwinNodes] = useState<TwinNodeData[]>([]);
  const [twinEdges, setTwinEdges] = useState<TwinEdgeData[]>([]);
  const [approvals, setApprovals] = useState<ExecutiveApproval[]>([]);
  const [documents, setDocuments] = useState<KnowledgeDoc[]>([]);
  const [copiSnapshots, setCopiSnapshots] = useState<CopiSnapshot[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [completedChapters, setCompletedChapters] = useState<number[]>([1, 2]);
  const [quizScores, setQuizScores] = useState<Record<number, number>>({ 1: 100, 2: 100 });
  const [simulationResults, setSimulationResults] = useState<
    { id: string; scenarioId: string; title: string; score: number; completedAt: string }[]
  >([]);
  const [auditLogs, setAuditLogs] = useState<
    { id: string; action: string; actor: string; target: string; createdAt: string }[]
  >([]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }, []);

  const loadSandboxSeed = useCallback(() => {
    const seed = buildDemoSeedData(DEMO_ORG_ID);
    setOrganization(makeDefaultDemoOrg());
    setAssets(seed.assets);
    setRisks(seed.risks);
    setVulnerabilities(seed.vulnerabilities);
    setAudits(seed.audits);
    setFindings(seed.findings);
    setMaturity(seed.maturity);
    setKris(seed.kris);
    setBias(seed.bias);
    setContinuityPlans(seed.continuityPlans);
    setSuppliers(seed.suppliers);
    setSocEvents(seed.socEvents);
    setTwinNodes(seed.twinNodes);
    setTwinEdges(seed.twinEdges);
    setApprovals(seed.approvals);
    setDocuments(seed.documents);
    setCopiSnapshots(buildDemoCopiSnapshots(DEMO_ORG_ID));
    setAuditLogs([
      {
        id: 'log-demo-1',
        action: 'SANDBOX_INITIALIZED',
        actor: 'Sistema',
        target: 'Organização Integrada Alfa (Demo)',
        createdAt: new Date().toISOString(),
      },
    ]);
  }, []);

  const applyTheme = useCallback((next: 'dark' | 'light') => {
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  }, []);

  useEffect(() => {
    const savedLoc = localStorage.getItem('sygma_locale') as Locale | null;
    if (savedLoc === 'pt-BR' || savedLoc === 'pt-PT' || savedLoc === 'en') {
      setLocaleState(savedLoc);
    }
    const savedExp = localStorage.getItem('sygma_exp_mode');
    if (savedExp === 'basic' || savedExp === 'expert') {
      setExperienceMode(savedExp);
    }
    listSyncQueue().then(setSyncQueue).catch(() => {});
  }, []);

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    localStorage.setItem('sygma_locale', loc);
  };

  const toggleTheme = () => {
    applyTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const toggleExperienceMode = () => {
    setExperienceMode((prev) => {
      const next = prev === 'basic' ? 'expert' : 'basic';
      try {
        localStorage.setItem('sygma_exp_mode', next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const loadOrgCollections = useCallback(async (orgId: string) => {
    setDataLoading(true);
    try {
      const fetchCol = async <T,>(sub: string, lim = 80): Promise<T[]> => {
        try {
          const snap = await getDocs(query(collection(db, 'organizations', orgId, sub), limit(lim)));
          return snap.docs.map((d) => ({ ...d.data(), id: d.id } as T));
        } catch (err) {
          console.warn(`Unable to load ${sub}:`, err);
          return [];
        }
      };

      const [
        ast,
        rsk,
        vln,
        aud,
        fnd,
        mat,
        kr,
        bi,
        cp,
        sup,
        soc,
        tn,
        te,
        apr,
        docs,
        prog,
        sim,
        copiSnaps,
      ] = await Promise.all([
        fetchCol<Asset>('assets'),
        fetchCol<CyberRisk>('risks'),
        fetchCol<Vulnerability>('vulnerabilities'),
        fetchCol<AuditRecord>('audits'),
        fetchCol<AuditFinding>('findings'),
        fetchCol<MaturityDomain>('maturity'),
        fetchCol<KRIItem>('kris'),
        fetchCol<BIAProcess>('bia'),
        fetchCol<ContinuityPlan>('continuityPlans'),
        fetchCol<Supplier>('suppliers'),
        fetchCol<SOCEvent>('socEvents'),
        fetchCol<TwinNodeData>('twinNodes'),
        fetchCol<TwinEdgeData>('twinEdges'),
        fetchCol<ExecutiveApproval>('approvals'),
        fetchCol<KnowledgeDoc>('documents'),
        fetchCol<{ id: string; chapter: number; score?: number }>('courseProgress', 50),
        fetchCol<{ id: string; scenarioId: string; title: string; score: number; completedAt: string }>('simulationRuns', 50),
        fetchCol<CopiSnapshot>('copiSnapshots', 40),
      ]);

      // Fetch user's certificates (respecting rules: where('userId', '==', uid) for non-admins)
      const certSnap = auth.currentUser
        ? await getDocs(
            query(
              collection(db, 'organizations', orgId, 'certificates'),
              where('userId', '==', auth.currentUser.uid),
              limit(30),
            ),
          ).catch(() => null)
        : null;

      setAssets(ast);
      setRisks(rsk);
      setVulnerabilities(vln);
      setAudits(aud);
      setFindings(fnd);
      setMaturity(mat);
      setKris(kr);
      setBias(bi);
      setContinuityPlans(cp);
      setSuppliers(sup);
      setSocEvents(soc);
      setTwinNodes(tn);
      setTwinEdges(te);
      setApprovals(apr);
      // Always include book core reference document so RAG works immediately
      const demoBookDoc = buildDemoSeedData(orgId).documents[0];
      setDocuments(docs.length ? docs : [demoBookDoc]);
      if (certSnap) {
        setCertificates(certSnap.docs.map((d) => ({ ...d.data(), id: d.id } as CertificateRecord)));
      }
      if (prog.length) {
        setCompletedChapters(Array.from(new Set(prog.map((p) => p.chapter))).sort((a, b) => a - b));
        const scoreMap: Record<number, number> = {};
        prog.forEach((p) => {
          if (typeof p.score === 'number') scoreMap[p.chapter] = p.score;
        });
        setQuizScores(scoreMap);
      }
      setSimulationResults(sim);
      setCopiSnapshots(
        copiSnaps.sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()),
      );

      await setCachedSnapshot(`org_${orgId}`, { assets: ast, risks: rsk, audits: aud, maturity: mat });
    } catch {
      const cached = await getCachedSnapshot<{ assets: Asset[]; risks: CyberRisk[]; audits: AuditRecord[]; maturity: MaturityDomain[] }>(`org_${orgId}`);
      if (cached) {
        setAssets(cached.assets);
        setRisks(cached.risks);
        setAudits(cached.audits);
        setMaturity(cached.maturity);
      }
      setErrorBanner('Conexão limitada — exibindo dados em cache local.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  const ensureUserAndOrg = useCallback(
    async (firebaseUser: User) => {
      const uid = firebaseUser.uid;
      const userRef = doc(db, 'users', uid);
      try {
        const userSnap = await getDoc(userRef);
        let orgId = `org-${uid.slice(0, 12)}`;
        if (userSnap.exists()) {
          const data = userSnap.data();
          if (data.activeOrgId) orgId = data.activeOrgId;
        } else {
          await setDoc(userRef, {
            uid,
            email: firebaseUser.email || `${uid}@unknown.local`,
            displayName: (firebaseUser.displayName || firebaseUser.email || 'Usuário').slice(0, 120),
            preferredLocale: locale,
            activeOrgId: orgId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const orgRef = doc(db, 'organizations', orgId);
        const orgSnap = await getDoc(orgRef);
        if (!orgSnap.exists()) {
          const batch = writeBatch(db);
          const newOrg: Omit<Organization, 'createdAt' | 'updatedAt'> = {
            orgId,
            name: `Workspace — ${(firebaseUser.displayName || 'Minha Organização').slice(0, 80)}`,
            sector: 'Enterprise / Serviços',
            country: locale === 'pt-PT' ? 'PT' : 'BR',
            plan: 'enterprise',
            ownerId: uid,
            demoMode: true,
            matrixThresholdModerate: DEFAULT_MATRIX_THRESHOLDS.moderateMin,
            matrixThresholdHigh: DEFAULT_MATRIX_THRESHOLDS.highMin,
            matrixThresholdCritical: DEFAULT_MATRIX_THRESHOLDS.criticalMin,
            enabledModules: ALL_MODULES,
          };
          batch.set(orgRef, {
            ...newOrg,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          batch.set(doc(db, 'organizations', orgId, 'members', uid), {
            uid,
            orgId,
            displayName: (firebaseUser.displayName || firebaseUser.email || 'Admin').slice(0, 120),
            department: 'Segurança / TI',
            role: 'org_admin',
            status: 'active',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
          setOrganization({ ...newOrg });
          setEffectiveRole('org_admin');
          setPreviewRole(null);
          setAuthState('AUTHENTICATED');
          await loadOrgCollections(orgId);
        } else {
          const orgData = orgSnap.data() as Organization;
          const legacyModules = Array.isArray(orgData.enabledModules) ? orgData.enabledModules : ALL_MODULES;
          // Preserve backward compatibility for organizations created before COPI, Manual, Casos Reais and Threat Intel existed
          const withCopi = legacyModules.includes('copi') ? legacyModules : ['executive', 'copi', ...legacyModules.filter((m) => m !== 'executive')];
          const withManual = withCopi.includes('manual') ? withCopi : [...withCopi, 'manual'];
          const withCases = withManual.includes('cases') ? withManual : [...withManual, 'cases'];
          const mergedModules = (withCases.includes('intel') ? withCases : [...withCases, 'intel']) as ModuleId[];
          setOrganization({ ...orgData, orgId, enabledModules: mergedModules });
          const memSnap = await getDoc(doc(db, 'organizations', orgId, 'members', uid));
          if (memSnap.exists()) {
            const memData = memSnap.data();
            if (memData.status === 'active' && isValidRole(memData.role)) {
              setEffectiveRole(memData.role);
              setPreviewRole(null);
              setAuthState('AUTHENTICATED');
              await loadOrgCollections(orgId);
            } else {
              setEffectiveRole(null);
              setPreviewRole(null);
              setAuthState('ACCESS_DENIED');
              setErrorBanner('Acesso negado: sua associação à organização não está ativa ou não possui papel válido.');
            }
          } else {
            setEffectiveRole(null);
            setPreviewRole(null);
            setAuthState('ACCESS_DENIED');
            setErrorBanner('Acesso negado: nenhum registro de associação encontrado para esta organização.');
          }
        }
      } catch (err) {
        console.error('Auth/org bootstrap error:', err);
        setEffectiveRole(null);
        setAuthState('ACCESS_DENIED');
        setErrorBanner('Erro ao carregar organização na nuvem. Verifique sua conexão e permissões.');
      }
    },
    [loadOrgCollections, locale],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        setIsSandbox(false);
        setAuthState('LOADING');
        await ensureUserAndOrg(u);
      } else {
        setEffectiveRole(null);
        setPreviewRole(null);
        setAuthState('UNAUTHENTICATED');
      }
    });
    return unsub;
  }, [ensureUserAndOrg]);

  const enterSandbox = (targetModule?: ModuleId) => {
    setIsSandbox(true);
    setEffectiveRole(null);
    setPreviewRole('student');
    loadSandboxSeed();
    if (targetModule) {
      setActiveModule(targetModule);
    }
  };

  const exitSandbox = () => {
    setIsSandbox(false);
    setPreviewRole(null);
  };

  const signIn = async () => {
    setErrorBanner(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled or failed.';
      setErrorBanner(msg);
    }
  };

  const signOutUser = async () => {
    await logOut();
    setIsSandbox(false);
    setEffectiveRole(null);
    setPreviewRole(null);
    setAuthState('UNAUTHENTICATED');
    setAssets([]);
    setRisks([]);
  };

  const updateLocalCollection = useCallback((colName: string, id: string, item: unknown | null) => {
    const patchList = <T extends { id: string }>(setter: React.Dispatch<React.SetStateAction<T[]>>) => {
      setter((prev) => {
        if (item === null) return prev.filter((x) => x.id !== id);
        const idx = prev.findIndex((x) => x.id === id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = item as T;
          return next;
        }
        return [item as T, ...prev];
      });
    };
    switch (colName) {
      case 'assets': patchList(setAssets); break;
      case 'risks': patchList(setRisks); break;
      case 'vulnerabilities': patchList(setVulnerabilities); break;
      case 'audits': patchList(setAudits); break;
      case 'findings': patchList(setFindings); break;
      case 'maturity': patchList(setMaturity); break;
      case 'kris': patchList(setKris); break;
      case 'bia': patchList(setBias); break;
      case 'continuityPlans': patchList(setContinuityPlans); break;
      case 'suppliers': patchList(setSuppliers); break;
      case 'socEvents': patchList(setSocEvents); break;
      case 'twinNodes': patchList(setTwinNodes); break;
      case 'twinEdges': patchList(setTwinEdges); break;
      case 'approvals': patchList(setApprovals); break;
      case 'documents': patchList(setDocuments); break;
      case 'copiSnapshots': patchList(setCopiSnapshots); break;
      default: break;
    }
  }, []);

  const logAction = useCallback(
    async (action: string, target: string) => {
      const entry = {
        id: `log-${crypto.randomUUID().slice(0, 12)}`,
        action,
        actor: user?.email || 'Sandbox User',
        target,
        createdAt: new Date().toISOString(),
      };
      setAuditLogs((prev) => [entry, ...prev].slice(0, 100));
      if (user && !isSandbox) {
        try {
          await setDoc(doc(db, 'organizations', organization.orgId, 'auditLogs', entry.id), {
            orgId: organization.orgId,
            action: entry.action,
            actor: entry.actor,
            target: entry.target,
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-blocking audit log write failure
        }
        if (navigator.onLine) {
          authFetch('/api/v1/audit/log', {
            method: 'POST',
            body: JSON.stringify({
              orgId: organization.orgId,
              action: entry.action,
              target: entry.target,
            }),
          }).catch(() => {});
        }
      }
    },
    [isSandbox, organization.orgId, user],
  );

  const upsertDocItem = useCallback(
    async <T extends { id: string }>(colName: string, item: T) => {
      updateLocalCollection(colName, item.id, item);
      if (!user || isSandbox) {
        notify('Salvo localmente (modo demonstração)');
        return;
      }
      if (!navigator.onLine) {
        const rawRec = item as unknown as Record<string, unknown>;
        const labelCandidate =
          (typeof rawRec.name === 'string' && rawRec.name) ||
          (typeof rawRec.title === 'string' && rawRec.title) ||
          (typeof rawRec.code === 'string' && rawRec.code) ||
          item.id;
        const queued = await enqueueSyncItem({
          orgId: organization.orgId,
          collection: colName,
          docId: item.id,
          operation: rawRec.updatedAt ? 'update' : 'create',
          payload: rawRec,
          baseUpdatedAt: toIsoTimestamp(rawRec.updatedAt),
          localLabel: String(labelCandidate),
          userId: user.uid,
        });
        setSyncQueue((prev) => [...prev, queued]);
        notify('Offline: salvo na fila de sincronização com verificação de conflitos.');
        return;
      }
      const pathStr = `organizations/${organization.orgId}/${colName}/${item.id}`;
      try {
        const ref = doc(db, 'organizations', organization.orgId, colName, item.id);
        const cleanData = stripDocId(item as unknown as Record<string, unknown>);
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          const prev = existingSnap.data();
          await setDoc(ref, {
            ...cleanData,
            orgId: organization.orgId,
            createdBy: prev.createdBy || user.uid,
            createdAt: prev.createdAt || serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ...cleanData,
            orgId: organization.orgId,
            createdBy: (cleanData.createdBy as string) || user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await logAction(`UPSERT_${colName.toUpperCase()}`, item.id);
        notify('Salvo com sucesso na nuvem.');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, pathStr);
      }
    },
    [isSandbox, logAction, notify, organization.orgId, updateLocalCollection, user],
  );

  const deleteDocItem = useCallback(
    async (colName: string, id: string) => {
      updateLocalCollection(colName, id, null);
      if (!user || isSandbox) {
        notify('Removido localmente.');
        return;
      }
      if (!navigator.onLine) {
        const queued = await enqueueSyncItem({
          orgId: organization.orgId,
          collection: colName,
          docId: id,
          operation: 'delete',
          payload: { id },
          localLabel: `Exclusão: ${colName}/${id}`,
          userId: user.uid,
        });
        setSyncQueue((prev) => [...prev, queued]);
        notify('Offline: exclusão enfileirada para sincronização.');
        return;
      }
      const pathStr = `organizations/${organization.orgId}/${colName}/${id}`;
      try {
        await deleteDoc(doc(db, 'organizations', organization.orgId, colName, id));
        await logAction(`DELETE_${colName.toUpperCase()}`, id);
        notify('Registro excluído.');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, pathStr);
      }
    },
    [isSandbox, logAction, notify, organization.orgId, updateLocalCollection, user],
  );

  const seedDemoIntoOrg = useCallback(async () => {
    const seed = buildDemoSeedData(organization.orgId);
    const demoCopi = buildDemoCopiSnapshots(organization.orgId);
    if (!user || isSandbox) {
      loadSandboxSeed();
      notify('Caso de demonstração (Hospital / BMS / ERP) carregado.');
      return;
    }
    setDataLoading(true);
    setErrorBanner(null);
    try {
      const sections: { col: string; items: { id: string }[]; max: number }[] = [
        { col: 'assets', items: seed.assets, max: 6 },
        { col: 'risks', items: seed.risks, max: 4 },
        { col: 'vulnerabilities', items: seed.vulnerabilities, max: 3 },
        { col: 'audits', items: seed.audits, max: 7 },
        { col: 'findings', items: seed.findings, max: 3 },
        { col: 'maturity', items: seed.maturity, max: 8 },
        { col: 'kris', items: seed.kris, max: 4 },
        { col: 'bia', items: seed.bias, max: 3 },
        { col: 'continuityPlans', items: seed.continuityPlans, max: 2 },
        { col: 'suppliers', items: seed.suppliers, max: 3 },
        { col: 'socEvents', items: seed.socEvents, max: 2 },
        { col: 'twinNodes', items: seed.twinNodes, max: 8 },
        { col: 'twinEdges', items: seed.twinEdges, max: 10 },
        { col: 'approvals', items: seed.approvals, max: 2 },
        { col: 'documents', items: seed.documents, max: 2 },
        { col: 'copiSnapshots', items: demoCopi, max: 3 },
      ];

      // Check which demo document IDs already exist so re-running never trips immutable createdAt/createdBy update rules
      const existingIdsByCol: Record<string, Set<string>> = {};
      await Promise.all(
        sections.map(async ({ col }) => {
          try {
            const snap = await getDocs(query(collection(db, 'organizations', organization.orgId, col), limit(100)));
            existingIdsByCol[col] = new Set(snap.docs.map((d) => d.id));
          } catch {
            existingIdsByCol[col] = new Set();
          }
        }),
      );

      const batch = writeBatch(db);
      let writtenCount = 0;
      sections.forEach(({ col, items, max }) => {
        const existingSet = existingIdsByCol[col] || new Set<string>();
        items.slice(0, max).forEach((item) => {
          if (existingSet.has(item.id)) return;
          const cleanItem = stripDocId(item as unknown as Record<string, unknown>);
          // Preserve createdBy/createdAt/updatedAt & omit 'id' so strict hasOnly rules pass cleanly
          batch.set(doc(db, 'organizations', organization.orgId, col, item.id), {
            ...cleanItem,
            orgId: organization.orgId,
            isDemo: true,
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          writtenCount += 1;
        });
      });

      if (writtenCount > 0) {
        await batch.commit();
        await logAction('SEED_DEMO_DATA', `${organization.orgId} (${writtenCount} registros)`);
      }
      await loadOrgCollections(organization.orgId);
      notify(
        writtenCount > 0
          ? `Caso Demo do Hospital carregado com sucesso (${writtenCount} registros gravados)!`
          : 'Caso Demo do Hospital já estava carregado e atualizado na organização.',
      );
    } catch (err) {
      console.error('Demo seed error:', err);
      const detail = err instanceof Error ? err.message : 'erro de permissão ou conexão';
      setErrorBanner(`Não foi possível gravar os dados de demonstração na nuvem (${detail}).`);
    } finally {
      setDataLoading(false);
    }
  }, [isSandbox, loadOrgCollections, loadSandboxSeed, logAction, notify, organization.orgId, user]);

  const updateMatrixThresholds = async (t: { moderateMin: number; highMin: number; criticalMin: number }) => {
    setOrganization((prev) => ({
      ...prev,
      matrixThresholdModerate: t.moderateMin,
      matrixThresholdHigh: t.highMin,
      matrixThresholdCritical: t.criticalMin,
    }));
    if (user && !isSandbox) {
      try {
        await updateDoc(doc(db, 'organizations', organization.orgId), {
          matrixThresholdModerate: t.moderateMin,
          matrixThresholdHigh: t.highMin,
          matrixThresholdCritical: t.criticalMin,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Threshold update failed:', err);
      }
    }
    notify('Limites da matriz 5×5 atualizados.');
  };

  const updateOrgSettings = async (patch: Partial<Organization>) => {
    setOrganization((prev) => ({ ...prev, ...patch }));
    if (user && !isSandbox) {
      try {
        await updateDoc(doc(db, 'organizations', organization.orgId), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Org settings update failed:', err);
      }
    }
    notify('Configurações da organização atualizadas.');
  };

  const markChapterCompleted = async (chapterNum: number, score?: number) => {
    setCompletedChapters((prev) => (prev.includes(chapterNum) ? prev : [...prev, chapterNum].sort((a, b) => a - b)));
    if (typeof score === 'number') {
      setQuizScores((prev) => ({ ...prev, [chapterNum]: Math.max(prev[chapterNum] ?? 0, score) }));
    }
    if (user && !isSandbox) {
      try {
        const docId = `prog-${user.uid.slice(0, 8)}-ch${chapterNum}`;
        await setDoc(doc(db, 'organizations', organization.orgId, 'courseProgress', docId), {
          orgId: organization.orgId,
          chapter: chapterNum,
          score: score ?? 100,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking
      }
    }
  };

  const recordSimulationResult = async (scenarioId: string, title: string, score: number) => {
    const rec = {
      id: `simrun-${crypto.randomUUID().slice(0, 10)}`,
      scenarioId,
      title,
      score,
      completedAt: new Date().toISOString(),
    };
    setSimulationResults((prev) => [rec, ...prev]);
    if (user && !isSandbox) {
      try {
        await setDoc(doc(db, 'organizations', organization.orgId, 'simulationRuns', rec.id), {
          ...rec,
          orgId: organization.orgId,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking
      }
    }
    notify(`Simulação concluída — pontuação ${score}%`);
  };

  const issueCertificate = async (trackTitle: string, score: number, chapterCount: number): Promise<CertificateRecord> => {
    const cert: CertificateRecord = {
      id: `cert-${crypto.randomUUID().slice(0, 10)}`,
      orgId: organization.orgId,
      userId: user?.uid || 'sandbox-user',
      userName: user?.displayName || user?.email || 'Participante',
      trackTitle,
      score,
      completedChapters: chapterCount,
      issuedAt: new Date().toISOString(),
      verificationCode: `SYG-${Math.random().toString(36).slice(2, 8).toUpperCase()}-2027`,
    };
    setCertificates((prev) => [cert, ...prev]);
    if (user && !isSandbox) {
      try {
        await setDoc(doc(db, 'organizations', organization.orgId, 'certificates', cert.id), {
          ...cert,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking
      }
    }
    notify('Certificado emitido com código de verificação.');
    return cert;
  };

  const updateCopiWeights = async (weights: CopiWeights) => {
    const normalized = normalizeCopiWeights(weights);
    setOrganization((prev) => ({ ...prev, copiWeights: normalized }));
    if (user && !isSandbox) {
      try {
        await updateDoc(doc(db, 'organizations', organization.orgId), {
          copiWeights: normalized,
          updatedAt: serverTimestamp(),
        });
        await logAction('UPDATE_COPI_WEIGHTS', JSON.stringify(normalized));
      } catch (err) {
        console.warn('COPI weights update failed:', err);
      }
    }
    notify('Pesos do índice COPI atualizados (normalizados para 100%).');
  };

  const recordCopiSnapshot = async (snap: CopiSnapshot) => {
    setCopiSnapshots((prev) =>
      [...prev.filter((s) => s.id !== snap.id), snap].sort(
        (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime(),
      ),
    );
    if (user && !isSandbox) {
      try {
        await setDoc(doc(db, 'organizations', organization.orgId, 'copiSnapshots', snap.id), {
          ...snap,
          orgId: organization.orgId,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await logAction('RECORD_COPI_SNAPSHOT', `${snap.label} (${snap.overallScore})`);
      } catch (err) {
        console.warn('COPI snapshot write failed:', err);
      }
    }
    notify(`Snapshot COPI "${snap.label}" registrado (${snap.overallScore.toFixed(1)}).`);
  };

  const flushSyncQueue = async () => {
    if (!user || isSandbox || !navigator.onLine) return;
    const items = await listSyncQueue();
    let conflictCount = 0;
    let syncedCount = 0;
    for (const item of items) {
      // Never auto-overwrite items flagged as conflict — require explicit human approval
      if (item.status === 'conflict') {
        conflictCount += 1;
        continue;
      }
      try {
        const ref = doc(db, 'organizations', item.orgId, item.collection, item.docId);
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists() && item.baseUpdatedAt) {
          const data = existingSnap.data();
          const serverUpdatedAt = toIsoTimestamp(data.updatedAt);
          if (serverUpdatedAt && new Date(serverUpdatedAt).getTime() > new Date(item.baseUpdatedAt).getTime() + 1000) {
            const sanitizedServer: Record<string, unknown> = {};
            Object.entries(data).forEach(([k, v]) => {
              sanitizedServer[k] = k === 'updatedAt' || k === 'createdAt' ? toIsoTimestamp(v) ?? String(v) : v;
            });
            await updateSyncItem({
              ...item,
              status: 'conflict',
              serverUpdatedAt,
              serverPayload: sanitizedServer,
              conflictReason:
                'Registro alterado na nuvem após a edição offline. Aprovação humana necessária para evitar sobrescrita silenciosa.',
            });
            conflictCount += 1;
            continue;
          }
        }
        if (item.operation === 'delete') {
          if (existingSnap.exists()) {
            await deleteDoc(ref);
          }
          await removeSyncItem(item.id);
          syncedCount += 1;
          continue;
        }
        const cleanPayload = stripDocId(item.payload as Record<string, unknown>);
        if (existingSnap.exists()) {
          const prev = existingSnap.data();
          await setDoc(ref, {
            ...cleanPayload,
            orgId: item.orgId,
            createdBy: prev.createdBy || user.uid,
            createdAt: prev.createdAt || serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ...cleanPayload,
            orgId: item.orgId,
            createdBy: (cleanPayload.createdBy as string) || user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await removeSyncItem(item.id);
        syncedCount += 1;
      } catch (err) {
        await updateSyncItem({
          ...item,
          retries: item.retries + 1,
          status: 'failed',
          error: err instanceof Error ? err.message : 'Sync failed',
        });
      }
    }
    const remaining = await listSyncQueue();
    setSyncQueue(remaining);
    if (conflictCount > 0) {
      await logAction('SYNC_CONFLICTS_DETECTED', `${conflictCount} divergência(s) aguardando aprovação`);
      notify(`${conflictCount} conflito(s) detectado(s)! Revise em Administração.`);
    } else {
      notify(remaining.length === 0 ? `${syncedCount} item(ns) sincronizado(s).` : `${remaining.length} item(ns) ainda pendente(s).`);
    }
  };

  const resolveSyncConflict = async (
    itemId: string,
    decision: 'keep_local' | 'keep_server' | 'dismiss',
  ) => {
    const items = await listSyncQueue();
    const target = items.find((i) => i.id === itemId);
    if (!target) return;

    if (decision === 'keep_local') {
      updateLocalCollection(target.collection, target.docId, target.payload);
      if (user && !isSandbox && navigator.onLine) {
        try {
          const ref = doc(db, 'organizations', target.orgId, target.collection, target.docId);
          const cleanPayload = stripDocId(target.payload as Record<string, unknown>);
          const existingSnap = await getDoc(ref);
          if (existingSnap.exists()) {
            const prev = existingSnap.data();
            await setDoc(ref, {
              ...cleanPayload,
              orgId: target.orgId,
              createdBy: prev.createdBy || user.uid,
              createdAt: prev.createdAt || serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(ref, {
              ...cleanPayload,
              orgId: target.orgId,
              createdBy: (cleanPayload.createdBy as string) || user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.warn('Conflict resolution write failed:', err);
          setErrorBanner('Falha ao gravar versão local aprovada na nuvem.');
          return;
        }
      }
      await logAction('SYNC_CONFLICT_APPROVED_LOCAL', `${target.collection}/${target.docId}`);
      notify('Versão local aprovada e aplicada.');
    } else if (decision === 'keep_server') {
      if (target.serverPayload) {
        updateLocalCollection(target.collection, target.docId, target.serverPayload);
      }
      await logAction('SYNC_CONFLICT_ACCEPTED_SERVER', `${target.collection}/${target.docId}`);
      notify('Versão do servidor mantida.');
    } else {
      await logAction('SYNC_CONFLICT_DISMISSED', `${target.collection}/${target.docId}`);
      notify('Item removido da fila de sincronização.');
    }

    await removeSyncItem(itemId);
    setSyncQueue(await listSyncQueue());
  };

  const simulateOfflineConflict = async () => {
    const sampleRisk = risks[0];
    const docId = sampleRisk?.id || 'rsk-demo-conflict';
    const baseTime = new Date(Date.now() - 3600 * 1000).toISOString();
    const serverTime = new Date().toISOString();
    const conflictId = `conflict-${crypto.randomUUID().slice(0, 8)}`;
    const nowMs = Date.now();
    const conflictItem: OfflineSyncItem = {
      id: conflictId,
      operationId: conflictId,
      orgId: organization.orgId,
      tenantId: organization.orgId,
      collection: 'risks',
      docId,
      entityId: docId,
      operation: 'update',
      operationType: 'UPDATE',
      localLabel: sampleRisk ? `${sampleRisk.code} — ${sampleRisk.title}` : 'RSK-001 — Ransomware ERP/HIS',
      payload: {
        ...(sampleRisk || { id: docId, code: 'RSK-001', title: 'Ransomware ERP/HIS' }),
        residualScore: 9,
        residualLevel: 'MODERATE',
        status: 'in_treatment',
        justification: 'Edição offline: MFA e backup WORM aplicados pelo analista em campo.',
      },
      serverPayload: {
        ...(sampleRisk || { id: docId, code: 'RSK-001', title: 'Ransomware ERP/HIS' }),
        residualScore: 15,
        residualLevel: 'HIGH',
        status: 'pending_approval',
        justification: 'Revisão paralela na nuvem: auditor manteve severidade ALTA aguardando teste de restore.',
      },
      createdAt: nowMs,
      timestamp: new Date(nowMs).toISOString(),
      userId: user?.uid || 'sandbox-user',
      baseVersion: baseTime,
      retries: 0,
      retryCount: 0,
      status: 'conflict',
      synchronizationStatus: 'conflict',
      baseUpdatedAt: baseTime,
      serverUpdatedAt: serverTime,
      conflictReason:
        'Divergência detectada: o registro foi atualizado por outro auditor antes da reconexão. Aprovação humana obrigatória.',
    };
    await putSyncItem(conflictItem);
    setSyncQueue(await listSyncQueue());
    await logAction('SIMULATED_SYNC_CONFLICT', `${conflictItem.collection}/${conflictItem.docId}`);
    notify('Conflito de demonstração adicionado à fila para revisão.');
  };

  // UI-only role display: never elevates backend/Firestore privileges
  const resolvedUiRole: Role = previewRole ?? effectiveRole ?? (isSandbox ? 'student' : 'readonly');

  return (
    <AppContext.Provider
      value={{
        user,
        authReady,
        authState,
        isSandbox,
        enterSandbox,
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
        effectiveRole,
        previewRole,
        userRole: resolvedUiRole,
        setUserRolePreview: setPreviewRole,
        matrixThresholds: {
          moderateMin: organization.matrixThresholdModerate || 5,
          highMin: organization.matrixThresholdHigh || 10,
          criticalMin: organization.matrixThresholdCritical || 17,
        },
        updateMatrixThresholds,
        updateOrgSettings,
        copiWeights: normalizeCopiWeights(organization.copiWeights),
        updateCopiWeights,
        copiSnapshots,
        recordCopiSnapshot,
        dataLoading,
        errorBanner,
        clearError: () => setErrorBanner(null),
        toast,
        notify,
        syncQueue,
        flushSyncQueue,
        resolveSyncConflict,
        simulateOfflineConflict,
        assets,
        risks,
        vulnerabilities,
        audits,
        findings,
        maturity,
        kris,
        bias,
        continuityPlans,
        suppliers,
        socEvents,
        twinNodes,
        twinEdges,
        approvals,
        documents,
        certificates,
        completedChapters,
        quizScores,
        simulationResults,
        auditLogs,
        upsertDocItem,
        deleteDocItem,
        seedDemoIntoOrg,
        markChapterCompleted,
        recordSimulationResult,
        issueCertificate,
        logAction,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
