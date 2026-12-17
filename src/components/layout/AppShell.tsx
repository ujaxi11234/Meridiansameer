import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  Briefcase,
  CheckCheck,
  CheckSquare,
  ChevronDown,
  Home,
  Menu,
  Moon,
  Search,
  Settings,
  SlidersVertical,
  Sun,
  Users,
  UsersRound,
  X,
  Zap,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import type { NavRoute } from '../../types/crm';
import { cn, formatCurrency, formatRelativeTime } from '../../utils/format';
import {
  Avatar,
  BrandMark,
  Button,
  EASE_EXPO,
  EmptyState,
  SegmentedControl,
  StatusPill,
} from '../ui/GlassPrimitives';
import { SidebarEdgeRibbon, SidebarGrowthGraphic } from '../ui/NeonArtwork';
import { SlideOver } from '../ui/Overlays';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'leads', label: 'Leads', icon: Zap },
  { id: 'pipeline', label: 'Pipeline', icon: SlidersVertical },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'team', label: 'Team', icon: UsersRound },
];

interface AppShellProps {
  activeRoute: NavRoute;
  onNavigate: (
    route: NavRoute,
    options?: { focusId?: string; settingsTab?: 'profile' | 'appearance' | 'notifications' }
  ) => void;
  onOpenUpgrade: () => void;
  children: React.ReactNode;
}

