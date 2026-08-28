import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { LandingPage } from './components/landing/LandingPage';
import { PersonaSwitcherBar } from './components/layout/PersonaSwitcherBar';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { ExecutiveDashboard } from './components/dashboard/ExecutiveDashboard';
import { PayrollList } from './components/payroll/PayrollList';
import { LiquidationCalculator } from './components/payroll/LiquidationCalculator';
import { EmployeeDirectory } from './components/hr/EmployeeDirectory';
import { AttendanceTracker } from './components/hr/AttendanceTracker';
import { VacationManager } from './components/hr/VacationManager';
import { EmployeePortalView } from './components/hr/EmployeePortalView';
import { InvoicesList } from './components/invoicing/InvoicesList';
import { JournalEntriesView } from './components/accounting/JournalEntriesView';
import { ChartOfAccountsView } from './components/accounting/ChartOfAccountsView';
import { FinancialStatementsView } from './components/accounting/FinancialStatementsView';
import { DgiiReportsHub } from './components/dgii/DgiiReportsHub';
import { ReceiptScannerModal } from './components/scanner/ReceiptScannerModal';
import { EcfQrScannerModal } from './components/scanner/EcfQrScannerModal';
import { BackupRestoreModal } from './components/backup/BackupRestoreModal';

const AppContent: React.FC = () => {
  const { isAuthenticated, currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  const [showOcrScanner, setShowOcrScanner] = useState(false);
  const [showQrScanner, setShowQrScanner] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);

  // If role is employee, default to employee portal
  useEffect(() => {
    if (currentUser.role === 'EMPLOYEE') {
      setActiveTab('employee-portal');
    }
  }, [currentUser.role]);

  // If not authenticated, render the public Landing Page with Login and Register modals
  if (!isAuthenticated) {
    return <LandingPage />;
  }

  // Once authenticated, render the full ERP Workspace
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased selection:bg-brand-500 selection:text-white">
      {/* 1. Top Persona / Role Switcher Bar */}
      <PersonaSwitcherBar />

      {/* 2. Top Header & Navbar */}
      <Navbar
        onOpenOcrScanner={() => setShowOcrScanner(true)}
        onOpenQrScanner={() => setShowQrScanner(true)}
        onOpenBackupModal={() => setShowBackupModal(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* 3. Main Workspace Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-2 sm:px-4 gap-4">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenOcrScanner={() => setShowOcrScanner(true)}
        />

        {/* Dynamic Main Workspace Content */}
        <main className="flex-1 min-w-0 py-6 overflow-x-hidden">
          {activeTab === 'dashboard' && (
            <ExecutiveDashboard
              onOpenOcrScanner={() => setShowOcrScanner(true)}
              onOpenQrScanner={() => setShowQrScanner(true)}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === 'payroll' && <PayrollList />}
          {activeTab === 'liquidation' && <LiquidationCalculator />}
          {activeTab === 'employees' && <EmployeeDirectory />}
          {activeTab === 'attendance' && <AttendanceTracker />}
          {activeTab === 'vacations' && <VacationManager />}
          {activeTab === 'employee-portal' && <EmployeePortalView />}
          {activeTab === 'invoices' && <InvoicesList />}
          {activeTab === 'journal' && <JournalEntriesView />}
          {activeTab === 'chart-of-accounts' && <ChartOfAccountsView />}
          {activeTab === 'financial-reports' && <FinancialStatementsView />}
          {activeTab === 'dgii' && <DgiiReportsHub />}
        </main>
      </div>

      {/* Global Action Modals */}
      <ReceiptScannerModal
        isOpen={showOcrScanner}
        onClose={() => setShowOcrScanner(false)}
      />

      <EcfQrScannerModal
        isOpen={showQrScanner}
        onClose={() => setShowQrScanner(false)}
      />

      <BackupRestoreModal
        isOpen={showBackupModal}
        onClose={() => setShowBackupModal(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
