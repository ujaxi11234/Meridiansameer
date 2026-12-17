import React, { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import type { CustomerStatus, LeadStatus, TaskPriority } from '../../types/crm';
import { cn, getInitials } from '../../utils/format';

export const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export type NeonTone = 'violet' | 'emerald' | 'amber' | 'cyan' | 'rose';
export type CardTone = 'default' | NeonTone | 'flare';

export function BrandMark({ className = 'w-9 h-9' }: { className?: string }) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={cn(className, 'shrink-0 drop-shadow-[0_6px_18px_rgba(124,58,237,0.72)]')}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-left`} x1="6" y1="6" x2="18" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="55%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#4338CA" />
        </linearGradient>
        <linearGradient id={`${id}-mid`} x1="10" y1="10" x2="32" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="50%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#22D3EE" />
        </linearGradient>
        <linearGradient id={`${id}-right`} x1="28" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="60%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      {/* Left vertical 3D ribbon */}
      <rect x="6" y="7" width="7.2" height="26" rx="3.4" fill={`url(#${id}-left)`} />
      {/* Right vertical 3D ribbon */}
      <rect x="26.8" y="7" width="7.2" height="26" rx="3.4" fill={`url(#${id}-right)`} />
      {/* Center V ribbon */}
      <path
        d="M9.6 10.6L20 22.8L30.4 10.6"
        stroke={`url(#${id}-mid)`}
        strokeWidth="6.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Specular highlight glint */}
      <circle cx="30.4" cy="10.4" r="2.2" fill="#E0F2FE" fillOpacity="0.9" />
    </svg>
  );
}

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  tone?: CardTone;
  spotlight?: boolean;
  hoverLift?: boolean;
  padded?: boolean;
  onClick?: () => void;
  delay?: number;
}

const CARD_TONE_CLASS: Record<CardTone, string> = {
  default: 'glass-panel',
  violet: 'glass-panel neon-card-violet',
  emerald: 'glass-panel neon-card-emerald',
  amber: 'glass-panel neon-card-amber',
  cyan: 'glass-panel neon-card-cyan',
  rose: 'glass-panel neon-card-rose',
  flare: 'glass-panel neon-card-flare',
};

export function GlassCard({
  children,
  className,
  tone = 'default',
  spotlight = true,
  hoverLift = false,
  padded = true,
  onClick,
  delay = 0,
}: GlassCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!spotlight || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, delay, ease: EASE_EXPO }}
      whileHover={hoverLift ? { y: -3, transition: { duration: 0.18, ease: EASE_EXPO } } : undefined}
      className={cn(
        CARD_TONE_CLASS[tone],
        'rounded-2xl relative',
        spotlight && 'spotlight-surface',
        (hoverLift || onClick) && 'glass-panel-interactive',
        onClick && 'cursor-pointer',
        padded && 'pad-card',
        className
      )}
    >
      {children}
    </motion.div>
  );
}

const ICON_TILE_CLASS: Record<NeonTone, string> = {
  violet: 'icon-tile-violet',
  emerald: 'icon-tile-emerald',
  amber: 'icon-tile-amber',
  cyan: 'icon-tile-cyan',
  rose: 'icon-tile-rose',
};

const SPARK_STROKE: Record<NeonTone, string> = {
  violet: '#A855F7',
  emerald: '#10B981',
  amber: '#F59E0B',
  cyan: '#22D3EE',
  rose: '#FB7185',
};

export function IconTile({
  tone = 'violet',
  size = 'md',
  children,
  className,
}: {
  tone?: NeonTone;
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
}) {
  const sizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-11 h-11 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
  };
  return (
    <span
      className={cn(
        sizes[size],
        ICON_TILE_CLASS[tone],
        'inline-flex items-center justify-center text-white shrink-0',
        className
      )}
    >
      {children}
    </span>
  );
}

