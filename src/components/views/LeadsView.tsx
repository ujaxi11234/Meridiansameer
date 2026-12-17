import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  DollarSign,
  Gauge,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Target,
  Trash2,
  UserCheck,
  UserPlus,
  Zap,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import type { FollowUpNote, Lead, LeadSource, LeadStatus } from '../../types/crm';
import { cn, formatCurrency, formatShortDate, getDueDateMeta, TODAY_ISO } from '../../utils/format';
import {
  Avatar,
  Button,
  EmptyState,
  FieldLabel,
  GlassCard,
  IconTile,
  LeadStatusText,
  NeonKpiCard,
  ScoreBar,
  SegmentedControl,
  StatusPill,
} from '../ui/GlassPrimitives';
import { ConfirmDialog, Modal, SlideOver } from '../ui/Overlays';

type SortKey = 'name' | 'score' | 'estimatedValue' | 'nextFollowUp' | 'status';

interface LeadsViewProps {
  focusId?: string;
  onClearFocus?: () => void;
}

const EMPTY_LEAD = {
  name: '',
  company: '',
  title: '',
  email: '',
  phone: '',
  source: 'Inbound' as LeadSource,
  status: 'new' as LeadStatus,
  score: '72',
  estimatedValue: '48000',
  ownerId: 'tm_1',
  nextFollowUp: '2026-12-20',
  notes: '',
};

