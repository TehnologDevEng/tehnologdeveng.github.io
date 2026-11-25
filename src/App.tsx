/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { HeaderNav } from './components/HeaderNav.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { InteractiveEngineeringWidget } from './components/InteractiveEngineeringWidget.tsx';
import { ProductsAndSidebar } from './components/ProductsAndSidebar.tsx';
import { AiAnalyzerSection } from './components/AiAnalyzerSection.tsx';
import { FooterSection } from './components/FooterSection.tsx';
import { ModalDetail } from './components/ModalDetail.tsx';
import { DemoCalculatorModal } from './components/DemoCalculatorModal.tsx';
import { authorData } from './data/engineeringData.ts';
import { PreviewAppId } from './types.ts';

export default function App() {
  // Specification modal state
  const [activeModalId, setActiveModalId] = useState<string | null>(null);

  // Live App Preview modal state (supports both Calculator and ESP EXPERT)
  const [previewApp, setPreviewApp] = useState<PreviewAppId | null>(null);

  // Contact copy feedback
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(authorData.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-[#f1f5f9] flex flex-col selection:bg-blue-600/30 selection:text-blue-200">
      {/* Top Navigation */}
      <HeaderNav onOpenPreview={(appId) => setPreviewApp(appId)} />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero & Verified KPI Strip */}
        <HeroSection onOpenPreview={(appId) => setPreviewApp(appId)} />

        {/* Interactive Q-H Workbench & Telemetry Simulator */}
        <InteractiveEngineeringWidget onOpenPreview={(appId) => setPreviewApp(appId)} />

        {/* Products (Calculator -> ESP EXPERT) & Author Sidebar */}
        <ProductsAndSidebar
          onOpenModal={(id) => setActiveModalId(id)}
          onOpenPreview={(appId) => setPreviewApp(appId)}
          onCopyEmail={handleCopyEmail}
          copiedEmail={copiedEmail}
        />

        {/* ESP AI ANALYZER (Last section as requested) */}
        <AiAnalyzerSection />
      </main>

      {/* Footer */}
      <FooterSection />

      {/* Specification & Methodology Modal */}
      <ModalDetail
        modalId={activeModalId}
        onClose={() => setActiveModalId(null)}
        onOpenPreview={(appId) => setPreviewApp(appId)}
      />

      {/* Unified Live App Preview Modal (Calculator & ESP EXPERT) */}
      <DemoCalculatorModal
        activeApp={previewApp}
        onChangeApp={(appId) => setPreviewApp(appId)}
        onClose={() => setPreviewApp(null)}
      />
    </div>
  );
}
