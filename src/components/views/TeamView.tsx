import React, { useMemo, useState } from 'react';
import { Award, DollarSign, Mail, MapPin, Plus, Target, UsersRound } from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import type { TeamMember } from '../../types/crm';
import { cn, formatCurrency, formatShortDate, getStageLabel } from '../../utils/format';
import {
  Avatar,
  Button,
  FieldLabel,
  GlassCard,
  IconTile,
  NeonKpiCard,
  ProgressBar,
  StatusPill,
  type NeonTone,
} from '../ui/GlassPrimitives';
import { Modal, SlideOver } from '../ui/Overlays';

const CARD_TONES: NeonTone[] = ['violet', 'emerald', 'cyan', 'amber', 'violet', 'emerald'];

const STATUS_PILL_TONE: Record<TeamMember['status'], 'emerald' | 'amber' | 'slate'> = {
  Active: 'emerald',
  'In meeting': 'amber',
  Away: 'slate',
};

const EMPTY_INVITE = {
  name: '',
  role: '',
  department: 'Enterprise Sales',
  email: '',
  location: '',
  timezone: 'EST (UTC-5)',
  quota: '350000',
  status: 'Active' as TeamMember['status'],
};

export function TeamView() {
  const { state, addTeamMember } = useCRM();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_INVITE);

  const summary = useMemo(() => {
    const totalQuota = state.team.reduce((s, m) => s + m.quota, 0);
    const totalClosed = state.team.reduce((s, m) => s + m.closedRevenue, 0);
    const attainment = totalQuota > 0 ? Math.round((totalClosed / totalQuota) * 100) : 0;
    const activeCount = state.team.filter((m) => m.status === 'Active').length;
    const avgWinRate =
      state.team.length > 0
        ? Math.round(state.team.reduce((s, m) => s + m.winRate, 0) / state.team.length)
        : 0;
    return { totalQuota, totalClosed, attainment, activeCount, avgWinRate };
  }, [state.team]);

  const selectedMember = useMemo(
    () => state.team.find((m) => m.id === selectedId) ?? null,
    [selectedId, state.team]
  );

  const memberDeals = useMemo(() => {
    if (!selectedMember) return [];
    return state.deals.filter((d) => d.ownerId === selectedMember.id);
  }, [selectedMember, state.deals]);

  const memberTasks = useMemo(() => {
    if (!selectedMember) return [];
    return state.tasks.filter((t) => t.assigneeId === selectedMember.id && !t.completed);
  }, [selectedMember, state.tasks]);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    addTeamMember({
      name: form.name.trim(),
      role: form.role.trim() || 'Account Executive',
      department: form.department,
      email: form.email.trim(),
      location: form.location.trim() || 'Remote',
      timezone: form.timezone.trim() || 'UTC',
      quota: Math.max(0, Number(form.quota) || 0),
      status: form.status,
    });
    setForm(EMPTY_INVITE);
    setInviteOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
        <div className="flex items-center gap-3.5">
          <IconTile tone="violet" size="lg">
            <UsersRound className="w-6 h-6" />
          </IconTile>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight ink-1">Team</h1>
            <p className="text-sm ink-3 mt-0.5">
              Commercial team directory, territory roles, and quarterly quota attainment.
            </p>
          </div>
        </div>
        <Button onClick={() => setInviteOpen(true)}>
          <Plus className="w-4 h-4" />
          Invite Member
        </Button>
      </div>

      {/* 4 Glowing Neon KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <NeonKpiCard
          tone="violet"
          label="Team Members"
          value={state.team.length}
          delta={`${summary.activeCount} active`}
          deltaLabel="online now"
          icon={<UsersRound className="w-5 h-5" />}
          sparkData={[4, 4, 5, 5, 5, 6, 6, state.team.length]}
          delay={0}
        />
        <NeonKpiCard
          tone="emerald"
          label="Closed Revenue"
          value={summary.totalClosed}
          prefix="$"
          delta="+22%"
          deltaLabel="vs last quarter"
          icon={<DollarSign className="w-5 h-5" />}
          sparkData={[12, 16, 15, 21, 24, 28, 31, 36]}
          delay={0.04}
        />
        <NeonKpiCard
          tone="cyan"
          label="Combined Quota"
          value={summary.totalQuota}
          prefix="$"
          delta="Q4 plan"
          deltaLabel={`${summary.avgWinRate}% avg win rate`}
          icon={<Target className="w-5 h-5" />}
          sparkData={[20, 22, 22, 25, 26, 28, 28, 30]}
          delay={0.08}
        />
        <NeonKpiCard
          tone="amber"
          label="Team Attainment"
          value={summary.attainment}
          suffix="%"
          delta={summary.attainment >= 100 ? 'Above plan' : 'On pace'}
          deltaLabel="to Q4 target"
          icon={<Award className="w-5 h-5" />}
          sparkData={[52, 61, 68, 74, 80, 86, 92, summary.attainment]}
          delay={0.12}
        />
      </div>

      {/* Member cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {state.team.map((member, idx) => {
          const attainment =
            member.quota > 0 ? Math.round((member.closedRevenue / member.quota) * 100) : 0;
          const activeDeals = state.deals.filter(
            (d) => d.ownerId === member.id && d.stage !== 'closed_won'
          ).length;

          return (
            <GlassCard
              key={member.id}
              tone={CARD_TONES[idx % CARD_TONES.length]}
              hoverLift
              delay={idx * 0.04}
              onClick={() => setSelectedId(member.id)}
              className="flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar
                      src={member.avatar}
                      name={member.name}
                      size="xl"
                      glowRing={member.status === 'Active'}
                    />
                    <div className="min-w-0">
                      <h2 className="text-base font-bold ink-1 truncate">{member.name}</h2>
                      <p className="text-xs ink-2 font-medium truncate mt-0.5">{member.role}</p>
                      <p className="text-xs ink-3 truncate mt-0.5">
                        {member.department} · {member.location}
                      </p>
                    </div>
                  </div>
                  <StatusPill label={member.status} tone={STATUS_PILL_TONE[member.status]} />
                </div>

                {/* Quota attainment */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="ink-3 font-medium">Quota attainment</span>
                    <span
                      className={cn(
                        'font-mono tabular-nums font-semibold',
                        attainment >= 100 ? 'text-emerald-500 dark:text-emerald-400' : 'ink-1'
                      )}
                    >
                      {formatCurrency(member.closedRevenue, true)} / {formatCurrency(member.quota, true)} ({attainment}%)
                    </span>
                  </div>
                  <ProgressBar
                    percent={attainment}
                    className="h-2"
                    barClassName={
                      attainment >= 100
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-300 shadow-[0_0_12px_rgba(52,211,153,0.65)]'
                        : 'accent-bar-fill'
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="neon-subcard rounded-xl px-3 py-2.5">
                  <p className="ink-3 text-[11px]">Win rate</p>
                  <p className="font-mono tabular-nums text-sm font-bold ink-1 mt-0.5">
                    {member.winRate}%
                  </p>
                </div>
                <div className="neon-subcard rounded-xl px-3 py-2.5">
                  <p className="ink-3 text-[11px]">Open deals</p>
                  <p className="font-mono tabular-nums text-sm font-bold ink-1 mt-0.5">
                    {activeDeals}
                  </p>
                </div>
                <div className="neon-subcard rounded-xl px-3 py-2.5">
                  <p className="ink-3 text-[11px]">Avg reply</p>
                  <p className="font-mono tabular-nums text-sm font-bold ink-1 mt-0.5">
                    {member.avgResponseHours}h
                  </p>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Member Detail Slide-Over */}
      <SlideOver
        open={Boolean(selectedMember)}
        onClose={() => setSelectedId(null)}
        title={selectedMember?.name ?? ''}
        subtitle={selectedMember ? `${selectedMember.role} · ${selectedMember.department}` : undefined}
      >
        {selectedMember && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 pb-5 border-b neo-divider">
              <div className="flex items-center gap-4 min-w-0">
                <Avatar src={selectedMember.avatar} name={selectedMember.name} size="xl" glowRing />
                <div className="space-y-1.5 text-xs min-w-0">
                  <StatusPill
                    label={selectedMember.status}
                    tone={STATUS_PILL_TONE[selectedMember.status]}
                  />
                  <a
                    href={`mailto:${selectedMember.email}`}
                    className="flex items-center gap-2 ink-2 hover:ink-1 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 ink-4 shrink-0" />
                    <span className="truncate">{selectedMember.email}</span>
                  </a>
                  <p className="flex items-center gap-2 ink-3">
                    <MapPin className="w-3.5 h-3.5 ink-4 shrink-0" />
                    <span>
                      {selectedMember.location} · {selectedMember.timezone}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="neon-subcard neon-subcard-emerald rounded-xl p-3">
                <p className="ink-3">Closed</p>
                <p className="font-mono tabular-nums text-sm font-bold ink-1 mt-1">
                  {formatCurrency(selectedMember.closedRevenue, true)}
                </p>
              </div>
              <div className="neon-subcard neon-subcard-violet rounded-xl p-3">
                <p className="ink-3">Quota</p>
                <p className="font-mono tabular-nums text-sm font-bold ink-1 mt-1">
                  {formatCurrency(selectedMember.quota, true)}
                </p>
              </div>
              <div className="neon-subcard neon-subcard-cyan rounded-xl p-3">
                <p className="ink-3">Win rate</p>
                <p className="font-mono tabular-nums text-sm font-bold ink-1 mt-1">
                  {selectedMember.winRate}%
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold ink-3 uppercase tracking-wider">
                Owned deals ({memberDeals.length})
              </h3>
              {memberDeals.length === 0 ? (
                <p className="text-xs ink-4">No deals currently assigned.</p>
              ) : (
                <div className="space-y-2.5">
                  {memberDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="neon-subcard rounded-xl px-3.5 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold ink-1 truncate">{deal.title}</p>
                        <p className="text-xs ink-3 mt-0.5">
                          {deal.company} · {getStageLabel(deal.stage)}
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-xs font-bold ink-1 shrink-0">
                        {formatCurrency(deal.value)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t neo-divider">
              <h3 className="text-xs font-semibold ink-3 uppercase tracking-wider">
                Open tasks ({memberTasks.length})
              </h3>
              {memberTasks.length === 0 ? (
                <p className="text-xs ink-4">No pending tasks assigned.</p>
              ) : (
                <div className="space-y-2.5">
                  {memberTasks.map((task) => (
                    <div
                      key={task.id}
                      className="neon-subcard rounded-xl px-3.5 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium ink-1 truncate">{task.title}</p>
                        <p className="text-xs ink-3 truncate mt-0.5">{task.relatedTo}</p>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] ink-3 shrink-0">
                        {formatShortDate(task.dueDate)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </SlideOver>

      {/* Invite Member Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite team member"
        description="Add a new teammate to assign leads, pipeline deals, and tasks."
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="tm-name">Full name</FieldLabel>
              <input
                id="tm-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="tm-email">Work email</FieldLabel>
              <input
                id="tm-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="tm-role">Role title</FieldLabel>
              <input
                id="tm-role"
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="e.g. Account Executive"
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="tm-dept">Department</FieldLabel>
              <select
                id="tm-dept"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                <option value="Enterprise Sales">Enterprise Sales</option>
                <option value="Growth">Growth</option>
                <option value="Solutions">Solutions</option>
                <option value="Alliances">Alliances</option>
                <option value="Leadership">Leadership</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="tm-location">Location</FieldLabel>
              <input
                id="tm-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, Country"
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="tm-quota">Quarterly quota (USD)</FieldLabel>
              <input
                id="tm-quota"
                type="number"
                min={0}
                step={10000}
                value={form.quota}
                onChange={(e) => setForm({ ...form, quota: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t neo-divider">
            <Button variant="ghost" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Send invite</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