export function NeonKpiCard({
  label,
  value,
  prefix,
  suffix,
  decimals = 0,
  delta,
  deltaLabel = 'vs last month',
  tone = 'violet',
  icon,
  sparkData,
  onClick,
  delay = 0,
  positive = true,
  className,
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  delta?: string;
  deltaLabel?: string;
  tone?: NeonTone;
  icon: React.ReactNode;
  sparkData?: number[];
  onClick?: () => void;
  delay?: number;
  positive?: boolean;
  className?: string;
}) {
  return (
    <GlassCard
      tone={tone}
      hoverLift
      padded={false}
      delay={delay}
      onClick={onClick}
      className={cn('p-4 sm:p-5 flex flex-col justify-between gap-3.5 min-w-0', className)}
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <IconTile tone={tone} size="md" className="mt-0.5">
          {icon}
        </IconTile>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-[13px] font-medium ink-2 truncate">{label}</span>
            {onClick && <ArrowUpRight className="w-3.5 h-3.5 ink-4 shrink-0" />}
          </div>
          <AnimatedCounter
            value={value}
            prefix={prefix}
            suffix={suffix}
            decimals={decimals}
            className="text-2xl sm:text-[26px] font-bold ink-1 leading-tight block mt-1 font-display"
          />
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs min-w-0 pl-0.5 sm:pl-14">
          {delta && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 font-mono tabular-nums font-semibold whitespace-nowrap',
                positive ? 'text-emerald-500 dark:text-emerald-400' : 'text-rose-500 dark:text-rose-400'
              )}
            >
              {positive && <ArrowUp className="w-3 h-3 stroke-[2.5]" />}
              {delta}
            </span>
          )}
          <span className="ink-3 truncate text-[11px]">{deltaLabel}</span>
        </div>
        {sparkData && sparkData.length >= 2 && (
          <MiniSparkline data={sparkData} stroke={SPARK_STROKE[tone]} className="w-[74px] h-8 shrink-0" />
        )}
      </div>
    </GlassCard>
  );
}

export function SectionHeading({
  icon,
  title,
  subtitle,
  tone = 'violet',
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  tone?: NeonTone;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3', className)}>
      <div className="flex items-center gap-3 min-w-0">
        {icon && (
          <IconTile tone={tone} size="sm">
            {icon}
          </IconTile>
        )}
        <div className="min-w-0">
          <h2 className="text-base sm:text-[17px] font-bold ink-1 leading-snug truncate">{title}</h2>
          {subtitle && <p className="text-xs ink-3 mt-0.5 truncate">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline-neon' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  pill?: boolean;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  pill = true,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'btn-accent text-white font-semibold border border-white/20',
    secondary: 'glass-input ink-1 font-medium',
    'outline-neon': 'btn-neon-outline font-medium',
    ghost: 'ink-2 hover:ink-1 neo-row-hover font-medium border border-transparent',
    danger:
      'bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-200 border border-rose-400/40 font-medium',
  };

  const sizes = {
    sm: 'h-9 px-3.5 text-xs gap-1.5',
    md: 'h-10 px-4.5 text-sm gap-2',
    lg: 'h-11 px-6 text-sm gap-2',
  };

  return (
    <motion.button
      type={type}
      whileTap={props.disabled ? undefined : { scale: 0.97 }}
      whileHover={props.disabled ? undefined : { y: -1 }}
      transition={{ duration: 0.14 }}
      className={cn(
        'inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-45 disabled:pointer-events-none',
        pill ? 'rounded-full' : 'rounded-xl',
        variants[variant],
        sizes[size],
        className
      )}
      {...(props as React.ComponentProps<typeof motion.button>)}
    >
      {children}
    </motion.button>
  );
}

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  glowRing?: boolean;
  className?: string;
}

export function Avatar({ src, name, size = 'md', glowRing = false, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  const sizes = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-16 h-16 text-base',
  };

  const ring = glowRing
    ? 'ring-2 ring-violet-400/70 shadow-[0_0_18px_-4px_rgba(139,92,246,0.85)]'
    : 'ring-1 ring-white/20';

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn(sizes[size], 'rounded-full object-cover object-top shrink-0 bg-slate-900', ring, className)}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={cn(
        sizes[size],
        'rounded-full shrink-0 inline-flex items-center justify-center font-display font-bold text-white bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600',
        ring,
        className
      )}
    >
      {getInitials(name)}
    </span>
  );
}

