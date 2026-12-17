import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Award,
  BarChart3,
  Briefcase,
  Download,
  Filter,
  Repeat,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { MONTHLY_ANALYTICS } from '../../data/seedData';
import type { CustomerSegment } from '../../types/crm';
import { cn, downloadCsv, formatCurrency } from '../../utils/format';
import {
  Avatar,
  Button,
  EASE_EXPO,
  GlassCard,
  IconTile,
  NeonKpiCard,
  ProgressBar,
  SectionHeading,
  SegmentedControl,
  Skeleton,
  StatusPill,
} from '../ui/GlassPrimitives';
import { AnalyticsCornerWaves } from '../ui/NeonArtwork';

type TimeRange = 'q4' | '6m' | '12m';
type SegmentFilter = 'All' | CustomerSegment;

const SEGMENT_MULTIPLIER: Record<SegmentFilter, number> = {
  All: 1,
  Enterprise: 0.53,
  'Mid-market': 0.32,
  Growth: 0.15,
};

const DEPT_TONE: Record<string, 'violet' | 'emerald' | 'cyan' | 'blue' | 'amber' | 'sky' | 'slate'> = {
  'Enterprise Sales': 'violet',
  Growth: 'emerald',
  Solutions: 'sky',
  Alliances: 'amber',
  Leadership: 'blue',
};

interface TooltipEntry {
  name?: string;
  value?: number;
  dataKey?: string;
  color?: string;
}

