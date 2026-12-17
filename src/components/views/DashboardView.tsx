import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  DollarSign,
  Mail,
  MoreHorizontal,
  PieChart as PieChartIcon,
  Plus,
  Users,
  Zap,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { MONTHLY_ANALYTICS, REVENUE_BY_SEGMENT } from '../../data/seedData';
import type { NavRoute } from '../../types/crm';
import {
  cn,
  formatCurrency,
  formatRelativeTime,
  getDueDateMeta,
} from '../../utils/format';
import {
  Avatar,
  Button,
  CompanyMark,
  CustomerStatusText,
  GlassCard,
  MiniSparkline,
  NeonKpiCard,
  PriorityText,
  SectionHeading,
  SegmentedControl,
  Skeleton,
} from '../ui/GlassPrimitives';
import {
  AnalyticsCornerWaves,
  HeroGrowthGraphic,
  RocketGraphic,
  WavingHandIcon,
} from '../ui/NeonArtwork';

interface DashboardViewProps {
  onNavigate: (route: NavRoute, options?: { focusId?: string }) => void;
  onOpenNewDeal: () => void;
  onOpenUpgrade: () => void;
}

interface TooltipPayloadEntry {
  value?: number;
  payload?: {
    month: string;
    revenue: number;
    prevYear: number;
    salesCount: number;
  };
}

function NeonRevenueTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
}) {
  if (!active || !payload?.length || !payload[0].payload) return null;
  const row = payload[0].payload;
  const growth =
    row.prevYear > 0 ? Math.round(((row.revenue - row.prevYear) / row.prevYear) * 100) : 0;

  return (
    <div className="glass-strong rounded-xl px-3.5 py-2.5 text-center min-w-[118px] shadow-[0_14px_34px_-12px_rgba(139,92,246,0.75)]">
      <p className="font-display font-bold text-sm ink-1 tabular-nums">
        {formatCurrency(row.revenue, true)}
      </p>
      <p className="inline-flex items-center justify-center gap-0.5 text-[11px] font-semibold text-emerald-400 mt-0.5 tabular-nums">
        <ArrowUp className="w-3 h-3 stroke-[2.5]" />+{growth}%
      </p>
      <p className="text-[10px] ink-4 mt-0.5">
        {row.month} · {row.salesCount} deals
      </p>
    </div>
  );
}

const CUSTOMER_SPARKS = [
  { data: [14, 19, 17, 25, 22, 29, 27, 34], stroke: '#10B981', cardClass: 'neon-subcard-emerald' },
  { data: [10, 14, 13, 18, 22, 19, 24, 28], stroke: '#38BDF8', cardClass: 'neon-subcard-cyan' },
  { data: [16, 15, 21, 19, 26, 24, 30, 32], stroke: '#10B981', cardClass: 'neon-subcard' },
  { data: [11, 16, 14, 21, 18, 24, 22, 29], stroke: '#A855F7', cardClass: 'neon-subcard-violet' },
];