const COMPANY_TONES = [
  'from-indigo-500/80 to-blue-600/80 border-indigo-300/35 shadow-[0_6px_16px_-6px_rgba(99,102,241,0.8)]',
  'from-violet-600/85 to-purple-700/85 border-violet-300/35 shadow-[0_6px_16px_-6px_rgba(139,92,246,0.8)]',
  'from-blue-500/80 to-cyan-600/80 border-sky-300/35 shadow-[0_6px_16px_-6px_rgba(59,130,246,0.8)]',
  'from-purple-500/80 to-indigo-600/80 border-purple-300/35 shadow-[0_6px_16px_-6px_rgba(168,85,247,0.8)]',
];

export function CompanyMark({
  company,
  size = 'md',
}: {
  company: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  let hash = 0;
  for (let i = 0; i < company.length; i += 1) {
    hash = (hash * 31 + company.charCodeAt(i)) % 100;
  }
  const tone = COMPANY_TONES[Math.abs(hash) % COMPANY_TONES.length];

  const sizes = {
    sm: 'w-8 h-8 text-xs rounded-lg',
    md: 'w-10 h-10 text-sm rounded-xl',
    lg: 'w-12 h-12 text-base rounded-xl',
  };

  return (
    <span
      aria-hidden="true"
      className={cn(
        sizes[size],
        tone,
        'shrink-0 inline-flex items-center justify-center font-display font-bold text-white bg-gradient-to-br border'
      )}
    >
      {getInitials(company)}
    </span>
  );
}

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  compact?: boolean;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  compact = false,
  duration = 680,
  className,
}: AnimatedCounterProps) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(0);

  useEffect(() => {
    const start = prevRef.current;
    const diff = value - start;
    if (Math.abs(diff) < 0.001) {
      setDisplay(value);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.getAttribute('data-reduced-motion') === 'true');
    if (prefersReduced) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + diff * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
        prevRef.current = value;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration]);

  let formatted: string;
  if (compact && Math.abs(display) >= 1_000_000) {
    formatted = `${(display / 1_000_000).toFixed(2)}M`;
  } else if (compact && Math.abs(display) >= 10_000) {
    formatted = `${(display / 1_000).toFixed(1)}k`;
  } else {
    formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(display);
  }

  return (
    <span className={cn('tabular-nums tracking-tight', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center p-1 rounded-full glass-recessed overflow-x-auto max-w-full',
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative px-3.5 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1',
              active ? 'text-white' : 'ink-3 hover:ink-1'
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 rounded-full btn-accent"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <span>{opt.label}</span>
              {typeof opt.count === 'number' && (
                <span className={cn('font-mono tabular-nums text-[11px]', active ? 'text-white/85' : 'ink-4')}>
                  {opt.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('glass-shimmer rounded-xl', className)} aria-hidden="true" />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <IconTile tone="violet" size="lg" className="mb-4">
        {icon}
      </IconTile>
      <h3 className="text-base font-bold ink-1 mb-1">{title}</h3>
      <p className="text-sm ink-3 max-w-sm mb-5">{description}</p>
      {action}
    </div>
  );
}

export function StatusPill({
  label,
  tone,
}: {
  label: string;
  tone: 'emerald' | 'sky' | 'violet' | 'blue' | 'amber' | 'rose' | 'slate';
}) {
  const map = {
    emerald: 'status-pill-emerald',
    sky: 'status-pill-sky',
    violet: 'status-pill-violet',
    blue: 'status-pill-blue',
    amber: 'status-pill-amber',
    rose: 'status-pill-rose',
    slate: 'status-pill-slate',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 leading-tight',
        map[tone]
      )}
    >
      {label}
    </span>
  );
}

export function CustomerStatusText({ status }: { status: CustomerStatus }) {
  const map: Record<CustomerStatus, { label: string; tone: 'emerald' | 'sky' | 'amber' | 'rose' }> = {
    active: { label: 'Active', tone: 'emerald' },
    prospect: { label: 'Prospect', tone: 'sky' },
    at_risk: { label: 'At risk', tone: 'amber' },
    churned: { label: 'Churned', tone: 'rose' },
  };
  return <StatusPill label={map[status].label} tone={map[status].tone} />;
}

export function LeadStatusText({ status }: { status: LeadStatus }) {
  const map: Record<LeadStatus, { label: string; tone: 'sky' | 'slate' | 'blue' | 'violet' | 'rose' }> = {
    new: { label: 'New', tone: 'sky' },
    contacted: { label: 'Contacted', tone: 'slate' },
    qualified: { label: 'Qualified', tone: 'blue' },
    proposal: { label: 'Proposal', tone: 'violet' },
    lost: { label: 'Lost', tone: 'rose' },
  };
  return <StatusPill label={map[status].label} tone={map[status].tone} />;
}

export function PriorityText({ priority }: { priority: TaskPriority }) {
  const map: Record<TaskPriority, { label: string; tone: 'rose' | 'amber' | 'slate' }> = {
    high: { label: 'High', tone: 'rose' },
    medium: { label: 'Medium', tone: 'amber' },
    low: { label: 'Low', tone: 'slate' },
  };
  return <StatusPill label={map[priority].label} tone={map[priority].tone} />;
}

export function ProgressBar({
  percent,
  className,
  barClassName = 'accent-bar-fill',
}: {
  percent: number;
  className?: string;
  barClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className={cn('h-1.5 w-full rounded-full neo-tint overflow-hidden', className)}>
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: clamped / 100 }}
        transition={{ duration: 0.65, ease: EASE_EXPO }}
        className={cn('h-full w-full origin-left rounded-full', barClassName)}
      />
    </div>
  );
}

