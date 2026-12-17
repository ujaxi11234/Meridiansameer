import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import type { CustomerSegment, Deal, DealStage } from '../../types/crm';
import { DEAL_STAGES, TODAY_ISO } from '../../utils/format';
import { Button, FieldLabel } from '../ui/GlassPrimitives';
import { ConfirmDialog, Modal } from '../ui/Overlays';

interface DealModalProps {
  open: boolean;
  onClose: () => void;
  deal?: Deal | null;
  defaultStage?: DealStage;
}

export function DealModal({ open, onClose, deal, defaultStage = 'discovery' }: DealModalProps) {
  const { state, addDeal, updateDeal, deleteDeal } = useCRM();

  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [value, setValue] = useState('45000');
  const [stage, setStage] = useState<DealStage>(defaultStage);
  const [probability, setProbability] = useState('20');
  const [closeDate, setCloseDate] = useState(TODAY_ISO);
  const [ownerId, setOwnerId] = useState(state.profile.memberId);
  const [segment, setSegment] = useState<CustomerSegment>('Mid-market');
  const [notes, setNotes] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (deal) {
      setTitle(deal.title);
      setCompany(deal.company);
      setValue(String(deal.value));
      setStage(deal.stage);
      setProbability(String(deal.probability));
      setCloseDate(deal.closeDate);
      setOwnerId(deal.ownerId);
      setSegment(deal.segment);
      setNotes(deal.notes);
    } else {
      const stageMeta = DEAL_STAGES.find((s) => s.id === defaultStage);
      setTitle('');
      setCompany('');
      setValue('55000');
      setStage(defaultStage);
      setProbability(String(stageMeta?.defaultProbability ?? 20));
      setCloseDate('2027-01-30');
      setOwnerId(state.profile.memberId);
      setSegment('Mid-market');
      setNotes('');
    }
  }, [open, deal, defaultStage, state.profile.memberId]);

  const handleStageChange = (nextStage: DealStage) => {
    setStage(nextStage);
    const meta = DEAL_STAGES.find((s) => s.id === nextStage);
    if (meta) setProbability(String(meta.defaultProbability));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !company.trim()) return;
    const numericValue = Math.max(0, Number(value) || 0);
    const numericProb = Math.max(0, Math.min(100, Number(probability) || 0));

    const payload = {
      title: title.trim(),
      company: company.trim(),
      value: numericValue,
      stage,
      probability: stage === 'closed_won' ? 100 : numericProb,
      closeDate,
      ownerId,
      segment,
      notes: notes.trim(),
    };

    if (deal) {
      updateDeal(deal.id, payload);
    } else {
      addDeal(payload);
    }
    onClose();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={deal ? 'Edit deal' : 'Create new deal'}
        description={deal ? `Update opportunity details for ${deal.company}.` : 'Add a new opportunity directly to your sales pipeline.'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <FieldLabel htmlFor="deal-title">Deal title</FieldLabel>
            <input
              id="deal-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Annual Platform Expansion"
              className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="deal-company">Company</FieldLabel>
              <input
                id="deal-company"
                type="text"
                required
                list="meridian-company-list"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Account name"
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
              <datalist id="meridian-company-list">
                {state.customers.map((c) => (
                  <option key={c.id} value={c.company} />
                ))}
              </datalist>
            </div>
            <div>
              <FieldLabel htmlFor="deal-value">Deal value (USD)</FieldLabel>
              <input
                id="deal-value"
                type="number"
                min={0}
                step={500}
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="deal-stage">Pipeline stage</FieldLabel>
              <select
                id="deal-stage"
                value={stage}
                onChange={(e) => handleStageChange(e.target.value as DealStage)}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                {DEAL_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="deal-prob">Win probability (%)</FieldLabel>
              <input
                id="deal-prob"
                type="number"
                min={0}
                max={100}
                value={probability}
                onChange={(e) => setProbability(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="deal-close">Target close</FieldLabel>
              <input
                id="deal-close"
                type="date"
                value={closeDate}
                onChange={(e) => setCloseDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl glass-input text-sm font-mono"
              />
            </div>
            <div>
              <FieldLabel htmlFor="deal-segment">Segment</FieldLabel>
              <select
                id="deal-segment"
                value={segment}
                onChange={(e) => setSegment(e.target.value as CustomerSegment)}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                <option value="Enterprise">Enterprise</option>
                <option value="Mid-market">Mid-market</option>
                <option value="Growth">Growth</option>
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="deal-owner">Owner</FieldLabel>
              <select
                id="deal-owner"
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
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
            <FieldLabel htmlFor="deal-notes">Notes</FieldLabel>
            <textarea
              id="deal-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key stakeholders, next steps, or contract context..."
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm resize-none"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t neo-divider">
            {deal ? (
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)} className="text-rose-500 dark:text-rose-300 hover:bg-rose-500/10">
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2.5">
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">{deal ? 'Save changes' : 'Create deal'}</Button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (deal) {
            deleteDeal(deal.id);
            onClose();
          }
        }}
        title="Delete deal"
        message={deal ? `Remove "${deal.title}" (${deal.company}) from the pipeline? This cannot be undone.` : ''}
      />
    </>
  );
}
