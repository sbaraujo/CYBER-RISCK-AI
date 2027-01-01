import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingScreen } from './components/LandingScreen';
import { AppShell } from './components/AppShell';
import { ExecutiveDashboard } from './modules/ExecutiveDashboard';
import { CopiIndex } from './modules/CopiIndex';
import { CyberAcademy } from './modules/CyberAcademy';
import { RealCases } from './modules/RealCases';
import { UserManual } from './modules/UserManual';
import { RiskAssessment } from './modules/RiskAssessment';
import { AuditMaturity } from './modules/AuditMaturity';
import { IncidentSimulator } from './modules/IncidentSimulator';
import { ContinuityDRP } from './modules/ContinuityDRP';
import { DigitalTwin } from './modules/DigitalTwin';
import { Vulnerabilities } from './modules/Vulnerabilities';
import { ThirdPartyRisk } from './modules/ThirdPartyRisk';
import { SOCOperations } from './modules/SOCOperations';
import { AIAssistantRAG } from './modules/AIAssistantRAG';
import { PlatformAdmin } from './modules/PlatformAdmin';

const WorkspaceRouter: React.FC = () => {
  const { user, authReady, isSandbox, activeModule } = useApp();

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070D19] text-sm font-mono text-cyan-400">
        SYGMA CYBERRISK AI…
      </div>
    );
  }

  if (!user && !isSandbox) {
    return <LandingScreen />;
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'executive': return <ExecutiveDashboard />;
      case 'copi': return <CopiIndex />;
      case 'academy': return <CyberAcademy />;
      case 'cases': return <RealCases />;
      case 'manual': return <UserManual />;
      case 'risks': return <RiskAssessment />;
      case 'audit': return <AuditMaturity />;
      case 'simulator': return <IncidentSimulator />;
      case 'continuity': return <ContinuityDRP />;
      case 'twin': return <DigitalTwin />;
      case 'vulnerabilities': return <Vulnerabilities />;
      case 'suppliers': return <ThirdPartyRisk />;
      case 'soc': return <SOCOperations />;
      case 'assistant': return <AIAssistantRAG />;
      case 'admin': return <PlatformAdmin />;
      default: return <ExecutiveDashboard />;
    }
  };

  return <AppShell>{renderModule()}</AppShell>;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <WorkspaceRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
