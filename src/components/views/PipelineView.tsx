import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DollarSign,
  GripVertical,
  Layers,
  Percent,
  Plus,
  Search,
  SlidersVertical,
  Trophy,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import type { Deal, DealStage } from '../../types/crm';
import { cn, DEAL_STAGES, formatCurrency, formatShortDate } from '../../utils/format';
import { DealModal } from '../modals/DealModal';
import {
  Avatar,
  Button,
  EASE_EXPO,
  GlassCard,
  IconTile,
  NeonKpiCard,
  ProgressBar,
  StatusPill,
} from '../ui/GlassPrimitives';

interface PipelineViewProps {
  focusId?: string;
  onClearFocus?: () => void;
}

const STAGE_STYLE: Record<
  DealStage,
  {
    colClass: string;
    barClass: string;
    pillTone: 'slate' | 'sky' | 'blue' | 'violet' | 'emerald';
  }
> = {
  discovery: {
    colClass: 'glass-panel',
    barClass: 'bg-gradient-to-r from-indigo-400 to-slate-300',
    pillTone: 'slate',
  },
  qualification: {
    colClass: 'glass-panel neon-card-cyan',
    barClass: 'bg-gradient-to-r from-cyan-400 to-sky-400',
    pillTone: 'sky',
  },
  proposal: {
    colClass: 'glass-panel',
    barClass: 'bg-gradient-to-r from-blue-500 to-indigo-400',
    pillTone: 'blue',
  },
  negotiation: {
    colClass: 'glass-panel neon-card-violet',
    barClass: 'bg-gradient-to-r from-violet-500 to-purple-400',
    pillTone: 'violet',
  },
  closed_won: {
    colClass: 'glass-panel neon-card-emerald',
    barClass: 'bg-gradient-to-r from-emerald-400 to-teal-400',
    pillTone: 'emerald',
  },
};

