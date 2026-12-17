import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Bell, Check, Palette, RotateCcw, Settings, Sparkles, User } from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import type { AppearanceSettings, NotificationPrefs } from '../../types/crm';
import { cn } from '../../utils/format';
import {
  Avatar,
  Button,
  EASE_EXPO,
  FieldLabel,
  GlassCard,
  IconTile,
  SectionHeading,
  SegmentedControl,
  StatusPill,
} from '../ui/GlassPrimitives';
import { RocketGraphic } from '../ui/NeonArtwork';
import { ConfirmDialog } from '../ui/Overlays';

type SettingsTab = 'profile' | 'appearance' | 'notifications';

interface SettingsViewProps {
  initialTab?: SettingsTab;
  onOpenUpgrade?: () => void;
}

function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="py-4 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold ink-1">{label}</p>
        <p className="text-xs ink-3 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative w-12 h-6.5 rounded-full transition-colors duration-200 cursor-pointer shrink-0 border',
          checked
            ? 'btn-accent border-white/25'
            : 'glass-recessed border-violet-400/25'
        )}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 32 }}
          className={cn(
            'absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white shadow-sm',
            checked ? 'right-[3px]' : 'left-[3px]'
          )}
        />
      </button>
    </div>
  );
}

export function SettingsView({ initialTab = 'profile', onOpenUpgrade }: SettingsViewProps) {
  const {
    state,
    getMember,
    updateProfile,
    updateAppearance,
    updateNotificationPrefs,
    resetDemoData,
    pushToast,
  } = useCRM();

  const [tab, setTab] = useState<SettingsTab>(initialTab);
  const [profileForm, setProfileForm] = useState(state.profile);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setProfileForm(state.profile);
  }, [state.profile]);

  const currentMember = getMember(state.profile.memberId);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.name.trim() || !profileForm.email.trim()) return;
    updateProfile(profileForm);
  };

  const atmosphereOptions: Array<{
    id: AppearanceSettings['atmosphere'];
    label: string;
    detail: string;
    swatch: string;
  }> = [
    {
      id: 'neon',
      label: 'Neon violet',
      detail: 'Deep space indigo',
      swatch: 'bg-gradient-to-br from-[#090720] via-[#1b1046] to-[#040310]',
    },
    {
      id: 'midnight',
      label: 'Midnight',
      detail: 'Deep navy sapphire',
      swatch: 'bg-gradient-to-br from-[#081232] via-[#0e2054] to-[#040714]',
    },
    {
      id: 'obsidian',
      label: 'Obsidian',
      detail: 'Neutral carbon glass',
      swatch: 'bg-gradient-to-br from-[#12121f] via-[#1b1a2e] to-[#05050a]',
    },
  ];

  const accentOptions: Array<{
    id: AppearanceSettings['accent'];
    label: string;
    detail: string;
    swatch: string;
  }> = [
    {
      id: 'violet',
      label: 'Electric violet',
      detail: 'Signature neon glow',
      swatch: 'bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500',
    },
    {
      id: 'cobalt',
      label: 'Cobalt & violet',
      detail: 'Balanced blue-purple',
      swatch: 'bg-gradient-to-r from-blue-500 to-violet-500',
    },
    {
      id: 'cyan',
      label: 'Electric cyan',
      detail: 'Crisp aqua-to-indigo',
      swatch: 'bg-gradient-to-r from-cyan-400 to-indigo-500',
    },
  ];

  const notifItems: Array<{
    key: keyof NotificationPrefs;
    label: string;
    description: string;
  }> = [
    {
      key: 'dealStageChanges',
      label: 'Deal stage updates',
      description: 'Notify when an opportunity closes won or advances to negotiation.',
    },
    {
      key: 'newInboundLeads',
      label: 'New inbound leads',
      description: 'Alert when a new prospect is captured or assigned to your queue.',
    },
    {
      key: 'taskReminders',
      label: 'Task reminders & overdue alerts',
      description: 'Surface reminders for upcoming follow-ups and overdue deadlines.',
    },
    {
      key: 'noteMentions',
      label: 'Activity mentions',
      description: 'Receive updates when teammates log follow-ups on shared accounts.',
    },
    {
      key: 'weeklyDigest',
      label: 'Weekly revenue digest',
      description: 'Monday morning summary of forecast changes and quota attainment.',
    },
    {
      key: 'inAppToasts',
      label: 'In-app toast confirmations',
      description: 'Show brief bottom-right confirmation messages after saving edits.',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
        <div className="flex items-center gap-3.5">
          <IconTile tone="violet" size="lg">
            <Settings className="w-6 h-6" />
          </IconTile>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight ink-1">Settings</h1>
            <p className="text-sm ink-3 mt-0.5">
              Configure your profile, neon glass surface theme, and notification preferences.
            </p>
          </div>
        </div>
      </div>

      <SegmentedControl
        layoutId="settings-tabs"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'profile', label: 'Profile' },
          { value: 'appearance', label: 'Appearance' },
          { value: 'notifications', label: 'Notifications' },
        ]}
      />

      <AnimatePresence mode="wait">
        {tab === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_EXPO }}
            className="space-y-5"
          >
            <GlassCard tone="violet">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b neo-divider">
                <div className="flex items-center gap-4 min-w-0">
                  <Avatar src={currentMember?.avatar} name={state.profile.name} size="xl" glowRing />
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold ink-1 truncate">{state.profile.name}</h2>
                    <p className="text-sm ink-2 truncate">
                      {state.profile.role} · {state.profile.workspaceName}
                    </p>
                    <p className="text-xs ink-3 mt-1">
                      Changes persist locally in your browser.
                    </p>
                  </div>
                </div>
                <StatusPill label="Workspace Admin" tone="violet" />
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4 pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel htmlFor="prof-name">Full name</FieldLabel>
                    <input
                      id="prof-name"
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="prof-role">Role title</FieldLabel>
                    <input
                      id="prof-role"
                      type="text"
                      value={profileForm.role}
                      onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel htmlFor="prof-email">Email address</FieldLabel>
                    <input
                      id="prof-email"
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="prof-phone">Phone number</FieldLabel>
                    <input
                      id="prof-phone"
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel htmlFor="prof-workspace">Workspace name</FieldLabel>
                    <input
                      id="prof-workspace"
                      type="text"
                      value={profileForm.workspaceName}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, workspaceName: e.target.value })
                      }
                      className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="prof-tz">Timezone</FieldLabel>
                    <select
                      id="prof-tz"
                      value={profileForm.timezone}
                      onChange={(e) => setProfileForm({ ...profileForm, timezone: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
                    >
                      <option value="America/Los_Angeles">Pacific Time (UTC-8)</option>
                      <option value="America/Denver">Mountain Time (UTC-7)</option>
                      <option value="America/Chicago">Central Time (UTC-6)</option>
                      <option value="America/New_York">Eastern Time (UTC-5)</option>
                      <option value="Europe/London">London (UTC+0)</option>
                      <option value="Europe/Berlin">Central Europe (UTC+1)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor="prof-bio">Bio</FieldLabel>
                  <textarea
                    id="prof-bio"
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm resize-none"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit">
                    <User className="w-4 h-4" />
                    Save Changes
                  </Button>
                </div>
              </form>
            </GlassCard>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {onOpenUpgrade && (
                <div className="neon-promo-rocket rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between gap-4 min-h-[148px]">
                  <div className="absolute inset-0 opacity-85">
                    <RocketGraphic />
                  </div>
                  <div className="relative z-10 max-w-[230px]">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-200 uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5" />
                      Meridian Pro
                    </p>
                    <h3 className="font-display text-lg font-extrabold text-white mt-1">
                      Scale your revenue team
                    </h3>
                    <p className="text-xs text-indigo-100/80 mt-0.5">
                      Unlock up to 50 seats, automated scoring, and multi-pipeline forecasting.
                    </p>
                  </div>
                  <div className="relative z-10">
                    <Button size="sm" onClick={onOpenUpgrade}>
                      Upgrade Pro
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              )}

              <GlassCard className={cn('flex flex-col justify-between gap-4', !onOpenUpgrade && 'md:col-span-2')}>
                <div>
                  <h3 className="text-base font-bold ink-1">Reset demo workspace</h3>
                  <p className="text-xs ink-3 mt-1 leading-relaxed">
                    Restore all sample customers, leads, pipeline deals, tasks, and visual preferences back to their initial state.
                  </p>
                </div>
                <div>
                  <Button variant="outline-neon" size="sm" onClick={() => setResetOpen(true)}>
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset demo data
                  </Button>
                </div>
              </GlassCard>
            </div>
          </motion.div>
        )}

        {tab === 'appearance' && (
          <motion.div
            key="appearance"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_EXPO }}
          >
            <GlassCard className="space-y-7">
              <SectionHeading
                tone="violet"
                icon={<Palette className="w-4 h-4" />}
                title="Theme & Glass Appearance"
                subtitle="Customize lighting, neon accent gradient, blur intensity, and motion"
              />

              {/* Color mode */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-5 border-t neo-divider">
                <div>
                  <h3 className="text-sm font-semibold ink-1">Color mode</h3>
                  <p className="text-xs ink-3 mt-0.5">
                    Switch between neon obsidian dark mode and frosted luminous light mode.
                  </p>
                </div>
                <SegmentedControl
                  layoutId="settings-color-mode"
                  value={state.appearance.colorMode}
                  onChange={(val) => updateAppearance({ colorMode: val })}
                  options={[
                    { value: 'dark', label: 'Neon Dark' },
                    { value: 'light', label: 'Frosted Light' },
                  ]}
                />
              </div>

              {/* Surface atmosphere */}
              <div className="space-y-3 pt-5 border-t neo-divider">
                <div>
                  <h3 className="text-sm font-semibold ink-1">Surface atmosphere</h3>
                  <p className="text-xs ink-3 mt-0.5">
                    Choose the dark glass canvas tint applied across workspace layers.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {atmosphereOptions.map((opt) => {
                    const active = state.appearance.atmosphere === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateAppearance({ atmosphere: opt.id })}
                        className={cn(
                          'p-3.5 rounded-2xl text-left transition-all cursor-pointer flex items-center justify-between gap-3',
                          active
                            ? 'neon-subcard neon-subcard-violet ring-1 ring-violet-400/70'
                            : 'glass-recessed neo-row-hover'
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={cn(
                              'w-9 h-9 rounded-xl border border-white/20 shrink-0 shadow-inner',
                              opt.swatch
                            )}
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold ink-1 truncate">{opt.label}</p>
                            <p className="text-xs ink-3 truncate">{opt.detail}</p>
                          </div>
                        </div>
                        {active && (
                          <span className="w-5 h-5 rounded-full btn-accent inline-flex items-center justify-center text-white shrink-0">
                            <Check className="w-3 h-3 stroke-[2.8]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent spectrum */}
              <div className="space-y-3 pt-5 border-t neo-divider">
                <div>
                  <h3 className="text-sm font-semibold ink-1">Accent spectrum</h3>
                  <p className="text-xs ink-3 mt-0.5">
                    Applied to primary actions, active navigation pills, and ambient lighting.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {accentOptions.map((opt) => {
                    const active = state.appearance.accent === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateAppearance({ accent: opt.id })}
                        className={cn(
                          'p-3.5 rounded-2xl text-left transition-all cursor-pointer flex items-center justify-between gap-3',
                          active
                            ? 'neon-subcard neon-subcard-cyan ring-1 ring-violet-400/70'
                            : 'glass-recessed neo-row-hover'
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={cn('w-9 h-9 rounded-xl shrink-0 shadow-md', opt.swatch)} />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold ink-1 truncate">{opt.label}</p>
                            <p className="text-xs ink-3 truncate">{opt.detail}</p>
                          </div>
                        </div>
                        {active && (
                          <span className="w-5 h-5 rounded-full btn-accent inline-flex items-center justify-center text-white shrink-0">
                            <Check className="w-3 h-3 stroke-[2.8]" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t neo-divider">
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold ink-1">Glass blur depth</h3>
                  <SegmentedControl
                    layoutId="glass-depth-control"
                    value={state.appearance.glassDepth}
                    onChange={(val) => updateAppearance({ glassDepth: val })}
                    options={[
                      { value: 'subtle', label: 'Subtle' },
                      { value: 'balanced', label: 'Balanced' },
                      { value: 'deep', label: 'Deep' },
                    ]}
                  />
                </div>
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold ink-1">Layout density</h3>
                  <SegmentedControl
                    layoutId="density-control"
                    value={state.appearance.density}
                    onChange={(val) => updateAppearance({ density: val })}
                    options={[
                      { value: 'comfortable', label: 'Comfortable' },
                      { value: 'compact', label: 'Compact' },
                    ]}
                  />
                </div>
              </div>

              <div className="neo-divide-y pt-2 border-t neo-divider">
                <ToggleSwitch
                  checked={state.appearance.ambientGlow}
                  onChange={(val) => updateAppearance({ ambientGlow: val })}
                  label="Ambient aurora backdrop"
                  description="Display luminous aurora ribbons and floating gradient orbs behind glass panels."
                />
                <ToggleSwitch
                  checked={state.appearance.reducedMotion}
                  onChange={(val) => updateAppearance({ reducedMotion: val })}
                  label="Reduced motion"
                  description="Minimize transitions and floating animations across the interface."
                />
              </div>
            </GlassCard>
          </motion.div>
        )}

        {tab === 'notifications' && (
          <motion.div
            key="notifications"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: EASE_EXPO }}
          >
            <GlassCard>
              <SectionHeading
                tone="cyan"
                icon={<Bell className="w-4 h-4" />}
                title="Notification Preferences"
                subtitle="Control which workspace events appear in your drawer and confirmation feed"
                className="pb-4 border-b neo-divider"
              />
              <div className="neo-divide-y">
                {notifItems.map((item) => (
                  <ToggleSwitch
                    key={item.key}
                    checked={state.notificationPrefs[item.key]}
                    onChange={(val) => {
                      updateNotificationPrefs({ [item.key]: val });
                      pushToast({ title: 'Preferences updated', tone: 'info' });
                    }}
                    label={item.label}
                    description={item.description}
                  />
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemoData}
        title="Reset demo data"
        message="This replaces all edited customers, leads, deals, tasks, and settings with the original sample dataset."
        confirmLabel="Reset workspace"
      />
    </div>
  );
}