function AnalyticsTooltip({
  active,
  payload,
  label,
  currency = true,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  currency?: boolean;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl px-3.5 py-2.5 text-xs space-y-1.5 min-w-[176px]">
      <p className="font-display font-bold ink-1 pb-1 border-b neo-divider">{label} 2026</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 ink-2">
            <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" className="shrink-0">
              <circle cx="4" cy="4" r="4" fill={entry.color && !entry.color.startsWith('url(') ? entry.color : '#8B5CF6'} />
            </svg>
            {entry.name}
          </span>
          <span className="font-mono tabular-nums font-semibold ink-1">
            {currency ? formatCurrency(Math.abs(Number(entry.value ?? 0))) : entry.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function AnalyticsView() {
  const { state, pushToast } = useCRM();
  const [range, setRange] = useState<TimeRange>('12m');
  const [segment, setSegment] = useState<SegmentFilter>('All');
  const [loading, setLoading] = useState(false);

  const isDark = state.appearance.colorMode === 'dark';
  const gridStroke = isDark ? 'rgba(139, 92, 246, 0.14)' : 'rgba(100, 116, 139, 0.16)';
  const tickFill = isDark ? '#8B95B8' : '#64748B';
  const cursorFill = isDark ? 'rgba(139, 92, 246, 0.08)' : 'rgba(99, 102, 241, 0.06)';

  const changeFilter = (nextRange: TimeRange, nextSegment: SegmentFilter) => {
    setLoading(true);
    setRange(nextRange);
    setSegment(nextSegment);
    window.setTimeout(() => setLoading(false), 240);
  };

  const series = useMemo(() => {
    const mult = SEGMENT_MULTIPLIER[segment];
    const sliced =
      range === 'q4'
        ? MONTHLY_ANALYTICS.slice(9)
        : range === '6m'
        ? MONTHLY_ANALYTICS.slice(6)
        : MONTHLY_ANALYTICS;

    return sliced.map((m) => ({
      ...m,
      revenue: Math.round(m.revenue * mult),
      prevYear: Math.round(m.prevYear * mult),
      target: Math.round(m.target * mult),
      newCustomers: Math.max(1, Math.round(m.newCustomers * mult)),
      expansion: Math.max(1, Math.round(m.expansion * mult)),
      churned: Math.round(m.churned * mult),
      leads: Math.round(m.leads * mult),
      qualified: Math.round(m.qualified * mult),
      won: Math.max(1, Math.round(m.won * mult)),
    }));
  }, [range, segment]);

  const summary = useMemo(() => {
    const totalRev = series.reduce((s, m) => s + m.revenue, 0);
    const totalPrev = series.reduce((s, m) => s + m.prevYear, 0);
    const yoy = totalPrev > 0 ? ((totalRev - totalPrev) / totalPrev) * 100 : 0;
    const latestRunRate = (series[series.length - 1]?.revenue ?? 0) * 12;
    const totalLeads = series.reduce((s, m) => s + m.leads, 0);
    const totalQualified = series.reduce((s, m) => s + m.qualified, 0);
    const totalWon = series.reduce((s, m) => s + m.won, 0);
    const avgDeal = totalWon > 0 ? Math.round(totalRev / totalWon) : 0;
    const leadToClose = totalLeads > 0 ? (totalWon / totalLeads) * 100 : 0;
    const nrr =
      segment === 'Enterprise'
        ? 124.6
        : segment === 'Mid-market'
        ? 116.2
        : segment === 'Growth'
        ? 108.4
        : 119.4;

    return {
      totalRev,
      yoy,
      latestRunRate,
      avgDeal,
      leadToClose,
      nrr,
      funnel: [
        {
          stage: 'Captured leads',
          count: totalLeads,
          pct: 100,
          bar: 'bg-gradient-to-r from-indigo-500 to-violet-500 shadow-[0_0_12px_-2px_rgba(139,92,246,0.65)]',
        },
        {
          stage: 'Contacted',
          count: Math.round(totalLeads * 0.72),
          pct: 72,
          bar: 'bg-gradient-to-r from-blue-500 to-indigo-400 shadow-[0_0_12px_-2px_rgba(59,130,246,0.6)]',
        },
        {
          stage: 'Qualified',
          count: totalQualified,
          pct: totalLeads > 0 ? Math.round((totalQualified / totalLeads) * 100) : 0,
          bar: 'bg-gradient-to-r from-sky-500 to-cyan-400 shadow-[0_0_12px_-2px_rgba(56,189,248,0.65)]',
        },
        {
          stage: 'Proposal sent',
          count: Math.round(totalQualified * 0.56),
          pct: totalLeads > 0 ? Math.round(((totalQualified * 0.56) / totalLeads) * 100) : 0,
          bar: 'bg-gradient-to-r from-purple-500 to-fuchsia-400 shadow-[0_0_12px_-2px_rgba(168,85,247,0.65)]',
        },
        {
          stage: 'Closed won',
          count: totalWon,
          pct: totalLeads > 0 ? Math.round((totalWon / totalLeads) * 100) : 0,
          bar: 'bg-gradient-to-r from-emerald-500 to-teal-300 shadow-[0_0_12px_-2px_rgba(16,185,129,0.7)]',
        },
      ],
    };
  }, [series, segment]);

  const repPerformance = useMemo(() => {
    return [...state.team]
      .map((member) => ({
        ...member,
        shortName: member.name.split(' ')[0],
        attainment: member.quota > 0 ? Math.round((member.closedRevenue / member.quota) * 100) : 0,
      }))
      .sort((a, b) => b.closedRevenue - a.closedRevenue);
  }, [state.team]);

  const handleExport = () => {
    downloadCsv(
      `meridian-analytics-${range}-${segment.toLowerCase()}.csv`,
      series.map((m) => ({
        Month: `${m.month} 2026`,
        Segment: segment,
        Revenue_USD: m.revenue,
        Target_USD: m.target,
        Prior_Year_USD: m.prevYear,
        New_Customers: m.newCustomers,
        Expansions: m.expansion,
        Churned: m.churned,
        Leads: m.leads,
        Qualified: m.qualified,
        Closed_Won: m.won,
      }))
    );
    pushToast({ title: 'Report exported', description: 'Analytics CSV downloaded.', tone: 'success' });
  };

  return (
    <div className="space-y-6 lg:space-y-7">
      {/* Header & controls */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pt-2">
        <div className="flex items-center gap-3.5">
          <IconTile tone="cyan" size="lg">
            <BarChart3 className="w-6 h-6" />
          </IconTile>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight ink-1">Analytics</h1>
            <p className="text-sm ink-3 mt-0.5">
              Revenue trajectory, customer expansion, lead conversion, and rep attainment.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <SegmentedControl
            layoutId="analytics-range"
            value={range}
            onChange={(val) => changeFilter(val, segment)}
            options={[
              { value: 'q4', label: 'Q4' },
              { value: '6m', label: '6M' },
              { value: '12m', label: '12M' },
            ]}
          />
          <select
            aria-label="Filter by segment"
            value={segment}
            onChange={(e) => changeFilter(range, e.target.value as SegmentFilter)}
            className="h-10 px-4 rounded-full glass-input glass-select text-xs sm:text-sm font-medium cursor-pointer"
          >
            <option value="All">All segments</option>
            <option value="Enterprise">Enterprise</option>
            <option value="Mid-market">Mid-market</option>
            <option value="Growth">Growth</option>
          </select>
          <Button variant="outline-neon" onClick={handleExport}>
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* 4 Glowing Neon KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-11 h-11 rounded-xl" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-7 w-24" />
                </div>
              </div>
              <Skeleton className="h-4 w-full" />
            </div>
          ))
        ) : (
          <>
            <NeonKpiCard
              tone="violet"
              label="Annual Run Rate"
              value={summary.latestRunRate}
              prefix="$"
              delta={`+${summary.yoy.toFixed(1)}%`}
              deltaLabel="vs 2025"
              icon={<TrendingUp className="w-5 h-5" />}
              sparkData={series.map((m) => m.revenue)}
              delay={0}
            />
            <NeonKpiCard
              tone="emerald"
              label="Net Retention"
              value={summary.nrr}
              suffix="%"
              decimals={1}
              delta="+4.2%"
              deltaLabel="incl. expansion"
              icon={<Repeat className="w-5 h-5" />}
              sparkData={[108, 111, 112, 114, 115, 117, 118, summary.nrr]}
              delay={0.04}
            />
            <NeonKpiCard
              tone="amber"
              label="Average Deal Size"
              value={summary.avgDeal}
              prefix="$"
              delta="+14%"
              deltaLabel={`${segment === 'All' ? 'blended' : segment.toLowerCase()} ACV`}
              icon={<Briefcase className="w-5 h-5" />}
              sparkData={[18, 21, 20, 24, 23, 27, 29, 32]}
              delay={0.08}
            />
            <NeonKpiCard
              tone="cyan"
              label="Lead-to-Close"
              value={summary.leadToClose}
              suffix="%"
              decimals={1}
              delta="+3.1%"
              deltaLabel="captured to won"
              icon={<Target className="w-5 h-5" />}
              sparkData={[9, 10.5, 11.2, 12, 12.8, 13.6, 14.4, Math.max(10, summary.leadToClose)]}
              delay={0.12}
            />
          </>
        )}
      </div>

      {/* Row 1: Revenue vs Target + Lead Conversion Funnel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <GlassCard delay={0.14} className="xl:col-span-7 flex flex-col">
          <SectionHeading
            tone="violet"
            icon={<BarChart3 className="w-4 h-4" />}
            title="Revenue vs Target"
            subtitle="Actual closed revenue plotted against monthly operating plan"
            className="mb-5"
            action={
              <div className="flex items-center gap-4 text-xs ink-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-gradient-to-b from-violet-400 to-blue-600" />
                  Revenue
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-0.5 rounded-full bg-cyan-400" />
                  Target
                </span>
              </div>
            }
          />

          <div className="h-[280px] w-full min-w-0 flex-1">
            {loading ? (
              <Skeleton className="w-full h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={series} margin={{ top: 10, right: 10, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="anaNeonRevBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A855F7" stopOpacity={0.96} />
                      <stop offset="55%" stopColor="#6366F1" stopOpacity={0.82} />
                      <stop offset="100%" stopColor="#2563EB" stopOpacity={0.5} />
                    </linearGradient>
                    <filter id="anaTargetGlow" x="-15%" y="-40%" width="130%" height="180%">
                      <feGaussianBlur stdDeviation="3" result="b" />
                      <feMerge>
                        <feMergeNode in="b" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <CartesianGrid strokeDasharray="3 4" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: tickFill, fontSize: 12 }} dy={8} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickFill, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickFormatter={(v: number) => (v === 0 ? '$0' : `$${Math.round(v / 1000)}k`)}
                    width={54}
                  />
                  <Tooltip content={<AnalyticsTooltip />} cursor={{ fill: cursorFill }} />
                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="url(#anaNeonRevBar)"
                    radius={[8, 8, 2, 2]}
                    barSize={24}
                  />
                  <Line
                    type="monotone"
                    dataKey="target"
                    name="Target"
                    stroke="#22D3EE"
                    strokeWidth={2.4}
                    filter={isDark ? 'url(#anaTargetGlow)' : undefined}
                    dot={{ r: 3.5, fill: '#E0F2FE', stroke: '#22D3EE', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#FFFFFF', stroke: '#22D3EE', strokeWidth: 2.5 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>

        {/* Lead conversion funnel */}
        <GlassCard tone="flare" delay={0.18} className="xl:col-span-5 flex flex-col overflow-hidden">
          {isDark && <AnalyticsCornerWaves />}
          <SectionHeading
            tone="cyan"
            icon={<Filter className="w-4 h-4" />}
            title="Lead Conversion Funnel"
            subtitle="Progression from initial capture through closed-won"
            className="mb-5"
          />

          <div className="space-y-4 flex-1 flex flex-col justify-center">
            {loading
              ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-9 w-full rounded-lg" />)
              : summary.funnel.map((step, idx) => (
                  <div key={step.stage} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold ink-2">{step.stage}</span>
                      <div className="flex items-center gap-2.5 font-mono tabular-nums">
                        <span className="ink-1 font-semibold">{step.count.toLocaleString()}</span>
                        <span className="ink-3 w-10 text-right">{step.pct}%</span>
                      </div>
                    </div>
                    <div className="h-2.5 w-full rounded-full neo-tint overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: Math.max(0.05, step.pct / 100) }}
                        transition={{ duration: 0.7, delay: idx * 0.06, ease: EASE_EXPO }}
                        className={cn('h-full w-full origin-left rounded-full', step.bar)}
                      />
                    </div>
                  </div>
                ))}
          </div>
        </GlassCard>
      </div>

      {/* Row 2: Customer Growth + Monthly YoY Comparison */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
        <GlassCard delay={0.22}>
          <SectionHeading
            tone="emerald"
            icon={<Users className="w-4 h-4" />}
            title="Customer Growth"
            subtitle="New logos, expansions, and churn by month"
            className="mb-5"
            action={
              <div className="flex items-center gap-3 text-xs font-medium">
                <span className="text-sky-500 dark:text-sky-400">New</span>
                <span className="text-violet-600 dark:text-violet-400">Expansion</span>
                <span className="text-rose-500 dark:text-rose-400">Churned</span>
              </div>
            }
          />

          <div className="h-[250px] w-full min-w-0">
            {loading ? (
              <Skeleton className="w-full h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="anaNewLogo" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#2563EB" />
                    </linearGradient>
                    <linearGradient id="anaExpand" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C084FC" />
                      <stop offset="100%" stopColor="#7C3AED" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 4" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: tickFill, fontSize: 12 }} dy={6} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: tickFill, fontSize: 11, fontFamily: 'JetBrains Mono' }} />
                  <Tooltip content={<AnalyticsTooltip currency={false} />} cursor={{ fill: cursorFill }} />
                  <Bar dataKey="newCustomers" name="New logos" stackId="a" fill="url(#anaNewLogo)" radius={[0, 0, 2, 2]} barSize={20} />
                  <Bar dataKey="expansion" name="Expansion" stackId="a" fill="url(#anaExpand)" radius={[5, 5, 0, 0]} barSize={20} />
                  <Bar dataKey="churned" name="Churned" fill="#FB7185" radius={[4, 4, 2, 2]} barSize={8} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>

        <GlassCard delay={0.26}>
          <SectionHeading
            tone="amber"
            icon={<Activity className="w-4 h-4" />}
            title="Monthly Comparison"
            subtitle="2026 recognized revenue versus 2025 baseline"
            className="mb-5"
            action={
              <div className="flex items-center gap-3 text-xs font-medium">
                <span className="text-cyan-600 dark:text-cyan-300">2026</span>
                <span className="ink-4">2025</span>
              </div>
            }
          />

          <div className="h-[250px] w-full min-w-0">
            {loading ? (
              <Skeleton className="w-full h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ana2026Neon" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22D3EE" stopOpacity={isDark ? 0.36 : 0.22} />
                      <stop offset="70%" stopColor="#3B82F6" stopOpacity={isDark ? 0.08 : 0.05} />
                      <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <filter id="anaCyanGlow" x="-15%" y="-40%" width="130%" height="180%">
                      <feGaussianBlur stdDeviation="3" result="b" />
                      <feMerge>
                        <feMergeNode in="b" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <CartesianGrid strokeDasharray="3 4" stroke={gridStroke} vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: tickFill, fontSize: 12 }} dy={6} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: tickFill, fontSize: 11, fontFamily: 'JetBrains Mono' }}
                    tickFormatter={(v: number) => (v === 0 ? '$0' : `$${Math.round(v / 1000)}k`)}
                    width={54}
                  />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="prevYear"
                    name="2025"
                    stroke={isDark ? '#64748B' : '#94A3B8'}
                    strokeWidth={1.6}
                    strokeDasharray="4 4"
                    fill="none"
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="2026"
                    stroke="#22D3EE"
                    strokeWidth={2.5}
                    fill="url(#ana2026Neon)"
                    filter={isDark ? 'url(#anaCyanGlow)' : undefined}
                    activeDot={{ r: 6, fill: '#FFFFFF', stroke: '#22D3EE', strokeWidth: 2.5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Row 3: Sales performance by rep */}
      <GlassCard delay={0.3}>
        <SectionHeading
          tone="violet"
          icon={<Award className="w-4 h-4" />}
          title="Sales Performance by Representative"
          subtitle="Closed revenue against Q4 quota allocation across the commercial team"
          className="mb-5"
        />

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b neo-divider text-xs font-semibold ink-3">
                <th className="pb-3 pr-4">Representative</th>
                <th className="pb-3 px-4">Department</th>
                <th className="pb-3 px-4 text-right">Closed</th>
                <th className="pb-3 px-4 text-right">Quota</th>
                <th className="pb-3 px-4 w-48">Attainment</th>
                <th className="pb-3 pl-4 text-right">Win rate</th>
              </tr>
            </thead>
            <tbody className="neo-divide-y text-sm">
              {repPerformance.map((rep, idx) => (
                <tr key={rep.id} className="neo-row-hover transition-colors">
                  <td className="py-row pr-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={rep.avatar} name={rep.name} size="sm" glowRing={idx === 0} />
                      <div className="min-w-0">
                        <p className="font-semibold ink-1 truncate">{rep.name}</p>
                        <p className="text-xs ink-3 truncate">{rep.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-row px-4">
                    <StatusPill
                      label={rep.department}
                      tone={(DEPT_TONE[rep.department] as 'violet' | 'emerald' | 'sky' | 'amber' | 'blue' | 'slate') ?? 'slate'}
                    />
                  </td>
                  <td className="py-row px-4 text-right font-mono tabular-nums ink-1 font-semibold">
                    {formatCurrency(rep.closedRevenue)}
                  </td>
                  <td className="py-row px-4 text-right font-mono tabular-nums ink-3">
                    {formatCurrency(rep.quota)}
                  </td>
                  <td className="py-row px-4">
                    <div className="flex items-center gap-2.5">
                      <ProgressBar
                        percent={rep.attainment}
                        className="h-2 flex-1"
                        barClassName={
                          rep.attainment >= 100
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-300 shadow-[0_0_12px_rgba(52,211,153,0.65)]'
                            : 'accent-bar-fill'
                        }
                      />
                      <span
                        className={cn(
                          'font-mono tabular-nums text-xs w-10 text-right font-semibold',
                          rep.attainment >= 100
                            ? 'text-emerald-500 dark:text-emerald-400'
                            : 'ink-1'
                        )}
                      >
                        {rep.attainment}%
                      </span>
                    </div>
                  </td>
                  <td className="py-row pl-4 text-right font-mono tabular-nums text-xs font-semibold ink-2">
                    {rep.winRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