export function PipelineView({ focusId, onClearFocus }: PipelineViewProps) {
  const { state, getMember, moveDealStage } = useCRM();

  const [query, setQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('All');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<DealStage | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [defaultStage, setDefaultStage] = useState<DealStage>('discovery');

  useEffect(() => {
    if (focusId) {
      const target = state.deals.find((d) => d.id === focusId);
      if (target) {
        setEditingDeal(target);
        setModalOpen(true);
        onClearFocus?.();
      }
    }
  }, [focusId, onClearFocus, state.deals]);

  const filteredDeals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.deals.filter((d) => {
      if (ownerFilter !== 'All' && d.ownerId !== ownerFilter) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.company.toLowerCase().includes(q) ||
        d.segment.toLowerCase().includes(q)
      );
    });
  }, [ownerFilter, query, state.deals]);

  const summary = useMemo(() => {
    const open = filteredDeals.filter((d) => d.stage !== 'closed_won');
    const won = filteredDeals.filter((d) => d.stage === 'closed_won');
    const openValue = open.reduce((s, d) => s + d.value, 0);
    const weighted = open.reduce((s, d) => s + d.value * (d.probability / 100), 0);
    const wonValue = won.reduce((s, d) => s + d.value, 0);
    const totalAll = openValue + wonValue;
    const winShare =
      filteredDeals.length > 0 ? Math.round((won.length / filteredDeals.length) * 100) : 0;
    return {
      openValue,
      weighted,
      wonValue,
      totalAll,
      openCount: open.length,
      wonCount: won.length,
      winShare,
    };
  }, [filteredDeals]);

  const openNewDeal = (stage: DealStage = 'discovery') => {
    setEditingDeal(null);
    setDefaultStage(stage);
    setModalOpen(true);
  };

  const openEditDeal = (deal: Deal) => {
    setEditingDeal(deal);
    setModalOpen(true);
  };

  const handleDragStart = (e: React.DragEvent, dealId: string) => {
    setDraggingId(dealId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', dealId);
  };

  const handleDragOver = (e: React.DragEvent, stageId: DealStage) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stageId) setDragOverStage(stageId);
  };

  const handleDrop = (e: React.DragEvent, stageId: DealStage) => {
    e.preventDefault();
    const dealId = e.dataTransfer.getData('text/plain') || draggingId;
    setDraggingId(null);
    setDragOverStage(null);
    if (!dealId) return;
    const stageMeta = DEAL_STAGES.find((s) => s.id === stageId);
    moveDealStage(dealId, stageId, stageMeta?.defaultProbability);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
        <div className="flex items-center gap-3.5">
          <IconTile tone="violet" size="lg">
            <SlidersVertical className="w-6 h-6" />
          </IconTile>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight ink-1">
              Sales Pipeline
            </h1>
            <p className="text-sm ink-3 mt-0.5">
              Drag deals across stages to update forecast probabilities and close revenue.
            </p>
          </div>
        </div>
        <Button onClick={() => openNewDeal('discovery')}>
          <Plus className="w-4 h-4" />
          New Deal
        </Button>
      </div>

      {/* 4 Glowing KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <NeonKpiCard
          tone="violet"
          label="Open Pipeline"
          value={summary.openValue}
          prefix="$"
          delta={`${summary.openCount} active`}
          deltaLabel="open opportunities"
          icon={<Layers className="w-5 h-5" />}
          sparkData={[15, 19, 17, 23, 25, 29, 28, 34]}
          delay={0}
        />
        <NeonKpiCard
          tone="cyan"
          label="Weighted Forecast"
          value={Math.round(summary.weighted)}
          prefix="$"
          delta="+19%"
          deltaLabel="probability adjusted"
          icon={<DollarSign className="w-5 h-5" />}
          sparkData={[11, 14, 15, 19, 20, 24, 27, 31]}
          delay={0.04}
        />
        <NeonKpiCard
          tone="emerald"
          label="Closed Won"
          value={summary.wonValue}
          prefix="$"
          delta={`${summary.wonCount} signed`}
          deltaLabel="this quarter"
          icon={<Trophy className="w-5 h-5" />}
          sparkData={[8, 12, 11, 17, 19, 22, 26, 33]}
          delay={0.08}
        />
        <NeonKpiCard
          tone="amber"
          label="Won Share"
          value={summary.winShare}
          suffix="%"
          delta="+4.2%"
          deltaLabel="board conversion"
          icon={<Percent className="w-5 h-5" />}
          sparkData={[16, 17, 18, 17, 20, 21, 22, 23]}
          delay={0.12}
        />
      </div>

      {/* Filters */}
      <GlassCard padded={false} className="p-3.5 sm:p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 ink-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter deals or companies..."
              aria-label="Filter pipeline deals"
              className="w-full h-10 pl-10 pr-3.5 rounded-full glass-input text-sm"
            />
          </div>
          <select
            aria-label="Filter by deal owner"
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="h-9 px-3.5 rounded-full glass-input glass-select text-xs font-medium cursor-pointer w-full sm:w-auto"
          >
            <option value="All">All owners</option>
            {state.team.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </GlassCard>

      {/* Kanban board */}
      <div className="overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="grid grid-cols-5 gap-4 min-w-[1180px] items-start">
          {DEAL_STAGES.map((stage) => {
            const stageDeals = filteredDeals.filter((d) => d.stage === stage.id);
            const stageValue = stageDeals.reduce((s, d) => s + d.value, 0);
            const sharePct =
              summary.totalAll > 0 ? Math.round((stageValue / summary.totalAll) * 100) : 0;
            const isDropTarget = dragOverStage === stage.id;
            const style = STAGE_STYLE[stage.id];

            return (
              <div
                key={stage.id}
                onDragOver={(e) => handleDragOver(e, stage.id)}
                onDragLeave={(e) => {
                  if (
                    dragOverStage === stage.id &&
                    !e.currentTarget.contains(e.relatedTarget as Node | null)
                  ) {
                    setDragOverStage(null);
                  }
                }}
                onDrop={(e) => handleDrop(e, stage.id)}
                className={cn(
                  'rounded-2xl p-3 flex flex-col gap-3 min-h-[540px] transition-all duration-200',
                  style.colClass,
                  isDropTarget && 'ring-2 ring-violet-400/90 scale-[1.008]'
                )}
              >
                {/* Stage column header */}
                <div className="px-1 pt-0.5 pb-2.5 border-b neo-divider space-y-2.5">
                  <div className={cn('h-1.5 w-14 rounded-full', style.barClass)} />
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold ink-1 truncate">{stage.label}</h2>
                    <StatusPill label={String(stageDeals.length)} tone={style.pillTone} />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-display tabular-nums ink-1 font-bold text-sm">
                      {formatCurrency(stageValue, true)}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] ink-3">{sharePct}%</span>
                  </div>
                </div>

                {/* Deal cards */}
                <div className="flex-1 flex flex-col gap-2.5">
                  <AnimatePresence initial={false}>
                    {stageDeals.map((deal) => {
                      const owner = getMember(deal.ownerId);
                      const isDragging = draggingId === deal.id;
                      return (
                        <motion.div
                          key={deal.id}
                          layout
                          layoutId={deal.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: isDragging ? 0.45 : 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.24, ease: EASE_EXPO }}
                        >
                          <div
                            draggable
                            onDragStart={(e) => handleDragStart(e, deal.id)}
                            onDragEnd={() => {
                              setDraggingId(null);
                              setDragOverStage(null);
                            }}
                            onClick={() => openEditDeal(deal)}
                            className={cn(
                              'neon-subcard rounded-xl p-3.5 cursor-grab active:cursor-grabbing space-y-3 group',
                              stage.id === 'closed_won' && 'neon-subcard-emerald',
                              stage.id === 'negotiation' && 'neon-subcard-violet',
                              stage.id === 'qualification' && 'neon-subcard-cyan'
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[11px] ink-3 font-medium truncate">
                                  {deal.company}
                                </p>
                                <h3 className="text-sm font-bold ink-1 leading-snug mt-0.5 line-clamp-2">
                                  {deal.title}
                                </h3>
                              </div>
                              <GripVertical className="w-3.5 h-3.5 ink-4 group-hover:ink-2 shrink-0 mt-0.5 transition-colors" />
                            </div>

                            <div className="space-y-1.5">
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="font-display tabular-nums text-base font-extrabold ink-1">
                                  {formatCurrency(deal.value)}
                                </span>
                                <span className="font-mono tabular-nums text-[11px] ink-3 font-semibold">
                                  {deal.probability}%
                                </span>
                              </div>
                              <ProgressBar
                                percent={deal.probability}
                                className="h-1"
                                barClassName={style.barClass}
                              />
                            </div>

                            <div className="pt-2.5 border-t neo-divider flex items-center justify-between gap-2 text-xs">
                              <div className="flex items-center gap-1.5 min-w-0">
                                {owner && <Avatar src={owner.avatar} name={owner.name} size="xs" />}
                                <span className="font-mono tabular-nums text-[11px] ink-3 truncate">
                                  {formatShortDate(deal.closeDate)}
                                </span>
                              </div>

                              <select
                                aria-label={`Move ${deal.title} to stage`}
                                value={deal.stage}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  const nextStage = e.target.value as DealStage;
                                  const meta = DEAL_STAGES.find((s) => s.id === nextStage);
                                  moveDealStage(deal.id, nextStage, meta?.defaultProbability);
                                }}
                                className="bg-transparent text-[11px] accent-text font-medium focus:outline-none cursor-pointer glass-select max-w-[92px] truncate text-right"
                              >
                                {DEAL_STAGES.map((opt) => (
                                  <option key={opt.id} value={opt.id}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {stageDeals.length === 0 && (
                    <div
                      className={cn(
                        'flex-1 min-h-[110px] rounded-xl border border-dashed flex items-center justify-center text-xs transition-colors',
                        isDropTarget
                          ? 'border-violet-400 accent-text bg-violet-500/10'
                          : 'neo-divider ink-4'
                      )}
                    >
                      Drop deal here
                    </div>
                  )}
                </div>

                {/* Column quick add */}
                <button
                  type="button"
                  onClick={() => openNewDeal(stage.id)}
                  className="w-full h-9 rounded-full flex items-center justify-center gap-1.5 text-xs font-semibold ink-3 hover:ink-1 neo-row-hover transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add deal
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <DealModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        deal={editingDeal}
        defaultStage={defaultStage}
      />
    </div>
  );
}
