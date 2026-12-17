import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialCRMState } from '../data/seedData';
import type {
  ActivityItem,
  AppearanceSettings,
  CRMState,
  Customer,
  Deal,
  DealStage,
  FollowUpNote,
  Lead,
  NotificationItem,
  NotificationPrefs,
  Task,
  TeamMember,
  ToastMessage,
  UserProfile,
} from '../types/crm';
import { createId, formatCurrency, getStageLabel, TODAY_ISO } from '../utils/format';

const STORAGE_KEY = 'meridian_crm_state_v2';

function loadInitialState(): CRMState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialCRMState();
    const parsed = JSON.parse(raw) as Partial<CRMState>;
    const fallback = createInitialCRMState();
    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      appearance: { ...fallback.appearance, ...(parsed.appearance ?? {}) },
      notificationPrefs: { ...fallback.notificationPrefs, ...(parsed.notificationPrefs ?? {}) },
    };
  } catch {
    return createInitialCRMState();
  }
}

interface CRMContextValue {
  state: CRMState;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  getMember: (id: string) => TeamMember | undefined;

  addCustomer: (input: Omit<Customer, 'id' | 'createdAt' | 'lastContact'>) => Customer;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  addLead: (input: Omit<Lead, 'id' | 'createdAt' | 'followUps'>) => Lead;
  updateLead: (id: string, patch: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  logLeadFollowUp: (
    leadId: string,
    note: Omit<FollowUpNote, 'id' | 'authorId'>,
    nextFollowUp?: string
  ) => void;
  convertLeadToCustomer: (leadId: string) => Customer | null;

  addDeal: (input: Omit<Deal, 'id' | 'updatedAt'>) => Deal;
  updateDeal: (id: string, patch: Partial<Deal>) => void;
  moveDealStage: (id: string, stage: DealStage, probability?: number) => void;
  deleteDeal: (id: string) => void;

  addTask: (input: Omit<Task, 'id' | 'createdAt' | 'completed'>) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;

  addTeamMember: (input: Omit<TeamMember, 'id' | 'closedRevenue' | 'winRate' | 'avgResponseHours' | 'joinedAt'>) => TeamMember;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissNotification: (id: string) => void;

  updateProfile: (patch: Partial<UserProfile>) => void;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;
  updateNotificationPrefs: (patch: Partial<NotificationPrefs>) => void;
  resetDemoData: () => void;
}

const CRMContext = createContext<CRMContextValue | null>(null);

export function CRMProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CRMState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', state.appearance.colorMode === 'dark');
    root.classList.toggle('light', state.appearance.colorMode === 'light');
    root.setAttribute('data-atmosphere', state.appearance.atmosphere);
    root.setAttribute('data-accent', state.appearance.accent);
    root.setAttribute('data-glass', state.appearance.glassDepth);
    root.setAttribute('data-density', state.appearance.density);
    root.setAttribute('data-reduced-motion', String(state.appearance.reducedMotion));
  }, [state.appearance]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = createId('toast');
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const makeActivity = (
    actorId: string,
    action: string,
    target: string,
    route: ActivityItem['route'],
    detail?: string
  ): ActivityItem => ({
    id: createId('act'),
    actorId,
    action,
    target,
    detail,
    timestamp: new Date('2026-12-17T10:35:00-08:00').toISOString(),
    route,
  });

  const makeNotification = (
    title: string,
    message: string,
    category: NotificationItem['category'],
    route: NotificationItem['route']
  ): NotificationItem => ({
    id: createId('notif'),
    title,
    message,
    category,
    route,
    read: false,
    timestamp: new Date('2026-12-17T10:35:00-08:00').toISOString(),
  });

  const getMember = useCallback(
    (id: string) => state.team.find((m) => m.id === id),
    [state.team]
  );

  const addCustomer: CRMContextValue['addCustomer'] = useCallback(
    (input) => {
      const created: Customer = {
        ...input,
        id: createId('cust'),
        createdAt: TODAY_ISO,
        lastContact: TODAY_ISO,
      };
      setState((prev) => ({
        ...prev,
        customers: [created, ...prev.customers],
        activities: [
          makeActivity(prev.profile.memberId, 'added customer account', created.company, 'customers', created.name),
          ...prev.activities.slice(0, 24),
        ],
      }));
      pushToast({ title: 'Customer added', description: `${created.company} is now in your directory.`, tone: 'success' });
      return created;
    },
    [pushToast]
  );

  const updateCustomer: CRMContextValue['updateCustomer'] = useCallback(
    (id, patch) => {
      setState((prev) => {
        const existing = prev.customers.find((c) => c.id === id);
        if (!existing) return prev;
        const updated = { ...existing, ...patch, lastContact: TODAY_ISO };
        return {
          ...prev,
          customers: prev.customers.map((c) => (c.id === id ? updated : c)),
          activities: [
            makeActivity(prev.profile.memberId, 'updated customer', updated.company, 'customers'),
            ...prev.activities.slice(0, 24),
          ],
        };
      });
      pushToast({ title: 'Customer updated', tone: 'success' });
    },
    [pushToast]
  );

  const deleteCustomer: CRMContextValue['deleteCustomer'] = useCallback(
    (id) => {
      setState((prev) => {
        const target = prev.customers.find((c) => c.id === id);
        if (!target) return prev;
        return {
          ...prev,
          customers: prev.customers.filter((c) => c.id !== id),
          activities: [
            makeActivity(prev.profile.memberId, 'removed customer', target.company, 'customers'),
            ...prev.activities.slice(0, 24),
          ],
        };
      });
      pushToast({ title: 'Customer removed', tone: 'info' });
    },
    [pushToast]
  );

  const addLead: CRMContextValue['addLead'] = useCallback(
    (input) => {
      const created: Lead = {
        ...input,
        id: createId('lead'),
        createdAt: TODAY_ISO,
        followUps: [],
      };
      setState((prev) => ({
        ...prev,
        leads: [created, ...prev.leads],
        activities: [
          makeActivity(prev.profile.memberId, 'added lead', created.name, 'leads', `${created.company} · Score ${created.score}`),
          ...prev.activities.slice(0, 24),
        ],
        notifications: prev.notificationPrefs.newInboundLeads
          ? [
              makeNotification(
                'New lead captured',
                `${created.name} at ${created.company} entered with a score of ${created.score}.`,
                'lead',
                'leads'
              ),
              ...prev.notifications,
            ]
          : prev.notifications,
      }));
      pushToast({ title: 'Lead added', description: `${created.name} (${created.company}) saved.`, tone: 'success' });
      return created;
    },
    [pushToast]
  );

  const updateLead: CRMContextValue['updateLead'] = useCallback(
    (id, patch) => {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      }));
    },
    []
  );

  const deleteLead: CRMContextValue['deleteLead'] = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.filter((l) => l.id !== id),
      }));
      pushToast({ title: 'Lead removed', tone: 'info' });
    },
    [pushToast]
  );

  const logLeadFollowUp: CRMContextValue['logLeadFollowUp'] = useCallback(
    (leadId, note, nextFollowUp) => {
      setState((prev) => {
        const lead = prev.leads.find((l) => l.id === leadId);
        if (!lead) return prev;
        const entry: FollowUpNote = {
          ...note,
          id: createId('fu'),
          authorId: prev.profile.memberId,
        };
        return {
          ...prev,
          leads: prev.leads.map((l) =>
            l.id === leadId
              ? {
                  ...l,
                  followUps: [entry, ...l.followUps],
                  nextFollowUp: nextFollowUp || l.nextFollowUp,
                  status: l.status === 'new' ? 'contacted' : l.status,
                }
              : l
          ),
          activities: [
            makeActivity(prev.profile.memberId, `logged ${note.channel.toLowerCase()} with`, lead.name, 'leads', lead.company),
            ...prev.activities.slice(0, 24),
          ],
        };
      });
      pushToast({ title: 'Follow-up logged', tone: 'success' });
    },
    [pushToast]
  );

  const convertLeadToCustomer: CRMContextValue['convertLeadToCustomer'] = useCallback(
    (leadId) => {
      const lead = state.leads.find((l) => l.id === leadId);
      if (!lead) return null;
      const createdCustomer: Customer = {
        id: createId('cust'),
        name: lead.name,
        company: lead.company,
        role: lead.title || 'Decision Maker',
        email: lead.email,
        phone: lead.phone,
        industry: 'Software',
        segment: lead.estimatedValue >= 100000 ? 'Enterprise' : lead.estimatedValue >= 50000 ? 'Mid-market' : 'Growth',
        location: 'Remote',
        status: 'active',
        mrr: Math.round(lead.estimatedValue / 12),
        ltv: lead.estimatedValue,
        ownerId: lead.ownerId,
        createdAt: TODAY_ISO,
        lastContact: TODAY_ISO,
        notes: lead.notes || `Converted from ${lead.source.toLowerCase()} lead.`,
      };
      setState((prev) => ({
        ...prev,
        customers: [createdCustomer, ...prev.customers],
        leads: prev.leads.filter((l) => l.id !== leadId),
        activities: [
          makeActivity(prev.profile.memberId, 'converted lead to customer', lead.company, 'customers', formatCurrency(lead.estimatedValue)),
          ...prev.activities.slice(0, 24),
        ],
        notifications: [
          makeNotification(
            'Lead converted',
            `${lead.company} is now an active customer account (${formatCurrency(lead.estimatedValue)} ACV).`,
            'customer',
            'customers'
          ),
          ...prev.notifications,
        ],
      }));
      pushToast({
        title: 'Converted to customer',
        description: `${lead.company} moved to the customer directory.`,
        tone: 'success',
      });
      return createdCustomer;
    },
    [pushToast, state.leads]
  );

  const addDeal: CRMContextValue['addDeal'] = useCallback(
    (input) => {
      const created: Deal = {
        ...input,
        id: createId('deal'),
        updatedAt: new Date('2026-12-17T10:35:00-08:00').toISOString(),
      };
      setState((prev) => ({
        ...prev,
        deals: [created, ...prev.deals],
        activities: [
          makeActivity(prev.profile.memberId, 'created deal', created.title, 'pipeline', `${created.company} · ${formatCurrency(created.value)}`),
          ...prev.activities.slice(0, 24),
        ],
      }));
      pushToast({ title: 'Deal created', description: `${created.title} added to ${getStageLabel(created.stage)}.`, tone: 'success' });
      return created;
    },
    [pushToast]
  );

  const updateDeal: CRMContextValue['updateDeal'] = useCallback(
    (id, patch) => {
      setState((prev) => ({
        ...prev,
        deals: prev.deals.map((d) =>
          d.id === id ? { ...d, ...patch, updatedAt: new Date('2026-12-17T10:35:00-08:00').toISOString() } : d
        ),
      }));
      pushToast({ title: 'Deal updated', tone: 'success' });
    },
    [pushToast]
  );

  const moveDealStage: CRMContextValue['moveDealStage'] = useCallback(
    (id, stage, probability) => {
      const existingDeal = state.deals.find((d) => d.id === id);
      if (!existingDeal || existingDeal.stage === stage) return;
      setState((prev) => {
        const existing = prev.deals.find((d) => d.id === id);
        if (!existing || existing.stage === stage) return prev;
        const nextProb = probability ?? existing.probability;
        const isWon = stage === 'closed_won';
        const wasWon = existing.stage === 'closed_won';

        const updatedTeam =
          isWon && !wasWon
            ? prev.team.map((m) =>
                m.id === existing.ownerId ? { ...m, closedRevenue: m.closedRevenue + existing.value } : m
              )
            : prev.team;

        return {
          ...prev,
          deals: prev.deals.map((d) =>
            d.id === id
              ? { ...d, stage, probability: isWon ? 100 : nextProb, updatedAt: new Date('2026-12-17T10:35:00-08:00').toISOString() }
              : d
          ),
          team: updatedTeam,
          activities: [
            makeActivity(
              prev.profile.memberId,
              isWon ? 'closed won deal' : `moved deal to ${getStageLabel(stage)}`,
              existing.company,
              'pipeline',
              `${formatCurrency(existing.value)} · ${existing.title}`
            ),
            ...prev.activities.slice(0, 24),
          ],
          notifications:
            isWon && prev.notificationPrefs.dealStageChanges
              ? [
                  makeNotification(
                    'Deal closed won',
                    `${existing.title} (${existing.company}) closed at ${formatCurrency(existing.value)}.`,
                    'deal',
                    'pipeline'
                  ),
                  ...prev.notifications,
                ]
              : prev.notifications,
        };
      });
      pushToast({
        title: stage === 'closed_won' ? 'Deal closed won' : `Moved to ${getStageLabel(stage)}`,
        description: `${existingDeal.company} · ${formatCurrency(existingDeal.value)}`,
        tone: stage === 'closed_won' ? 'success' : 'info',
      });
    },
    [pushToast, state.deals]
  );

  const deleteDeal: CRMContextValue['deleteDeal'] = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        deals: prev.deals.filter((d) => d.id !== id),
      }));
      pushToast({ title: 'Deal deleted', tone: 'info' });
    },
    [pushToast]
  );

  const addTask: CRMContextValue['addTask'] = useCallback(
    (input) => {
      const created: Task = {
        ...input,
        id: createId('task'),
        completed: false,
        createdAt: TODAY_ISO,
      };
      setState((prev) => ({
        ...prev,
        tasks: [created, ...prev.tasks],
        activities: [
          makeActivity(prev.profile.memberId, 'created task', created.title, 'tasks', created.relatedTo),
          ...prev.activities.slice(0, 24),
        ],
      }));
      pushToast({ title: 'Task added', description: created.title, tone: 'success' });
      return created;
    },
    [pushToast]
  );

  const updateTask: CRMContextValue['updateTask'] = useCallback(
    (id, patch) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }));
      pushToast({ title: 'Task updated', tone: 'success' });
    },
    [pushToast]
  );

  const toggleTask: CRMContextValue['toggleTask'] = useCallback((id) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === id);
      if (!target) return prev;
      const nextCompleted = !target.completed;
      return {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t)),
        activities: nextCompleted
          ? [
              makeActivity(prev.profile.memberId, 'completed task', target.title, 'tasks', target.relatedTo),
              ...prev.activities.slice(0, 24),
            ]
          : prev.activities,
      };
    });
  }, []);

  const deleteTask: CRMContextValue['deleteTask'] = useCallback(
    (id) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      pushToast({ title: 'Task removed', tone: 'info' });
    },
    [pushToast]
  );

  const addTeamMember: CRMContextValue['addTeamMember'] = useCallback(
    (input) => {
      const created: TeamMember = {
        ...input,
        id: createId('tm'),
        closedRevenue: 0,
        winRate: 0,
        avgResponseHours: 1.5,
        joinedAt: TODAY_ISO,
      };
      setState((prev) => ({
        ...prev,
        team: [...prev.team, created],
        activities: [
          makeActivity(prev.profile.memberId, 'invited team member', created.name, 'team', created.role),
          ...prev.activities.slice(0, 24),
        ],
      }));
      pushToast({ title: 'Member invited', description: `${created.name} added to the workspace.`, tone: 'success' });
      return created;
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    pushToast({ title: 'All caught up', description: 'Notifications marked as read.', tone: 'info' });
  }, [pushToast]);

  const dismissNotification = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => {
        const nextProfile = { ...prev.profile, ...patch };
        return {
          ...prev,
          profile: nextProfile,
          team: prev.team.map((m) =>
            m.id === nextProfile.memberId
              ? { ...m, name: nextProfile.name, role: nextProfile.role, email: nextProfile.email }
              : m
          ),
        };
      });
      pushToast({ title: 'Profile saved', description: 'Your account details have been updated.', tone: 'success' });
    },
    [pushToast]
  );

  const updateAppearance = useCallback((patch: Partial<AppearanceSettings>) => {
    setState((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, ...patch },
    }));
  }, []);

  const updateNotificationPrefs = useCallback((patch: Partial<NotificationPrefs>) => {
    setState((prev) => ({
      ...prev,
      notificationPrefs: { ...prev.notificationPrefs, ...patch },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialCRMState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors.
    }
    pushToast({ title: 'Demo data restored', description: 'All records have been reset to defaults.', tone: 'info' });
  }, [pushToast]);

  const value = useMemo<CRMContextValue>(
    () => ({
      state,
      toasts: state.notificationPrefs.inAppToasts ? toasts : [],
      dismissToast,
      pushToast,
      getMember,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addLead,
      updateLead,
      deleteLead,
      logLeadFollowUp,
      convertLeadToCustomer,
      addDeal,
      updateDeal,
      moveDealStage,
      deleteDeal,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addTeamMember,
      markNotificationRead,
      markAllNotificationsRead,
      dismissNotification,
      updateProfile,
      updateAppearance,
      updateNotificationPrefs,
      resetDemoData,
    }),
    [
      state,
      toasts,
      dismissToast,
      pushToast,
      getMember,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addLead,
      updateLead,
      deleteLead,
      logLeadFollowUp,
      convertLeadToCustomer,
      addDeal,
      updateDeal,
      moveDealStage,
      deleteDeal,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addTeamMember,
      markNotificationRead,
      markAllNotificationsRead,
      dismissNotification,
      updateProfile,
      updateAppearance,
      updateNotificationPrefs,
      resetDemoData,
    ]
  );

  return <CRMContext.Provider value={value}>{children}</CRMContext.Provider>;
}

export function useCRM(): CRMContextValue {
  const ctx = useContext(CRMContext);
  if (!ctx) throw new Error('useCRM must be used within CRMProvider');
  return ctx;
}