export function ScoreBar({ score }: { score: number }) {
  const tone =
    score >= 80
      ? 'text-emerald-500 dark:text-emerald-300'
      : score >= 60
      ? 'text-violet-600 dark:text-violet-300'
      : score >= 40
      ? 'text-amber-600 dark:text-amber-300'
      : 'ink-3';

  const barTone =
    score >= 80
      ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.6)]'
      : score >= 60
      ? 'accent-bar-fill shadow-[0_0_12px_rgba(139,92,246,0.6)]'
      : score >= 40
      ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
      : 'bg-slate-500/70';

  return (
    <div className="inline-flex items-center gap-2.5 min-w-[96px]">
      <ProgressBar percent={score} className="w-16 h-1.5" barClassName={barTone} />
      <span className={cn('font-mono tabular-nums text-xs font-semibold', tone)}>{score}</span>
    </div>
  );
}

function buildSmoothPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i === 0 ? i : i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export function MiniSparkline({
  data,
  stroke = '#A855F7',
  className = 'w-20 h-8',
}: {
  data: number[];
  stroke?: string;
  className?: string;
}) {
  const id = useId();
  if (data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 84;
  const height = 32;
  const padX = 4;
  const padY = 5;

  const pts = data.map((val, idx) => ({
    x: padX + (idx / (data.length - 1)) * (width - padX * 2),
    y: height - padY - ((val - min) / range) * (height - padY * 2),
  }));

  const linePath = buildSmoothPath(pts);
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)},${height} L ${pts[0].x.toFixed(1)},${height} Z`;
  const last = pts[pts.length - 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={cn(className, 'overflow-visible shrink-0')} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.34" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-glow`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d={areaPath} fill={`url(#${id}-g)`} />
      <motion.path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${id}-glow)`}
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.85, ease: EASE_EXPO }}
      />
      <circle cx={last.x} cy={last.y} r="4" fill={stroke} fillOpacity="0.32" />
      <circle cx={last.x} cy={last.y} r="2.2" fill="#FFFFFF" stroke={stroke} strokeWidth="1.2" />
    </svg>
  );
}

export function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-xs font-medium ink-2 mb-1.5">
      {children}
    </label>
  );
}
