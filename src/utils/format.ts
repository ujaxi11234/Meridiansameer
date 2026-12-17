import type { DealStage } from '../types/crm';

export const TODAY_ISO = '2026-12-17';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    if (Math.abs(value) >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
    }
    if (Math.abs(value) >= 1_000) {
      return `$${(value / 1_000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
    }
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatShortDate(iso: string): string {
  if (!iso) return '—';
  const parts = iso.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatFullDate(iso: string): string {
  if (!iso) return '—';
  const parts = iso.slice(0, 10).split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDueDateMeta(
  iso: string,
  completed = false
): { label: string; isOverdue: boolean; isToday: boolean } {
  if (!iso) return { label: 'No date', isOverdue: false, isToday: false };
  const dateKey = iso.slice(0, 10);
  if (dateKey === TODAY_ISO) {
    return { label: 'Today', isOverdue: false, isToday: true };
  }
  const [ty, tm, td] = TODAY_ISO.split('-').map(Number);
  const [y, m, d] = dateKey.split('-').map(Number);
  const todayMs = new Date(ty, tm - 1, td).getTime();
  const targetMs = new Date(y, m - 1, d).getTime();
  const diffDays = Math.round((targetMs - todayMs) / 86_400_000);

  if (diffDays === 1) return { label: 'Tomorrow', isOverdue: false, isToday: false };
  if (diffDays === -1) {
    return { label: completed ? 'Yesterday' : '1 day overdue', isOverdue: !completed, isToday: false };
  }
  if (diffDays < 0) {
    return {
      label: completed ? formatShortDate(dateKey) : `${Math.abs(diffDays)}d overdue`,
      isOverdue: !completed,
      isToday: false,
    };
  }
  return { label: formatShortDate(dateKey), isOverdue: false, isToday: false };
}

export function formatRelativeTime(iso: string): string {
  const now = new Date('2026-12-17T10:35:00-08:00').getTime();
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return iso;
  const diffMin = Math.max(0, Math.round((now - ts) / 60_000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.round(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.round(diffHrs / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatShortDate(iso);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const MONOGRAM_TONES = [
  'from-blue-500/25 to-indigo-500/25 text-blue-200 border-blue-400/25',
  'from-violet-500/25 to-purple-500/25 text-violet-200 border-violet-400/25',
  'from-cyan-500/25 to-sky-500/25 text-cyan-200 border-cyan-400/25',
  'from-indigo-500/25 to-cyan-500/20 text-indigo-200 border-indigo-400/25',
  'from-slate-500/25 to-blue-500/20 text-slate-200 border-slate-400/25',
  'from-sky-500/25 to-violet-500/20 text-sky-200 border-sky-400/25',
];

export function getMonogramTone(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 1000;
  }
  return MONOGRAM_TONES[Math.abs(hash) % MONOGRAM_TONES.length];
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export const DEAL_STAGES: Array<{
  id: DealStage;
  label: string;
  defaultProbability: number;
  barClass: string;
}> = [
  { id: 'discovery', label: 'Discovery', defaultProbability: 20, barClass: 'bg-slate-400/80' },
  { id: 'qualification', label: 'Qualification', defaultProbability: 40, barClass: 'bg-cyan-400/85' },
  { id: 'proposal', label: 'Proposal', defaultProbability: 65, barClass: 'bg-blue-400/90' },
  { id: 'negotiation', label: 'Negotiation', defaultProbability: 82, barClass: 'bg-violet-400/90' },
  { id: 'closed_won', label: 'Closed won', defaultProbability: 100, barClass: 'bg-emerald-400/90' },
];

export function getStageLabel(stage: DealStage): string {
  return DEAL_STAGES.find((s) => s.id === stage)?.label ?? stage;
}

export function downloadCsv(filename: string, rows: Array<Record<string, string | number>>): void {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
