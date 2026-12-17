import { useState } from 'react';
import { ArrowRight, Check, Shield, Zap } from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import { Button, IconTile, SegmentedControl, StatusPill } from '../ui/GlassPrimitives';
import { Modal } from '../ui/Overlays';

export function UpgradeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { pushToast } = useCRM();
  const [billing, setBilling] = useState<'annual' | 'monthly'>('annual');

  const proPrice = billing === 'annual' ? 39 : 49;
  const entPrice = billing === 'annual' ? 89 : 109;

  const handleSelect = (plan: string) => {
    pushToast({
      title: `${plan} demo preview`,
      description: `Selected ${plan} (${billing}). No billing occurs in this portfolio demo.`,
      tone: 'success',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Upgrade Meridian"
      description="Unlock higher team capacity, automated forecasting, and dedicated workspace controls."
      maxWidth="lg"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-center">
          <SegmentedControl
            layoutId="upgrade-billing"
            value={billing}
            onChange={setBilling}
            options={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'annual', label: 'Annual · Save 20%' },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-panel neon-card-violet rounded-2xl p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <IconTile tone="violet" size="sm">
                  <Zap className="w-4 h-4" />
                </IconTile>
                <StatusPill label="Popular" tone="violet" />
              </div>
              <div>
                <h3 className="text-lg font-bold ink-1">Pro — Scaling teams</h3>
                <p className="text-xs ink-3 mt-0.5">Up to 50 seats with multi-pipeline forecasting.</p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-display text-3xl font-extrabold ink-1 tabular-nums">
                  ${proPrice}
                </span>
                <span className="text-xs ink-3">/ seat / month</span>
              </div>
              <ul className="space-y-2.5 text-xs ink-2">
                {[
                  'Up to 10 custom sales pipelines',
                  'Automated lead scoring rules',
                  'Scheduled CSV & executive PDF exports',
                  'Unlimited follow-up history & notes',
                ].map((feat) => (
                  <li key={feat} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Button onClick={() => handleSelect('Meridian Pro')} className="w-full">
              Start Pro trial
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="glass-panel neon-card-cyan rounded-2xl p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <IconTile tone="cyan" size="sm">
                  <Shield className="w-4 h-4" />
                </IconTile>
                <StatusPill label="Custom SLA" tone="sky" />
              </div>
              <div>
                <h3 className="text-lg font-bold ink-1">Enterprise — Global orgs</h3>
                <p className="text-xs ink-3 mt-0.5">Unlimited seats, SSO, and regional residency.</p>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-display text-3xl font-extrabold ink-1 tabular-nums">
                  ${entPrice}
                </span>
                <span className="text-xs ink-3">/ seat / month</span>
              </div>
              <ul className="space-y-2.5 text-xs ink-2">
                {[
                  'Unlimited pipelines & territory rollups',
                  'SAML SSO, SCIM & granular audit logs',
                  'EU / US dedicated data residency',
                  'Dedicated solutions architect & 99.99% SLA',
                ].map((feat) => (
                  <li key={feat} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Button variant="outline-neon" onClick={() => handleSelect('Meridian Enterprise')} className="w-full">
              Request Enterprise
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
