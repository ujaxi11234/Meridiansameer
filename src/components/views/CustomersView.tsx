import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  DollarSign,
  LayoutGrid,
  List,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
  Zap,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import type { Customer, CustomerSegment, CustomerStatus } from '../../types/crm';
import { cn, formatCurrency, formatFullDate, getStageLabel } from '../../utils/format';
import {
  Avatar,
  Button,
  CompanyMark,
  CustomerStatusText,
  EmptyState,
  FieldLabel,
  GlassCard,
  IconTile,
  MiniSparkline,
  NeonKpiCard,
  SegmentedControl,
  StatusPill,
} from '../ui/GlassPrimitives';
import { ConfirmDialog, Modal, SlideOver } from '../ui/Overlays';

interface CustomersViewProps {
  focusId?: string;
  onClearFocus?: () => void;
}

const EMPTY_FORM = {
  name: '',
  company: '',
  role: '',
  email: '',
  phone: '',
  industry: 'Software',
  segment: 'Mid-market' as CustomerSegment,
  location: '',
  status: 'active' as CustomerStatus,
  mrr: '6500',
  ltv: '78000',
  ownerId: 'tm_1',
  notes: '',
};

function getCustomerSpark(id: string, status: CustomerStatus) {
  let seed = 0;
  for (let i = 0; i < id.length; i += 1) seed += id.charCodeAt(i) * (i + 3);
  const base = status === 'churned' ? [26, 22, 23, 18, 15, 13, 10] : status === 'at_risk' ? [22, 25, 20, 21, 17, 19, 16] : [12, 16, 15, 21, 19, 25, 29];
  const data = base.map((v, idx) => Math.max(4, v + ((seed + idx * 7) % 7) - 3));
  const stroke =
    status === 'active'
      ? '#10B981'
      : status === 'prospect'
      ? '#38BDF8'
      : status === 'at_risk'
      ? '#F59E0B'
      : '#FB7185';
  const cardTone =
    status === 'active'
      ? 'emerald'
      : status === 'prospect'
      ? 'cyan'
      : status === 'at_risk'
      ? 'amber'
      : 'rose';
  return { data, stroke, cardTone } as const;
}