export function DashboardView({ onNavigate, onOpenNewDeal, onOpenUpgrade }: DashboardViewProps) {
  const { state, getMember, toggleTask } = useCRM();
  const [period, setPeriod] = useState<'30d' | '90d' | '12m'>('30d');
  const [chartRange, setChartRange] = useState<'12m' | '6m' | '3m'>('12m');
  const [loading, setLoading] = useState(false);

  const isDark = state.appearance.colorMode === 'dark';

  const handlePeriodChange = (next: '30d' | '90d' | '12m') => {
    setPeriod(next);
    setLoading(true);
    window.setTimeout(() => setLoading(false), 260);
  };

  const chartData = useMemo(() => {
    if (chartRange === '3m') return MONTHLY_ANALYTICS.slice(9);
    if (chartRange === '6m') return MONTHLY_ANALYTICS.slice(6);
    return MONTHLY_ANALYTICS;
  }, [chartRange]);

  const kpi = useMemo(() => {
    const totalCustomers = state.customers.length;
    const activeAccounts = state.customers.filter((c) => c.status === 'active').length;
    const mrr = state.customers.reduce((sum, c) => sum + c.mrr, 0);
    const ltv = state.customers.reduce((sum, c) => sum + c.ltv, 0);

    const deltas =
      period === '12m'
        ? { c: '+44%', a: '+38%', m: '+52%', l: '+61%', label: 'vs last year' }
        : period === '90d'
        ? { c: '+26%', a: '+19%', m: '+31%', l: '+40%', label: 'vs last quarter' }
        : { c: '+18%', a: '+12%', m: '+24%', l: '+32%', label: 'vs last month' };

    return { totalCustomers, activeAccounts, mrr, ltv, deltas };
  }, [period, state.customers]);

  const recentCustomers = useMemo(() => {
    return [...state.customers]
      .sort((a, b) => {
        const cmp = b.lastContact.localeCompare(a.lastContact);
        if (cmp !== 0) return cmp;
        return b.mrr - a.mrr;
      })
      .slice(0, 4);
  }, [state.customers]);

  const upcomingTasks = useMemo(() => {
    return [...state.tasks]
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.dueDate.localeCompare(b.dueDate);
      })
      .slice(0, 4);
  }, [state.tasks]);

  const firstName = state.profile.name.split(' ')[0] || 'Elena';
  const totalSegmentValue = REVENUE_BY_SEGMENT.reduce((s, x) => s + x.value, 0);

  return (
    <div className="space-y-5 lg:space-y-6">
      {/* Hero welcome strip matching screenshot */}
      <section className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1 pb-1 min-h-[112px]">
        <div className="space-y-2 z-10 max-w-xl">
          <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-tight ink-1 leading-[1.08] flex items-center gap-3 flex-wrap">
            <span>Good morning, {firstName}</span>
            <WavingHandIcon className="w-9 h-9 sm:w-10 sm:h-10" />
          </h1>
          <p className="text-sm sm:text-[15px] ink-3">
            Here&apos;s what&apos;s happening with your business today.
          </p>
        </div>

        <div className="hidden lg:flex items-center justify-center flex-1 -my-5">
          <HeroGrowthGraphic className="w-[330px] h-[142px]" />
        </div>

        <div className="flex items-center gap-2.5 shrink-0 z-10 flex-wrap">
          <div className="relative">
            <Calendar className="w-4 h-4 accent-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Select date range"
              value={period}
              onChange={(e) => handlePeriodChange(e.target.value as '30d' | '90d' | '12m')}
              className="appearance-none h-10 pl-10 pr-9 rounded-xl glass-input glass-select text-xs sm:text-sm font-medium cursor-pointer shadow-[0_8px_24px_-12px_rgba(124,58,237,0.5)]"
            >
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="12m">Last 12 months</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 ink-3 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <Button size="md" onClick={onOpenNewDeal} className="h-10">
            <Plus className="w-4 h-4" />
            New Deal
          </Button>
        </div>
      </section>

      {/* 4 Color-Coded Glowing KPI Cards */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-11 h-11 rounded-xl" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-7 w-20" />
                </div>
              </div>
              <Skeleton className="h-4 w-full" />
            </div>
          ))
        ) : (
          <>
            <NeonKpiCard
              tone="violet"
              label="Total Customers"
              value={kpi.totalCustomers}
              delta={kpi.deltas.c}
              deltaLabel={kpi.deltas.label}
              icon={<Users className="w-5 h-5" />}
              sparkData={[12, 18, 15, 22, 20, 29, 27, 36]}
              onClick={() => onNavigate('customers')}
              delay={0}
            />
            <NeonKpiCard
              tone="emerald"
              label="Active Accounts"
              value={kpi.activeAccounts}
              delta={kpi.deltas.a}
              deltaLabel={kpi.deltas.label}
              icon={<Zap className="w-5 h-5" />}
              sparkData={[10, 17, 15, 24, 21, 28, 30, 34]}
              onClick={() => onNavigate('customers')}
              delay={0.04}
            />
            <NeonKpiCard
              tone="amber"
              label="Monthly Recurring"
              value={kpi.mrr}
              prefix="$"
              delta={kpi.deltas.m}
              deltaLabel={kpi.deltas.label}
              icon={<Calendar className="w-5 h-5" />}
              sparkData={[14, 19, 17, 23, 20, 27, 25, 33]}
              onClick={() => onNavigate('analytics')}
              delay={0.08}
            />
            <NeonKpiCard
              tone="cyan"
              label="Lifetime Value"
              value={kpi.ltv}
              prefix="$"
              delta={kpi.deltas.l}
              deltaLabel={kpi.deltas.label}
              icon={<DollarSign className="w-5 h-5" />}
              sparkData={[11, 16, 15, 22, 21, 26, 28, 35]}
              onClick={() => onNavigate('analytics')}
              delay={0.12}
            />
          </>
        )}
      </section>

      {/* Middle Row: Revenue Overview (8 cols) + Revenue Analytics (4 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <GlassCard delay={0.14} className="xl:col-span-7 2xl:col-span-8 flex flex-col">
          <SectionHeading
            tone="violet"
            icon={<BarChart3 className="w-4 h-4" />}
            title="Revenue Overview"
            subtitle={
              chartRange === '12m'
                ? 'Your revenue performance over the last 12 months'
                : chartRange === '6m'
                ? 'Your revenue performance over the last 6 months'
                : 'Your revenue performance over the last 3 months'
            }
            className="mb-5"
            action={
              <SegmentedControl
                layoutId="dash-rev-range"
                value={chartRange}
                onChange={setChartRange}
                options={[
                  { value: '12m', label: '12M' },
                  { value: '6m', label: '6M' },
                  { value: '3m', label: '3M' },
                ]}
              />
            }
          />

          <div className="h-[256px] w-full min-w-0 flex-1">
            {loading ? (
              <Skeleton className="w-full h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 14, right: 14, left: -10, bottom: 2 }}>
                  <defs>
                    <linearGradient id="neonRevArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9333EA" stopOpacity={isDark ? 0.42 : 0.24} />
                      <stop offset="60%" stopColor="#4F46E5" stopOpacity={isDark ? 0.14 : 0.08} />
                      <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="neonRevStroke" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#6366F1" />
                      <stop offset="45%" stopColor="#A855F7" />
                      <stop offset="100%" stopColor="#D8B4FE" />
                    </linearGradient>
                    <filter id="neonLineGlow" x="-10%" y="-35%" width="120%" height="170%">
                      <feGaussianBlur stdDeviation="3.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 4"
                    stroke={isDark ? 'rgba(139, 92, 246, 0.14)' : 'rgba(100, 116, 139, 0.16)'}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#8B95B8' : '#64748B', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickFormatter={(v: number) => (v === 0 ? '$0' : `$${Math.round(v / 1000)}k`)}
                    domain={[0, 210000]}
                    ticks={[0, 50000, 100000, 150000, 200000]}
                    width={54}
                  />
                  <Tooltip
                    content={<NeonRevenueTooltip />}
                    cursor={{
                      stroke: 'rgba(192, 132, 252, 0.55)',
                      strokeDasharray: '4 4',
                      strokeWidth: 1.5,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="url(#neonRevStroke)"
                    strokeWidth={2.75}
                    fill="url(#neonRevArea)"
                    filter={isDark ? 'url(#neonLineGlow)' : undefined}
                    dot={{
                      r: 3.5,
                      fill: isDark ? '#F5F3FF' : '#7C3AED',
                      stroke: '#A855F7',
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 6.5,
                      fill: '#FFFFFF',
                      stroke: '#C084FC',
                      strokeWidth: 3,
                    }}
                    animationDuration={850}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>

        {/* Revenue Analytics with vibrant neon flare & cyan corner ribbon */}
        <GlassCard tone="flare" delay={0.18} className="xl:col-span-5 2xl:col-span-4 flex flex-col justify-between overflow-hidden">
          {isDark && <AnalyticsCornerWaves />}
          <SectionHeading
            tone="cyan"
            icon={<PieChartIcon className="w-4 h-4" />}
            title="Revenue Analytics"
            subtitle="Detailed breakdown"
            className="mb-4"
            action={
              <Button
                variant="outline-neon"
                size="sm"
                onClick={() => onNavigate('analytics')}
                className="h-8 px-3 text-xs"
              >
                View Report
                <ArrowRight className="w-3 h-3" />
              </Button>
            }
          />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 flex-1 py-2">
            <div className="relative w-[156px] h-[156px] 2xl:w-[172px] 2xl:h-[172px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={REVENUE_BY_SEGMENT}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={72}
                    paddingAngle={4}
                    cornerRadius={3}
                    stroke="none"
                    animationDuration={850}
                  >
                    {REVENUE_BY_SEGMENT.map((seg) => (
                      <Cell key={seg.name} fill={seg.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-display text-xl font-extrabold ink-1 tabular-nums">
                  {formatCurrency(totalSegmentValue, true)}
                </span>
                <span className="text-[11px] ink-3 mt-0.5">Total Revenue</span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-3 min-w-0">
              {REVENUE_BY_SEGMENT.map((seg) => (
                <div key={seg.name} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={cn('w-2.5 h-2.5 rounded-full shrink-0', seg.dotClass)} />
                    <span className="ink-2 truncate font-medium">{seg.name}</span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0 font-mono tabular-nums">
                    <span className="ink-1 font-semibold">{formatCurrency(seg.value, true)}</span>
                    <span className="ink-3 w-8 text-right">{seg.share}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </section>

      {/* Bottom Row: Recent Customers (9 cols) + Scale Faster Rocket Promo (3 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <GlassCard delay={0.22} className="xl:col-span-9 flex flex-col justify-between">
          <SectionHeading
            tone="violet"
            icon={<Users className="w-4 h-4" />}
            title="Recent Customers"
            subtitle="Latest customer activity and updates"
            className="mb-4"
            action={
              <button
                type="button"
                onClick={() => onNavigate('customers')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold accent-text hover:underline cursor-pointer whitespace-nowrap"
              >
                View All
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            {recentCustomers.map((cust, idx) => {
              const owner = getMember(cust.ownerId);
              const spark = CUSTOMER_SPARKS[idx % CUSTOMER_SPARKS.length];
              return (
                <div
                  key={cust.id}
                  onClick={() => onNavigate('customers', { focusId: cust.id })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate('customers', { focusId: cust.id });
                    }
                  }}
                  className={cn(
                    'neon-subcard rounded-2xl p-3.5 flex flex-col justify-between gap-3.5 cursor-pointer text-left',
                    spark.cardClass
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <CompanyMark company={cust.company} size="sm" />
                    <CustomerStatusText status={cust.status} />
                  </div>

                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold ink-1 truncate">{cust.company}</p>
                    <p className="text-[11px] ink-3 truncate mt-0.5">
                      {cust.industry} · {cust.segment}
                    </p>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <span className="font-display text-sm font-bold ink-1 tabular-nums whitespace-nowrap">
                      {cust.mrr > 0 ? `${formatCurrency(cust.mrr)}/mo` : '—'}
                    </span>
                    <MiniSparkline data={spark.data} stroke={spark.stroke} className="w-16 h-7" />
                  </div>

                  <div className="pt-2.5 border-t neo-divider flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar src={owner?.avatar} name={owner?.name ?? cust.name} size="xs" />
                      <span className="text-xs ink-2 truncate">
                        {owner?.name.split(' ')[0] ?? cust.name.split(' ')[0]}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <a
                        href={`mailto:${cust.email}`}
                        aria-label={`Email ${cust.company}`}
                        className="w-6 h-6 rounded-md flex items-center justify-center ink-3 hover:ink-1 neo-row-hover transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onNavigate('customers', { focusId: cust.id })}
                        aria-label={`Inspect ${cust.company}`}
                        className="w-6 h-6 rounded-md flex items-center justify-center ink-3 hover:ink-1 neo-row-hover transition-colors cursor-pointer"
                      >
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Scale Faster Rocket Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.26 }}
          whileHover={{ y: -3 }}
          className="xl:col-span-3 neon-promo-rocket rounded-2xl p-5 relative overflow-hidden flex flex-col justify-end min-h-[238px]"
        >
          <div className="absolute inset-0">
            <RocketGraphic />
          </div>
          <div className="relative z-10 max-w-[190px] space-y-2.5">
            <div>
              <h2 className="font-display text-xl font-extrabold text-white leading-tight">
                Scale Faster
              </h2>
              <p className="text-xs text-indigo-100/80 mt-1 leading-relaxed">
                Get more customers, grow your revenue.
              </p>
            </div>
            <Button size="sm" onClick={onOpenUpgrade} className="h-9 px-4 text-xs">
              Upgrade Now
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Secondary Operational Row: Recent Activities + Upcoming Tasks */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <GlassCard delay={0.3}>
          <SectionHeading
            tone="cyan"
            icon={<Activity className="w-4 h-4" />}
            title="Recent Activities"
            subtitle="Live updates across deals, leads, and accounts"
            className="mb-4"
            action={
              <button
                type="button"
                onClick={() => onNavigate('pipeline')}
                className="inline-flex items-center gap-1 text-xs font-semibold accent-text hover:underline cursor-pointer"
              >
                Pipeline
                <ArrowRight className="w-3 h-3" />
              </button>
            }
          />
          <div className="neo-divide-y">
            {state.activities.slice(0, 4).map((act) => {
              const actor = getMember(act.actorId);
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onNavigate(act.route)}
                  className="w-full py-3 first:pt-1 last:pb-0 flex items-center gap-3 text-left cursor-pointer neo-row-hover rounded-xl px-2 -mx-2 transition-colors"
                >
                  <Avatar src={actor?.avatar} name={actor?.name ?? 'Team'} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm ink-2 truncate">
                      <span className="font-semibold ink-1">
                        {actor?.name.split(' ')[0] ?? 'Member'}
                      </span>{' '}
                      {act.action} <span className="font-semibold ink-1">{act.target}</span>
                    </p>
                    {act.detail && <p className="text-[11px] ink-3 truncate mt-0.5">{act.detail}</p>}
                  </div>
                  <span className="font-mono tabular-nums text-[11px] ink-4 shrink-0">
                    {formatRelativeTime(act.timestamp)}
                  </span>
                </button>
              );
            })}
          </div>
        </GlassCard>

        <GlassCard delay={0.34}>
          <SectionHeading
            tone="emerald"
            icon={<CheckSquare className="w-4 h-4" />}
            title="Upcoming Tasks"
            subtitle="Prioritized follow-ups and renewal actions"
            className="mb-4"
            action={
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="inline-flex items-center gap-1 text-xs font-semibold accent-text hover:underline cursor-pointer"
              >
                View All
                <ArrowRight className="w-3 h-3" />
              </button>
            }
          />
          <div className="neo-divide-y">
            {upcomingTasks.map((task) => {
              const due = getDueDateMeta(task.dueDate, task.completed);
              return (
                <div
                  key={task.id}
                  className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.86 }}
                      onClick={() => toggleTask(task.id)}
                      aria-label={
                        task.completed ? `Reopen "${task.title}"` : `Complete "${task.title}"`
                      }
                      className={cn(
                        'w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors',
                        task.completed
                          ? 'btn-accent border-transparent text-white'
                          : 'border-violet-400/50 hover:border-violet-300 neo-tint'
                      )}
                    >
                      {task.completed && <Check className="w-3 h-3 stroke-[2.8]" />}
                    </motion.button>
                    <div className="min-w-0">
                      <p
                        className={cn(
                          'text-sm truncate',
                          task.completed ? 'ink-4 line-through' : 'ink-1 font-medium'
                        )}
                      >
                        {task.title}
                      </p>
                      <p className="text-[11px] ink-3 truncate mt-0.5">
                        {task.relatedTo} ·{' '}
                        <span
                          className={cn(
                            'font-mono tabular-nums',
                            due.isOverdue
                              ? 'text-rose-400 font-semibold'
                              : due.isToday
                              ? 'accent-text font-semibold'
                              : 'ink-4'
                          )}
                        >
                          {due.label}
                        </span>
                      </p>
                    </div>
                  </div>
                  <PriorityText priority={task.priority} />
                </div>
              );
            })}
          </div>
        </GlassCard>
      </section>
    </div>
  );
}
