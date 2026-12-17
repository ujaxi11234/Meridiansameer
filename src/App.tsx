import { useCallback, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AppShell } from './components/layout/AppShell';
import { DealModal } from './components/modals/DealModal';
import { UpgradeModal } from './components/modals/UpgradeModal';
import { EASE_EXPO } from './components/ui/GlassPrimitives';
import { AmbientBackground, ToastViewport } from './components/ui/Overlays';
import { AnalyticsView } from './components/views/AnalyticsView';
import { CustomersView } from './components/views/CustomersView';
import { DashboardView } from './components/views/DashboardView';
import { LeadsView } from './components/views/LeadsView';
import { PipelineView } from './components/views/PipelineView';
import { SettingsView } from './components/views/SettingsView';
import { TasksView } from './components/views/TasksView';
import { TeamView } from './components/views/TeamView';
import { CRMProvider, useCRM } from './context/CRMContext';
import type { NavRoute } from './types/crm';

function MeridianWorkspace() {
  const { state } = useCRM();
  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [focusId, setFocusId] = useState<string | undefined>(undefined);
  const [settingsTab, setSettingsTab] = useState<'profile' | 'appearance' | 'notifications'>('profile');
  const [quickDealOpen, setQuickDealOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const handleNavigate = useCallback(
    (
      nextRoute: NavRoute,
      options?: { focusId?: string; settingsTab?: 'profile' | 'appearance' | 'notifications' }
    ) => {
      setRoute(nextRoute);
      setFocusId(options?.focusId);
      if (options?.settingsTab) setSettingsTab(options.settingsTab);
      window.scrollTo({ top: 0, behavior: state.appearance.reducedMotion ? 'auto' : 'smooth' });
    },
    [state.appearance.reducedMotion]
  );

  const clearFocus = useCallback(() => setFocusId(undefined), []);

  const renderView = () => {
    switch (route) {
      case 'dashboard':
        return (
          <DashboardView
            onNavigate={handleNavigate}
            onOpenNewDeal={() => setQuickDealOpen(true)}
            onOpenUpgrade={() => setUpgradeOpen(true)}
          />
        );
      case 'customers':
        return <CustomersView focusId={focusId} onClearFocus={clearFocus} />;
      case 'leads':
        return <LeadsView focusId={focusId} onClearFocus={clearFocus} />;
      case 'pipeline':
        return <PipelineView focusId={focusId} onClearFocus={clearFocus} />;
      case 'tasks':
        return <TasksView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'team':
        return <TeamView />;
      case 'settings':
        return (
          <SettingsView
            initialTab={settingsTab}
            onOpenUpgrade={() => setUpgradeOpen(true)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <MotionConfig reducedMotion={state.appearance.reducedMotion ? 'always' : 'user'}>
      <AmbientBackground />
      <AppShell
        activeRoute={route}
        onNavigate={handleNavigate}
        onOpenUpgrade={() => setUpgradeOpen(true)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_EXPO }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </AppShell>
      <DealModal open={quickDealOpen} onClose={() => setQuickDealOpen(false)} />
      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
      <ToastViewport />
    </MotionConfig>
  );
}

export default function App() {
  return (
    <CRMProvider>
      <MeridianWorkspace />
    </CRMProvider>
  );
}