export function AppShell({ activeRoute, onNavigate, onOpenUpgrade, children }: AppShellProps) {
  const {
    state,
    getMember,
    updateAppearance,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
  } = useCRM();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentMember = getMember(state.profile.memberId);
  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const isDark = state.appearance.colorMode === 'dark';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      const timer = window.setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
    setSearchQuery('');
  }, [searchOpen]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [profileMenuOpen]);

  const handleNavClick = (route: NavRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  const filteredNotifications = useMemo(() => {
    if (notifFilter === 'unread') return state.notifications.filter((n) => !n.read);
    return state.notifications;
  }, [notifFilter, state.notifications]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        customers: state.customers.slice(0, 3),
        leads: state.leads.slice(0, 2),
        deals: state.deals.slice(0, 3),
        tasks: state.tasks.filter((t) => !t.completed).slice(0, 2),
      };
    }
    return {
      customers: state.customers
        .filter(
          (c) =>
            c.company.toLowerCase().includes(q) ||
            c.name.toLowerCase().includes(q) ||
            c.industry.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q)
        )
        .slice(0, 4),
      leads: state.leads
        .filter(
          (l) =>
            l.name.toLowerCase().includes(q) ||
            l.company.toLowerCase().includes(q) ||
            l.source.toLowerCase().includes(q)
        )
        .slice(0, 4),
      deals: state.deals
        .filter((d) => d.title.toLowerCase().includes(q) || d.company.toLowerCase().includes(q))
        .slice(0, 4),
      tasks: state.tasks
        .filter((t) => t.title.toLowerCase().includes(q) || t.relatedTo.toLowerCase().includes(q))
        .slice(0, 4),
    };
  }, [searchQuery, state.customers, state.leads, state.deals, state.tasks]);

  const totalSearchHits =
    searchResults.customers.length +
    searchResults.leads.length +
    searchResults.deals.length +
    searchResults.tasks.length;

  const renderSidebarContent = (isMobile = false) => {
    const compact = collapsed && !isMobile;

    return (
      <div className="relative flex flex-col h-full overflow-hidden">
        {isDark && !compact && <SidebarEdgeRibbon />}

        {/* Brand header */}
        <div
          className={cn(
            'relative z-10 pt-6 pb-5 flex items-center shrink-0',
            compact ? 'justify-center px-3' : 'justify-between px-5'
          )}
        >
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-3 cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 rounded-xl"
          >
            <BrandMark className="w-10 h-10 transition-transform duration-200 group-hover:scale-105" />
            {!compact && (
              <div className="text-left leading-tight">
                <span className="font-display text-[19px] font-bold tracking-tight ink-1 block whitespace-nowrap">
                  Meridian
                </span>
                <span className="text-[11px] ink-3 font-medium block whitespace-nowrap mt-0.5">
                  CRM Platform
                </span>
              </div>
            )}
          </button>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="w-9 h-9 rounded-full flex items-center justify-center ink-3 hover:ink-1 neo-row-hover cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Main navigation */}
        <nav aria-label="Primary navigation" className="relative z-10 flex-1 overflow-y-auto px-3.5 py-2 space-y-1.5">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={compact ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative w-full flex items-center h-11 rounded-2xl text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1',
                  compact ? 'justify-center px-0' : 'px-4 gap-3.5',
                  active ? 'text-white font-semibold' : 'ink-2 hover:ink-1 neo-row-hover'
                )}
              >
                {active && (
                  <motion.span
                    layoutId={isMobile ? 'mobile-nav-active' : 'desktop-nav-active'}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-2xl accent-nav-active"
                  />
                )}
                <Icon
                  className={cn(
                    'w-[18px] h-[18px] relative z-10 shrink-0',
                    active ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.65)]' : 'ink-3'
                  )}
                />
                {!compact && (
                  <span className="relative z-10 flex-1 text-left whitespace-nowrap truncate">
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}

          {/* Sidebar Promo Card ("Grow Your Business") */}
          {!compact && (
            <div className="pt-5 pb-2">
              <div className="neon-promo-sidebar rounded-2xl p-4 text-center space-y-3">
                <SidebarGrowthGraphic className="w-24 h-16" />
                <div className="space-y-1">
                  <p className="font-display text-sm font-bold text-white leading-snug">
                    Grow Your Business
                  </p>
                  <p className="text-[11px] text-indigo-200/75 leading-relaxed">
                    Turn leads into loyal customers with Meridian CRM.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    onOpenUpgrade();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full h-9 text-xs"
                >
                  Upgrade Pro
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          )}
        </nav>

        {/* Bottom utility links */}
        <div className="relative z-10 py-4 px-3.5 space-y-1 shrink-0 border-t neo-divider">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(true);
              setMobileMenuOpen(false);
            }}
            title={compact ? 'Notifications' : undefined}
            className={cn(
              'w-full flex items-center h-10 rounded-xl text-sm font-medium ink-2 hover:ink-1 neo-row-hover transition-colors cursor-pointer',
              compact ? 'justify-center px-0 relative' : 'px-3.5 gap-3'
            )}
          >
            <Bell className="w-[18px] h-[18px] ink-3 shrink-0" />
            {compact && unreadCount > 0 && (
              <span className="absolute top-1.5 right-2.5 w-4 h-4 rounded-full badge-coral text-[10px] font-bold text-white flex items-center justify-center">
                {unreadCount}
              </span>
            )}
            {!compact && (
              <>
                <span className="flex-1 text-left whitespace-nowrap">Notifications</span>
                {unreadCount > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full badge-coral font-mono tabular-nums text-[11px] text-white font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
                <ChevronDown className="w-3.5 h-3.5 ink-4 -rotate-90 shrink-0" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('settings')}
            title={compact ? 'Settings' : undefined}
            aria-current={activeRoute === 'settings' ? 'page' : undefined}
            className={cn(
              'relative w-full flex items-center h-10 rounded-xl text-sm font-medium transition-colors cursor-pointer',
              compact ? 'justify-center px-0' : 'px-3.5 gap-3',
              activeRoute === 'settings'
                ? 'text-white font-semibold'
                : 'ink-2 hover:ink-1 neo-row-hover'
            )}
          >
            {activeRoute === 'settings' && (
              <motion.span
                layoutId={isMobile ? 'mobile-nav-active' : 'desktop-nav-active'}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-xl accent-nav-active"
              />
            )}
            <Settings
              className={cn(
                'w-[18px] h-[18px] relative z-10 shrink-0',
                activeRoute === 'settings' ? 'text-white' : 'ink-3'
              )}
            />
            {!compact && (
              <span className="relative z-10 flex-1 text-left whitespace-nowrap">Settings</span>
            )}
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(
                'w-full flex items-center h-10 rounded-xl text-sm font-medium ink-3 hover:ink-1 neo-row-hover transition-colors cursor-pointer',
                compact ? 'justify-center px-0' : 'px-3.5 gap-3'
              )}
            >
              {compact ? (
                <ArrowRight className="w-4 h-4 shrink-0" />
              ) : (
                <>
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">Collapse</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex">
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          'hidden lg:block sticky top-0 h-screen glass-sidebar shrink-0 z-30 transition-[width] duration-250 ease-out',
          collapsed ? 'w-[78px]' : 'w-[244px]'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile slide-over sidebar */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-[#030210]/74 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease: EASE_EXPO }}
              className="relative w-[264px] max-w-[82vw] h-full glass-sidebar"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main content area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar matching mockup */}
        <header className="sticky top-0 z-20 h-16 lg:h-[72px] glass-topbar px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Left: Mobile trigger & compact brand */}
          <div className="flex items-center gap-2.5 lg:w-[190px] shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-10 h-10 -ml-1.5 rounded-full flex items-center justify-center ink-2 hover:ink-1 neo-row-hover cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('dashboard')}
              className="lg:hidden flex items-center gap-2 cursor-pointer"
            >
              <BrandMark className="w-7 h-7" />
              <span className="font-display font-bold ink-1 text-base">Meridian</span>
            </button>
          </div>

          {/* Center: Wide pill search trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search workspace"
            className="hidden md:flex items-center justify-between gap-3 w-full max-w-[540px] h-11 px-4 rounded-full glass-input text-sm ink-3 hover:ink-1 cursor-pointer shadow-[0_8px_28px_-14px_rgba(124,58,237,0.45)]"
          >
            <span className="inline-flex items-center gap-2.5 truncate">
              <Search className="w-4 h-4 ink-3 shrink-0" />
              <span className="truncate">Search customers, leads, deals, tasks...</span>
            </span>
            <kbd className="font-mono text-[11px] ink-3 px-2 py-0.5 rounded-md neo-tint border neo-divider shrink-0">
              ⌘K
            </kbd>
          </button>

          {/* Right: Theme toggle pill, notifications bell, profile */}
          <div className="flex items-center justify-end gap-2 sm:gap-3 shrink-0 lg:min-w-[230px]">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="md:hidden w-10 h-10 rounded-full flex items-center justify-center ink-2 hover:ink-1 neo-row-hover cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            {/* Sun / Moon pill switcher */}
            <button
              type="button"
              onClick={() => updateAppearance({ colorMode: isDark ? 'light' : 'dark' })}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="hidden sm:inline-flex items-center p-1 rounded-full glass-input h-9 gap-0.5 cursor-pointer"
            >
              <span
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center transition-colors',
                  !isDark ? 'btn-accent text-white' : 'ink-3'
                )}
              >
                <Sun className="w-3.5 h-3.5" />
              </span>
              <span
                className={cn(
                  'w-7 h-7 rounded-full flex items-center justify-center transition-colors',
                  isDark ? 'bg-violet-500/30 text-violet-200 ring-1 ring-violet-400/50' : 'ink-3'
                )}
              >
                <Moon className="w-3.5 h-3.5" />
              </span>
            </button>

            {/* Notification bell */}
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
              className="relative w-10 h-10 rounded-full flex items-center justify-center ink-2 hover:ink-1 neo-row-hover transition-colors cursor-pointer"
            >
              <Bell className="w-[19px] h-[19px]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full badge-coral text-[10px] font-mono font-bold text-white flex items-center justify-center leading-none">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User profile dropdown */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2.5 h-10 pl-1 pr-2 rounded-full neo-row-hover transition-colors cursor-pointer"
              >
                <Avatar src={currentMember?.avatar} name={state.profile.name} size="sm" glowRing />
                <div className="hidden xl:flex flex-col items-start text-left leading-tight">
                  <span className="text-[13px] font-semibold ink-1 whitespace-nowrap">
                    {state.profile.name}
                  </span>
                  <span className="text-[11px] ink-3 whitespace-nowrap">{state.profile.role}</span>
                </div>
                <ChevronDown
                  className={cn(
                    'hidden sm:block w-3.5 h-3.5 ink-3 transition-transform duration-150',
                    profileMenuOpen && 'rotate-180'
                  )}
                />
              </button>

              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: EASE_EXPO }}
                    className="absolute right-0 mt-2 w-60 glass-strong rounded-2xl p-1.5 z-40 origin-top-right"
                  >
                    <div className="px-3 py-2.5 border-b neo-divider mb-1">
                      <p className="text-sm font-semibold ink-1 truncate">{state.profile.name}</p>
                      <p className="text-xs ink-3 truncate mt-0.5">{state.profile.email}</p>
                    </div>
                    {[
                      { label: 'Profile settings', action: () => onNavigate('settings', { settingsTab: 'profile' }) },
                      { label: 'Appearance & theme', action: () => onNavigate('settings', { settingsTab: 'appearance' }) },
                      { label: 'Notification preferences', action: () => onNavigate('settings', { settingsTab: 'notifications' }) },
                    ].map((entry) => (
                      <button
                        key={entry.label}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          entry.action();
                        }}
                        className="w-full px-3 py-2 text-sm ink-2 hover:ink-1 neo-row-hover rounded-xl transition-colors cursor-pointer text-left"
                      >
                        {entry.label}
                      </button>
                    ))}
                    <div className="my-1 border-t neo-divider" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        updateAppearance({ colorMode: isDark ? 'light' : 'dark' });
                      }}
                      className="sm:hidden w-full px-3 py-2 text-sm ink-2 hover:ink-1 neo-row-hover rounded-xl transition-colors cursor-pointer text-left"
                    >
                      {isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenUpgrade();
                      }}
                      className="w-full px-3 py-2 text-sm accent-text font-semibold neo-row-hover rounded-xl transition-colors cursor-pointer text-left"
                    >
                      Upgrade to Pro
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page workspace */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-2 pb-10 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Animated Notifications Drawer */}
      <SlideOver
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread updates` : 'All updates reviewed'}
        headerAction={
          unreadCount > 0 ? (
            <Button variant="ghost" size="sm" onClick={markAllNotificationsRead}>
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all read
            </Button>
          ) : undefined
        }
      >
        <div className="space-y-4">
          <SegmentedControl
            layoutId="notif-filter"
            value={notifFilter}
            onChange={setNotifFilter}
            options={[
              { value: 'all', label: 'All', count: state.notifications.length },
              { value: 'unread', label: 'Unread', count: unreadCount },
            ]}
          />

          {filteredNotifications.length === 0 ? (
            <EmptyState
              icon={<Bell className="w-5 h-5" />}
              title={notifFilter === 'unread' ? 'Nothing unread' : 'No notifications'}
              description="New deal movements, inbound leads, and overdue reminders will appear here."
            />
          ) : (
            <div className="space-y-2.5">
              <AnimatePresence initial={false}>
                {filteredNotifications.map((item, idx) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                    transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.18), ease: EASE_EXPO }}
                    className={cn(
                      'rounded-2xl p-3.5 flex items-start gap-3 group transition-all',
                      item.read ? 'neon-subcard opacity-85' : 'neon-subcard neon-subcard-violet'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        markNotificationRead(item.id);
                        setNotificationsOpen(false);
                        onNavigate(item.route);
                      }}
                      className="flex-1 text-left cursor-pointer min-w-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className={cn('text-sm truncate ink-1', item.read ? 'font-medium' : 'font-bold')}>
                          {item.title}
                        </p>
                        <span className="font-mono tabular-nums text-[11px] ink-4 shrink-0">
                          {formatRelativeTime(item.timestamp)}
                        </span>
                      </div>
                      <p className="text-xs ink-3 mt-1 leading-relaxed">{item.message}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <StatusPill
                          label={item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                          tone={
                            item.category === 'deal'
                              ? 'emerald'
                              : item.category === 'lead'
                              ? 'violet'
                              : item.category === 'task'
                              ? 'amber'
                              : 'sky'
                          }
                        />
                        {!item.read && <StatusPill label="Unread" tone="blue" />}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => dismissNotification(item.id)}
                      aria-label="Dismiss"
                      className="opacity-65 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-full ink-4 hover:ink-1 neo-row-hover transition-all cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </SlideOver>

      {/* Global Command Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4"
            role="dialog"
            aria-modal="true"
            aria-label="Global search"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setSearchOpen(false)}
              className="absolute inset-0 bg-[#030210]/76 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -8 }}
              transition={{ duration: 0.2, ease: EASE_EXPO }}
              className="relative w-full max-w-xl glass-strong rounded-2xl overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 h-14 border-b neo-divider">
                <Search className="w-4 h-4 accent-text shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search customers, leads, deals, tasks..."
                  className="flex-1 bg-transparent text-sm ink-1 placeholder:text-slate-500 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs ink-3 hover:ink-1 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="w-8 h-8 rounded-full flex items-center justify-center ink-3 hover:ink-1 neo-row-hover cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
                {totalSearchHits === 0 ? (
                  <div className="py-10 text-center text-sm ink-3">
                    No matching records for &ldquo;{searchQuery}&rdquo;.
                  </div>
                ) : (
                  <>
                    {searchResults.customers.length > 0 && (
                      <div>
                        <p className="px-2.5 pb-1.5 text-xs font-semibold ink-4">Customers</p>
                        {searchResults.customers.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              onNavigate('customers', { focusId: c.id });
                            }}
                            className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl neo-row-hover text-left transition-colors cursor-pointer group"
                          >
                            <div className="min-w-0">
                              <p className="text-sm ink-1 font-semibold truncate">{c.company}</p>
                              <p className="text-xs ink-3 truncate">
                                {c.name} · {c.industry}
                              </p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 accent-text opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.deals.length > 0 && (
                      <div>
                        <p className="px-2.5 pb-1.5 text-xs font-semibold ink-4">Deals</p>
                        {searchResults.deals.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              onNavigate('pipeline', { focusId: d.id });
                            }}
                            className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl neo-row-hover text-left transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Briefcase className="w-3.5 h-3.5 accent-text shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm ink-1 font-semibold truncate">{d.title}</p>
                                <p className="text-xs ink-3 truncate">{d.company}</p>
                              </div>
                            </div>
                            <span className="font-mono tabular-nums text-xs ink-2 font-semibold shrink-0">
                              {formatCurrency(d.value)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.leads.length > 0 && (
                      <div>
                        <p className="px-2.5 pb-1.5 text-xs font-semibold ink-4">Leads</p>
                        {searchResults.leads.map((l) => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              onNavigate('leads', { focusId: l.id });
                            }}
                            className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl neo-row-hover text-left transition-colors cursor-pointer group"
                          >
                            <div className="min-w-0">
                              <p className="text-sm ink-1 font-semibold truncate">{l.name}</p>
                              <p className="text-xs ink-3 truncate">
                                {l.company} · Score {l.score}
                              </p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 accent-text opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.tasks.length > 0 && (
                      <div>
                        <p className="px-2.5 pb-1.5 text-xs font-semibold ink-4">Tasks</p>
                        {searchResults.tasks.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              onNavigate('tasks');
                            }}
                            className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl neo-row-hover text-left transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-sm ink-1 font-semibold truncate">{t.title}</p>
                              <p className="text-xs ink-3 truncate">{t.relatedTo}</p>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 ink-4 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