export function LeadsView({ focusId, onClearFocus }: LeadsViewProps) {
  const {
    state,
    getMember,
    addLead,
    updateLead,
    deleteLead,
    logLeadFollowUp,
    convertLeadToCustomer,
    pushToast,
  } = useCRM();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [sourceFilter, setSourceFilter] = useState<'All' | LeadSource>('All');
  const [sortKey, setSortKey] = useState<SortKey>('score');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [form, setForm] = useState(EMPTY_LEAD);

  const [followChannel, setFollowChannel] = useState<FollowUpNote['channel']>('Call');
  const [followSummary, setFollowSummary] = useState('');
  const [followNextDate, setFollowNextDate] = useState('');

  useEffect(() => {
    if (focusId && state.leads.some((l) => l.id === focusId)) {
      setSelectedId(focusId);
      onClearFocus?.();
    }
  }, [focusId, onClearFocus, state.leads]);

  const counts = useMemo(
    () => ({
      all: state.leads.length,
      new: state.leads.filter((l) => l.status === 'new').length,
      contacted: state.leads.filter((l) => l.status === 'contacted').length,
      qualified: state.leads.filter((l) => l.status === 'qualified').length,
      proposal: state.leads.filter((l) => l.status === 'proposal').length,
      lost: state.leads.filter((l) => l.status === 'lost').length,
    }),
    [state.leads]
  );

  const sortedLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = state.leads.filter((l) => {
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (sourceFilter !== 'All' && l.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.source.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'score') cmp = a.score - b.score;
      else if (sortKey === 'estimatedValue') cmp = a.estimatedValue - b.estimatedValue;
      else if (sortKey === 'nextFollowUp') cmp = a.nextFollowUp.localeCompare(b.nextFollowUp);
      else if (sortKey === 'status') cmp = a.status.localeCompare(b.status);
      else cmp = a.name.localeCompare(b.name);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [query, sortDir, sortKey, sourceFilter, state.leads, statusFilter]);

  const selectedLead = useMemo(
    () => state.leads.find((l) => l.id === selectedId) ?? null,
    [selectedId, state.leads]
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'score' || key === 'estimatedValue' ? 'desc' : 'asc');
    }
  };

  const renderSortIcon = (key: SortKey) => {
    if (sortKey !== key) return <ArrowUpDown className="w-3 h-3 ink-4" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 accent-text" />
    ) : (
      <ArrowDown className="w-3 h-3 accent-text" />
    );
  };

  const openCreate = () => {
    setEditingLead(null);
    setForm({ ...EMPTY_LEAD, ownerId: state.profile.memberId });
    setModalOpen(true);
  };

  const openEdit = (lead: Lead) => {
    setEditingLead(lead);
    setForm({
      name: lead.name,
      company: lead.company,
      title: lead.title,
      email: lead.email,
      phone: lead.phone,
      source: lead.source,
      status: lead.status,
      score: String(lead.score),
      estimatedValue: String(lead.estimatedValue),
      ownerId: lead.ownerId,
      nextFollowUp: lead.nextFollowUp,
      notes: lead.notes,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.company.trim()) return;
    const payload = {
      name: form.name.trim(),
      company: form.company.trim(),
      title: form.title.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      source: form.source,
      status: form.status,
      score: Math.max(0, Math.min(100, Number(form.score) || 0)),
      estimatedValue: Math.max(0, Number(form.estimatedValue) || 0),
      ownerId: form.ownerId,
      nextFollowUp: form.nextFollowUp,
      notes: form.notes.trim(),
    };

    if (editingLead) {
      updateLead(editingLead.id, payload);
      pushToast({ title: 'Lead updated', tone: 'success' });
    } else {
      addLead(payload);
    }
    setModalOpen(false);
  };

  const handleLogFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !followSummary.trim()) return;
    logLeadFollowUp(
      selectedLead.id,
      {
        date: TODAY_ISO,
        channel: followChannel,
        summary: followSummary.trim(),
      },
      followNextDate || undefined
    );
    setFollowSummary('');
    setFollowNextDate('');
  };

  const avgScore = useMemo(() => {
    const active = state.leads.filter((l) => l.status !== 'lost');
    if (active.length === 0) return 0;
    return Math.round(active.reduce((s, l) => s + l.score, 0) / active.length);
  }, [state.leads]);

  const totalEstValue = useMemo(
    () => state.leads.filter((l) => l.status !== 'lost').reduce((s, l) => s + l.estimatedValue, 0),
    [state.leads]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
        <div className="flex items-center gap-3.5">
          <IconTile tone="violet" size="lg">
            <Zap className="w-6 h-6" />
          </IconTile>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight ink-1">Leads</h1>
            <p className="text-sm ink-3 mt-0.5">
              Score incoming prospects, track follow-ups, and convert ready accounts.
            </p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Add Lead
        </Button>
      </div>

      {/* 4 Glowing Neon KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <NeonKpiCard
          tone="violet"
          label="Active Leads"
          value={counts.all - counts.lost}
          delta="+14%"
          icon={<Zap className="w-5 h-5" />}
          sparkData={[10, 14, 13, 19, 22, 21, 27, 30]}
          delay={0}
        />
        <NeonKpiCard
          tone="emerald"
          label="Qualified & Proposal"
          value={counts.qualified + counts.proposal}
          delta="+21%"
          icon={<Target className="w-5 h-5" />}
          sparkData={[8, 11, 13, 14, 18, 21, 23, 28]}
          delay={0.04}
        />
        <NeonKpiCard
          tone="amber"
          label="Average Lead Score"
          value={avgScore}
          suffix="/100"
          delta="+6 pts"
          icon={<Gauge className="w-5 h-5" />}
          sparkData={[62, 65, 64, 70, 72, 74, 77, 81]}
          delay={0.08}
        />
        <NeonKpiCard
          tone="cyan"
          label="Estimated Pipeline"
          value={totalEstValue}
          prefix="$"
          delta="+29%"
          icon={<DollarSign className="w-5 h-5" />}
          sparkData={[12, 17, 15, 21, 24, 26, 30, 35]}
          delay={0.12}
        />
      </div>

      {/* Filters toolbar */}
      <GlassCard padded={false} className="p-3.5 sm:p-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
            <div className="relative w-full sm:max-w-xs">
              <Search className="w-4 h-4 ink-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lead or company..."
                aria-label="Search leads"
                className="w-full h-10 pl-10 pr-3.5 rounded-full glass-input text-sm"
              />
            </div>
            <SegmentedControl
              layoutId="lead-status-filter"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'all', label: 'All', count: counts.all },
                { value: 'new', label: 'New', count: counts.new },
                { value: 'contacted', label: 'Contacted', count: counts.contacted },
                { value: 'qualified', label: 'Qualified', count: counts.qualified },
                { value: 'proposal', label: 'Proposal', count: counts.proposal },
                { value: 'lost', label: 'Lost', count: counts.lost },
              ]}
            />
          </div>

          <select
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as typeof sourceFilter)}
            className="h-9 px-3.5 rounded-full glass-input glass-select text-xs font-medium cursor-pointer shrink-0"
          >
            <option value="All">All sources</option>
            <option value="Inbound">Inbound</option>
            <option value="Referral">Referral</option>
            <option value="Outbound">Outbound</option>
            <option value="Partner">Partner</option>
            <option value="Event">Event</option>
          </select>
        </div>
      </GlassCard>

      {/* Sortable lead table */}
      <GlassCard padded={false} className="overflow-hidden">
        {sortedLeads.length === 0 ? (
          <EmptyState
            icon={<UserPlus className="w-5 h-5" />}
            title="No leads found"
            description="Adjust your filters or add a new inbound prospect to begin qualification."
            action={
              <Button
                variant="outline-neon"
                size="sm"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('all');
                  setSourceFilter('All');
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left border-collapse">
              <thead>
                <tr className="border-b neo-divider text-xs font-semibold ink-3">
                  <th className="py-3.5 pl-6 pr-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('name')}
                      className="inline-flex items-center gap-1.5 hover:ink-1 cursor-pointer"
                    >
                      Lead {renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="py-3.5 px-4">Source</th>
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('score')}
                      className="inline-flex items-center gap-1.5 hover:ink-1 cursor-pointer"
                    >
                      Score {renderSortIcon('score')}
                    </button>
                  </th>
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1.5 hover:ink-1 cursor-pointer"
                    >
                      Status {renderSortIcon('status')}
                    </button>
                  </th>
                  <th className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('estimatedValue')}
                      className="inline-flex items-center gap-1.5 hover:ink-1 cursor-pointer ml-auto"
                    >
                      Est. value {renderSortIcon('estimatedValue')}
                    </button>
                  </th>
                  <th className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('nextFollowUp')}
                      className="inline-flex items-center gap-1.5 hover:ink-1 cursor-pointer"
                    >
                      Follow-up {renderSortIcon('nextFollowUp')}
                    </button>
                  </th>
                  <th className="py-3.5 px-4">Owner</th>
                  <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="neo-divide-y text-sm">
                {sortedLeads.map((lead) => {
                  const owner = getMember(lead.ownerId);
                  const due = getDueDateMeta(lead.nextFollowUp, lead.status === 'lost');
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => setSelectedId(lead.id)}
                      className="neo-row-hover transition-colors cursor-pointer"
                    >
                      <td className="py-row pl-6 pr-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={lead.name} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold ink-1 truncate">{lead.name}</p>
                            <p className="text-xs ink-3 truncate">
                              {lead.company}
                              {lead.title ? ` · ${lead.title}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-row px-4">
                        <StatusPill label={lead.source} tone="slate" />
                      </td>
                      <td className="py-row px-4">
                        <ScoreBar score={lead.score} />
                      </td>
                      <td className="py-row px-4">
                        <LeadStatusText status={lead.status} />
                      </td>
                      <td className="py-row px-4 text-right font-mono tabular-nums ink-1 font-semibold">
                        {formatCurrency(lead.estimatedValue)}
                      </td>
                      <td className="py-row px-4">
                        <span
                          className={cn(
                            'font-mono tabular-nums text-xs',
                            due.isOverdue
                              ? 'text-rose-400 font-semibold'
                              : due.isToday
                              ? 'accent-text font-semibold'
                              : 'ink-3'
                          )}
                        >
                          {due.label}
                        </span>
                      </td>
                      <td className="py-row px-4">
                        {owner && (
                          <div className="flex items-center gap-2">
                            <Avatar src={owner.avatar} name={owner.name} size="xs" />
                            <span className="text-xs ink-2">{owner.name.split(' ')[0]}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-row pl-4 pr-6 text-right">
                        <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => openEdit(lead)}
                            aria-label={`Edit ${lead.name}`}
                            className="w-8 h-8 rounded-full flex items-center justify-center ink-3 hover:ink-1 neo-row-hover cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(lead)}
                            aria-label={`Delete ${lead.name}`}
                            className="w-8 h-8 rounded-full flex items-center justify-center ink-3 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Lead Detail & Follow-Up Slide-Over */}
      <SlideOver
        open={Boolean(selectedLead)}
        onClose={() => setSelectedId(null)}
        title={selectedLead?.name ?? ''}
        subtitle={
          selectedLead
            ? `${selectedLead.company}${selectedLead.title ? ` · ${selectedLead.title}` : ''}`
            : undefined
        }
        width="lg"
        headerAction={
          selectedLead ? (
            <Button variant="outline-neon" size="sm" onClick={() => openEdit(selectedLead)}>
              Edit
            </Button>
          ) : undefined
        }
      >
        {selectedLead && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b neo-divider">
              <div className="flex items-center gap-3">
                <select
                  aria-label="Update lead status"
                  value={selectedLead.status}
                  onChange={(e) => {
                    updateLead(selectedLead.id, { status: e.target.value as LeadStatus });
                    pushToast({ title: 'Lead status updated', tone: 'info' });
                  }}
                  className="h-9 px-3 rounded-full glass-input glass-select text-xs font-semibold cursor-pointer"
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="proposal">Proposal</option>
                  <option value="lost">Lost</option>
                </select>
                <span className="font-display tabular-nums text-lg font-extrabold ink-1">
                  {formatCurrency(selectedLead.estimatedValue)}
                </span>
              </div>

              <Button
                size="sm"
                onClick={() => {
                  convertLeadToCustomer(selectedLead.id);
                  setSelectedId(null);
                }}
              >
                <UserCheck className="w-3.5 h-3.5" />
                Convert to customer
              </Button>
            </div>

            <div className="neon-subcard neon-subcard-violet rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <label htmlFor="lead-score-slider" className="text-xs font-semibold ink-2">
                  Qualification score
                </label>
                <span className="font-mono tabular-nums text-sm font-bold ink-1">
                  {selectedLead.score} / 100
                </span>
              </div>
              <input
                id="lead-score-slider"
                type="range"
                min={0}
                max={100}
                value={selectedLead.score}
                onChange={(e) => updateLead(selectedLead.id, { score: Number(e.target.value) })}
                className="w-full glass-range cursor-pointer"
              />
              <div className="flex items-center justify-between text-[11px] ink-4">
                <span>Cold (0–39)</span>
                <span>Warm (40–79)</span>
                <span>Sales-ready (80–100)</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-4 border-y neo-divider text-xs">
              <a
                href={`mailto:${selectedLead.email}`}
                className="flex items-center gap-2 ink-2 hover:accent-text"
              >
                <Mail className="w-3.5 h-3.5 accent-text shrink-0" />
                <span className="truncate">{selectedLead.email}</span>
              </a>
              <p className="flex items-center gap-2 ink-2 font-mono">
                <Phone className="w-3.5 h-3.5 ink-3 shrink-0" />
                <span>{selectedLead.phone || '—'}</span>
              </p>
              <p className="ink-3">
                Source: <span className="ink-1 font-medium">{selectedLead.source}</span>
              </p>
              <p className="ink-3">
                Next follow-up:{' '}
                <span className="font-mono ink-1 font-medium">
                  {formatShortDate(selectedLead.nextFollowUp)}
                </span>
              </p>
            </div>

            {selectedLead.notes && (
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold ink-3">Context notes</h3>
                <p className="text-sm ink-2 leading-relaxed">{selectedLead.notes}</p>
              </div>
            )}

            <form onSubmit={handleLogFollowUp} className="space-y-3 pt-1">
              <h3 className="text-xs font-semibold ink-2">Log follow-up</h3>
              <div className="grid grid-cols-2 gap-3">
                <select
                  aria-label="Follow-up channel"
                  value={followChannel}
                  onChange={(e) => setFollowChannel(e.target.value as FollowUpNote['channel'])}
                  className="h-9 px-3 rounded-xl glass-input glass-select text-xs"
                >
                  <option value="Call">Call</option>
                  <option value="Email">Email</option>
                  <option value="Meeting">Meeting</option>
                  <option value="Note">Internal note</option>
                </select>
                <input
                  type="date"
                  aria-label="Next follow-up date"
                  value={followNextDate}
                  onChange={(e) => setFollowNextDate(e.target.value)}
                  className="h-9 px-3 rounded-xl glass-input text-xs font-mono"
                />
              </div>
              <textarea
                rows={2}
                required
                value={followSummary}
                onChange={(e) => setFollowSummary(e.target.value)}
                placeholder="Summarize outcome or next step..."
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm resize-none"
              />
              <div className="flex justify-end">
                <Button type="submit" variant="outline-neon" size="sm">
                  Save follow-up
                </Button>
              </div>
            </form>

            <div className="space-y-2.5 pt-2 border-t neo-divider">
              <h3 className="text-xs font-semibold ink-3">
                Follow-up history ({selectedLead.followUps.length})
              </h3>
              {selectedLead.followUps.length === 0 ? (
                <p className="text-xs ink-4">No touchpoints logged yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {selectedLead.followUps.map((fu) => {
                    const author = getMember(fu.authorId);
                    return (
                      <div key={fu.id} className="neon-subcard rounded-xl p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <div className="flex items-center gap-2">
                            <StatusPill label={fu.channel} tone="violet" />
                            <span className="ink-3">{author?.name.split(' ')[0] ?? 'Team'}</span>
                          </div>
                          <span className="font-mono text-[11px] ink-4">
                            {formatShortDate(fu.date)}
                          </span>
                        </div>
                        <p className="text-xs ink-2 leading-relaxed">{fu.summary}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-3 border-t neo-divider">
              <Button variant="danger" size="sm" onClick={() => setDeleteTarget(selectedLead)}>
                <Trash2 className="w-3.5 h-3.5" />
                Delete lead
              </Button>
            </div>
          </div>
        )}
      </SlideOver>

      {/* Add / Edit Lead Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLead ? 'Edit lead' : 'Add new lead'}
        description="Capture prospect contact information, source, and qualification score."
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="lead-name">Full name</FieldLabel>
              <input
                id="lead-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="lead-company">Company</FieldLabel>
              <input
                id="lead-company"
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="lead-title">Job title</FieldLabel>
              <input
                id="lead-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="lead-email">Email</FieldLabel>
              <input
                id="lead-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="lead-phone">Phone</FieldLabel>
              <input
                id="lead-phone"
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <FieldLabel htmlFor="lead-source">Source</FieldLabel>
              <select
                id="lead-source"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value as LeadSource })}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                <option value="Inbound">Inbound</option>
                <option value="Referral">Referral</option>
                <option value="Outbound">Outbound</option>
                <option value="Partner">Partner</option>
                <option value="Event">Event</option>
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="lead-status">Status</FieldLabel>
              <select
                id="lead-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="proposal">Proposal</option>
                <option value="lost">Lost</option>
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="lead-score">Score (0–100)</FieldLabel>
              <input
                id="lead-score"
                type="number"
                min={0}
                max={100}
                value={form.score}
                onChange={(e) => setForm({ ...form, score: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <FieldLabel htmlFor="lead-value">Est. value (USD)</FieldLabel>
              <input
                id="lead-value"
                type="number"
                min={0}
                step={500}
                value={form.estimatedValue}
                onChange={(e) => setForm({ ...form, estimatedValue: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="lead-followup">Next follow-up</FieldLabel>
              <input
                id="lead-followup"
                type="date"
                value={form.nextFollowUp}
                onChange={(e) => setForm({ ...form, nextFollowUp: e.target.value })}
                className="w-full h-10 px-3 rounded-xl glass-input text-sm font-mono"
              />
            </div>
            <div>
              <FieldLabel htmlFor="lead-owner">Owner</FieldLabel>
              <select
                id="lead-owner"
                value={form.ownerId}
                onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                {state.team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="lead-notes">Notes</FieldLabel>
            <textarea
              id="lead-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t neo-divider">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingLead ? 'Save changes' : 'Add lead'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteLead(deleteTarget.id);
            if (selectedId === deleteTarget.id) setSelectedId(null);
          }
        }}
        title="Delete lead"
        message={
          deleteTarget
            ? `Remove ${deleteTarget.name} (${deleteTarget.company}) and their follow-up log?`
            : ''
        }
      />
    </div>
  );
}
