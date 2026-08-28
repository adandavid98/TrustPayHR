import React, { useState } from 'react';
import { LandingNavbar } from './LandingNavbar';
import { HeroSection } from './HeroSection';
import { FeatureHighlights } from './FeatureHighlights';
import { ComparisonTable } from './ComparisonTable';
import { LandingFooter } from './LandingFooter';
import { LoginModal } from '../auth/LoginModal';
import { RegisterModal } from '../auth/RegisterModal';

export const LandingPage: React.FC = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased selection:bg-brand-500 selection:text-white">
      {/* 1. Header Navigation */}
      <LandingNavbar
        onOpenLogin={() => setShowLoginModal(true)}
        onOpenRegister={() => setShowRegisterModal(true)}
      />

      {/* 2. Hero Section with Live Mockup */}
      <HeroSection
        onOpenRegister={() => setShowRegisterModal(true)}
        onOpenLogin={() => setShowLoginModal(true)}
      />

      {/* 3. Feature Highlights */}
      <FeatureHighlights />

      {/* 4. Comparison vs Traditional Software */}
      <ComparisonTable />

      {/* 5. Footer */}
      <LandingFooter />

      {/* Auth Modals */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onOpenRegister={() => setShowRegisterModal(true)}
      />

      <RegisterModal
        isOpen={showRegisterModal}
        onClose={() => setShowRegisterModal(false)}
        onOpenLogin={() => setShowLoginModal(true)}
      />
    </div>
  );
};