export function CustomersView({ focusId, onClearFocus }: CustomersViewProps) {
  const { state, getMember, addCustomer, updateCustomer, deleteCustomer } = useCRM();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CustomerStatus>('all');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'recent' | 'mrr' | 'name'>('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (focusId && state.customers.some((c) => c.id === focusId)) {
      setSelectedId(focusId);
      onClearFocus?.();
    }
  }, [focusId, onClearFocus, state.customers]);

  const industries = useMemo(() => {
    const set = new Set(state.customers.map((c) => c.industry).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [state.customers]);

  const statusCounts = useMemo(
    () => ({
      all: state.customers.length,
      active: state.customers.filter((c) => c.status === 'active').length,
      prospect: state.customers.filter((c) => c.status === 'prospect').length,
      at_risk: state.customers.filter((c) => c.status === 'at_risk').length,
      churned: state.customers.filter((c) => c.status === 'churned').length,
    }),
    [state.customers]
  );

  const totals = useMemo(() => {
    const totalMrr = state.customers.reduce((s, c) => s + c.mrr, 0);
    const totalLtv = state.customers.reduce((s, c) => s + c.ltv, 0);
    return { totalMrr, totalLtv };
  }, [state.customers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.customers.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (industryFilter !== 'All' && c.industry !== industryFilter) return false;
      if (!q) return true;
      return (
        c.company.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'mrr') return b.mrr - a.mrr;
      if (sortBy === 'name') return a.company.localeCompare(b.company);
      return b.lastContact.localeCompare(a.lastContact);
    });
  }, [industryFilter, query, sortBy, state.customers, statusFilter]);

  const selectedCustomer = useMemo(
    () => state.customers.find((c) => c.id === selectedId) ?? null,
    [selectedId, state.customers]
  );

  const linkedDeals = useMemo(() => {
    if (!selectedCustomer) return [];
    return state.deals.filter(
      (d) =>
        d.customerId === selectedCustomer.id ||
        d.company.toLowerCase() === selectedCustomer.company.toLowerCase()
    );
  }, [selectedCustomer, state.deals]);

  const openCreate = () => {
    setEditingCustomer(null);
    setForm({ ...EMPTY_FORM, ownerId: state.profile.memberId });
    setModalOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setForm({
      name: customer.name,
      company: customer.company,
      role: customer.role,
      email: customer.email,
      phone: customer.phone,
      industry: customer.industry,
      segment: customer.segment,
      location: customer.location,
      status: customer.status,
      mrr: String(customer.mrr),
      ltv: String(customer.ltv),
      ownerId: customer.ownerId,
      notes: customer.notes,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company.trim() || !form.name.trim()) return;
    const payload = {
      name: form.name.trim(),
      company: form.company.trim(),
      role: form.role.trim() || 'Primary Contact',
      email: form.email.trim(),
      phone: form.phone.trim(),
      industry: form.industry.trim() || 'Software',
      segment: form.segment,
      location: form.location.trim() || 'Remote',
      status: form.status,
      mrr: Math.max(0, Number(form.mrr) || 0),
      ltv: Math.max(0, Number(form.ltv) || 0),
      ownerId: form.ownerId,
      notes: form.notes.trim(),
    };

    if (editingCustomer) {
      updateCustomer(editingCustomer.id, payload);
    } else {
      addCustomer(payload);
    }
    setModalOpen(false);
  };

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setIndustryFilter('All');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
        <div className="flex items-center gap-3.5">
          <IconTile tone="violet" size="lg">
            <Users className="w-6 h-6" />
          </IconTile>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight ink-1">Customers</h1>
            <p className="text-sm ink-3 mt-0.5">
              Manage active accounts, renewal health, and customer stakeholders.
            </p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Add Customer
        </Button>
      </div>

      {/* 4 Glowing Neon KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <NeonKpiCard
          tone="violet"
          label="Total Customers"
          value={statusCounts.all}
          delta="+18%"
          icon={<Users className="w-5 h-5" />}
          sparkData={[12, 16, 15, 22, 20, 27, 29, 34]}
          delay={0}
        />
        <NeonKpiCard
          tone="emerald"
          label="Active Accounts"
          value={statusCounts.active}
          delta="+12%"
          icon={<Zap className="w-5 h-5" />}
          sparkData={[10, 14, 15, 20, 19, 25, 26, 31]}
          delay={0.04}
        />
        <NeonKpiCard
          tone="amber"
          label="Monthly Recurring"
          value={totals.totalMrr}
          prefix="$"
          delta="+24%"
          icon={<Calendar className="w-5 h-5" />}
          sparkData={[14, 19, 17, 24, 21, 27, 28, 35]}
          delay={0.08}
        />
        <NeonKpiCard
          tone="cyan"
          label="Lifetime Value"
          value={totals.totalLtv}
          prefix="$"
          delta="+32%"
          icon={<DollarSign className="w-5 h-5" />}
          sparkData={[11, 15, 16, 21, 22, 26, 29, 36]}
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
                placeholder="Search company, contact, industry..."
                aria-label="Search customers"
                className="w-full h-10 pl-10 pr-3.5 rounded-full glass-input text-sm"
              />
            </div>
            <SegmentedControl
              layoutId="customer-status-filter"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'all', label: 'All', count: statusCounts.all },
                { value: 'active', label: 'Active', count: statusCounts.active },
                { value: 'prospect', label: 'Prospect', count: statusCounts.prospect },
                { value: 'at_risk', label: 'At risk', count: statusCounts.at_risk },
                { value: 'churned', label: 'Churned', count: statusCounts.churned },
              ]}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <select
              aria-label="Filter by industry"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="h-9 px-3.5 rounded-full glass-input glass-select text-xs font-medium cursor-pointer"
            >
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind === 'All' ? 'All industries' : ind}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort customers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-9 px-3.5 rounded-full glass-input glass-select text-xs font-medium cursor-pointer"
            >
              <option value="recent">Recent contact</option>
              <option value="mrr">Highest MRR</option>
              <option value="name">Company A–Z</option>
            </select>

            <div className="inline-flex p-1 rounded-full glass-recessed">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={cn(
                  'w-8 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors',
                  viewMode === 'grid' ? 'btn-accent text-white' : 'ink-3 hover:ink-1'
                )}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={cn(
                  'w-8 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors',
                  viewMode === 'table' ? 'btn-accent text-white' : 'ink-3 hover:ink-1'
                )}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Content */}
      {filtered.length === 0 ? (
        <GlassCard>
          <EmptyState
            icon={<Users className="w-5 h-5" />}
            title="No matching customers"
            description="Try adjusting your search query or clearing the active status and industry filters."
            action={
              <Button variant="outline-neon" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            }
          />
        </GlassCard>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 lg:gap-5">
          {filtered.map((customer, idx) => {
            const owner = getMember(customer.ownerId);
            const spark = getCustomerSpark(customer.id, customer.status);
            return (
              <GlassCard
                key={customer.id}
                tone={spark.cardTone}
                hoverLift
                delay={Math.min(idx * 0.03, 0.24)}
                onClick={() => setSelectedId(customer.id)}
                className="flex flex-col justify-between gap-4 p-4 sm:p-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <CompanyMark company={customer.company} size="md" />
                    <CustomerStatusText status={customer.status} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-base font-bold ink-1 truncate">{customer.company}</h3>
                    <p className="text-xs ink-3 truncate mt-0.5">
                      {customer.industry} · {customer.segment}
                    </p>
                  </div>

                  <div className="space-y-0.5 text-xs">
                    <p className="ink-2 font-medium truncate">
                      {customer.name} <span className="ink-4 font-normal">· {customer.role}</span>
                    </p>
                    <p className="ink-3 truncate">{customer.location}</p>
                  </div>

                  <div className="flex items-end justify-between gap-2 pt-1">
                    <div>
                      <p className="font-display text-lg font-bold ink-1 tabular-nums">
                        {customer.mrr > 0 ? `${formatCurrency(customer.mrr)}/mo` : '—'}
                      </p>
                      <p className="font-mono tabular-nums text-[11px] ink-3">
                        LTV {formatCurrency(customer.ltv, true)}
                      </p>
                    </div>
                    <MiniSparkline data={spark.data} stroke={spark.stroke} className="w-[74px] h-8" />
                  </div>
                </div>

                <div className="pt-3.5 border-t neo-divider flex items-center justify-between gap-2">
                  {owner ? (
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar src={owner.avatar} name={owner.name} size="xs" />
                      <span className="text-xs ink-2 truncate">{owner.name.split(' ')[0]}</span>
                    </div>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <a
                      href={`mailto:${customer.email}`}
                      aria-label={`Email ${customer.company}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center ink-3 hover:ink-1 neo-row-hover transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => openEdit(customer)}
                      aria-label={`Edit ${customer.company}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center ink-3 hover:ink-1 neo-row-hover transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(customer)}
                      aria-label={`Delete ${customer.company}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center ink-3 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <GlassCard padded={false} className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left border-collapse">
              <thead>
                <tr className="border-b neo-divider text-xs font-semibold ink-3">
                  <th className="py-3.5 pl-6 pr-4">Company</th>
                  <th className="py-3.5 px-4">Primary contact</th>
                  <th className="py-3.5 px-4">Segment</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Trend</th>
                  <th className="py-3.5 px-4 text-right">MRR</th>
                  <th className="py-3.5 px-4">Owner</th>
                  <th className="py-3.5 pl-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="neo-divide-y text-sm">
                {filtered.map((customer) => {
                  const owner = getMember(customer.ownerId);
                  const spark = getCustomerSpark(customer.id, customer.status);
                  return (
                    <tr
                      key={customer.id}
                      onClick={() => setSelectedId(customer.id)}
                      className="neo-row-hover transition-colors cursor-pointer"
                    >
                      <td className="py-row pl-6 pr-4">
                        <div className="flex items-center gap-3">
                          <CompanyMark company={customer.company} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold ink-1 truncate">{customer.company}</p>
                            <p className="text-xs ink-3 truncate">{customer.industry}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-row px-4">
                        <p className="ink-2 font-medium truncate">{customer.name}</p>
                        <p className="text-xs ink-3 truncate">{customer.email}</p>
                      </td>
                      <td className="py-row px-4 text-xs ink-2">{customer.segment}</td>
                      <td className="py-row px-4">
                        <CustomerStatusText status={customer.status} />
                      </td>
                      <td className="py-row px-4">
                        <MiniSparkline data={spark.data} stroke={spark.stroke} className="w-16 h-6" />
                      </td>
                      <td className="py-row px-4 text-right font-mono tabular-nums ink-1 font-semibold">
                        {customer.mrr > 0 ? formatCurrency(customer.mrr) : '—'}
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
                            onClick={() => openEdit(customer)}
                            aria-label={`Edit ${customer.company}`}
                            className="w-8 h-8 rounded-full flex items-center justify-center ink-3 hover:ink-1 neo-row-hover cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(customer)}
                            aria-label={`Delete ${customer.company}`}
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
        </GlassCard>
      )}

      {/* Customer Detail Slide-Over */}
      <SlideOver
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedId(null)}
        title={selectedCustomer?.company ?? ''}
        subtitle={
          selectedCustomer ? `${selectedCustomer.industry} · ${selectedCustomer.segment}` : undefined
        }
        headerAction={
          selectedCustomer ? (
            <Button variant="outline-neon" size="sm" onClick={() => openEdit(selectedCustomer)}>
              Edit
            </Button>
          ) : undefined
        }
      >
        {selectedCustomer && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-3 pb-5 border-b neo-divider">
              <div className="flex items-center gap-3.5">
                <CompanyMark company={selectedCustomer.company} size="lg" />
                <div>
                  <p className="text-sm font-bold ink-1">{selectedCustomer.name}</p>
                  <p className="text-xs ink-3">{selectedCustomer.role}</p>
                  <div className="mt-1.5">
                    <CustomerStatusText status={selectedCustomer.status} />
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="font-display tabular-nums text-lg font-extrabold ink-1">
                  {selectedCustomer.mrr > 0 ? `${formatCurrency(selectedCustomer.mrr)}/mo` : 'Pilot'}
                </p>
                <p className="font-mono tabular-nums text-xs ink-3">
                  LTV {formatCurrency(selectedCustomer.ltv)}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <h3 className="text-xs font-semibold ink-3">Contact details</h3>
              <div className="space-y-2.5 ink-2">
                <a
                  href={`mailto:${selectedCustomer.email}`}
                  className="flex items-center gap-2.5 hover:accent-text transition-colors"
                >
                  <Mail className="w-4 h-4 accent-text shrink-0" />
                  <span className="truncate">{selectedCustomer.email}</span>
                </a>
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 ink-3 shrink-0" />
                  <span className="font-mono text-xs">{selectedCustomer.phone || '—'}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 ink-3 shrink-0" />
                  <span>{selectedCustomer.location}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 border-y neo-divider text-xs">
              <div>
                <p className="ink-4">Customer since</p>
                <p className="font-mono ink-1 font-medium mt-1">
                  {formatFullDate(selectedCustomer.createdAt)}
                </p>
              </div>
              <div>
                <p className="ink-4">Last contact</p>
                <p className="font-mono ink-1 font-medium mt-1">
                  {formatFullDate(selectedCustomer.lastContact)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold ink-3">Account notes</h3>
              <p className="text-sm ink-2 leading-relaxed">
                {selectedCustomer.notes || 'No notes recorded yet.'}
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold ink-3">Linked deals ({linkedDeals.length})</h3>
              {linkedDeals.length === 0 ? (
                <p className="text-xs ink-4">No open or closed deals associated yet.</p>
              ) : (
                <div className="space-y-2">
                  {linkedDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="neon-subcard rounded-xl p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold ink-1 truncate">{deal.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusPill label={getStageLabel(deal.stage)} tone={deal.stage === 'closed_won' ? 'emerald' : 'violet'} />
                          <span className="font-mono text-[11px] ink-3">{deal.probability}%</span>
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-sm font-bold ink-1 shrink-0">
                        {formatCurrency(deal.value)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t neo-divider">
              <Button variant="danger" size="sm" onClick={() => setDeleteTarget(selectedCustomer)}>
                <Trash2 className="w-3.5 h-3.5" />
                Delete customer
              </Button>
            </div>
          </div>
        )}
      </SlideOver>

      {/* Add / Edit Customer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCustomer ? 'Edit customer' : 'Add customer'}
        description={
          editingCustomer
            ? `Update account details for ${editingCustomer.company}.`
            : 'Create a new account record in your customer directory.'
        }
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="cust-company">Company name</FieldLabel>
              <input
                id="cust-company"
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="e.g. Northstar Logistics"
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="cust-name">Primary contact</FieldLabel>
              <input
                id="cust-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full name"
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="cust-role">Title / role</FieldLabel>
              <input
                id="cust-role"
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="e.g. COO"
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="cust-email">Email</FieldLabel>
              <input
                id="cust-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@company.com"
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="cust-phone">Phone</FieldLabel>
              <input
                id="cust-phone"
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="cust-industry">Industry</FieldLabel>
              <input
                id="cust-industry"
                type="text"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="cust-segment">Segment</FieldLabel>
              <select
                id="cust-segment"
                value={form.segment}
                onChange={(e) => setForm({ ...form, segment: e.target.value as CustomerSegment })}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                <option value="Enterprise">Enterprise</option>
                <option value="Mid-market">Mid-market</option>
                <option value="Growth">Growth</option>
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="cust-status">Status</FieldLabel>
              <select
                id="cust-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as CustomerStatus })}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                <option value="active">Active</option>
                <option value="prospect">Prospect</option>
                <option value="at_risk">At risk</option>
                <option value="churned">Churned</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <FieldLabel htmlFor="cust-mrr">MRR (USD)</FieldLabel>
              <input
                id="cust-mrr"
                type="number"
                min={0}
                value={form.mrr}
                onChange={(e) => setForm({ ...form, mrr: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <FieldLabel htmlFor="cust-ltv">LTV (USD)</FieldLabel>
              <input
                id="cust-ltv"
                type="number"
                min={0}
                value={form.ltv}
                onChange={(e) => setForm({ ...form, ltv: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <FieldLabel htmlFor="cust-location">Location</FieldLabel>
              <input
                id="cust-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, Country"
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="cust-owner">Account owner</FieldLabel>
              <select
                id="cust-owner"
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
            <FieldLabel htmlFor="cust-notes">Notes</FieldLabel>
            <textarea
              id="cust-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Contract context, expansion signals, or onboarding milestones..."
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t neo-divider">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingCustomer ? 'Save changes' : 'Add customer'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteCustomer(deleteTarget.id);
            if (selectedId === deleteTarget.id) setSelectedId(null);
          }
        }}
        title="Delete customer"
        message={
          deleteTarget
            ? `Remove ${deleteTarget.company} from your customer directory? Linked deals will remain in your pipeline.`
            : ''
        }
      />
    </div>
  );
}
