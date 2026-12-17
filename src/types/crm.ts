export type NavRoute =
  | 'dashboard'
  | 'customers'
  | 'leads'
  | 'pipeline'
  | 'tasks'
  | 'analytics'
  | 'team'
  | 'settings';

export type CustomerStatus = 'active' | 'prospect' | 'at_risk' | 'churned';
export type CustomerSegment = 'Enterprise' | 'Mid-market' | 'Growth';

export interface Customer {
  id: string;
  name: string;
  company: string;
  role: string;
  email: string;
  phone: string;
  industry: string;
  segment: CustomerSegment;
  location: string;
  status: CustomerStatus;
  mrr: number;
  ltv: number;
  ownerId: string;
  createdAt: string;
  lastContact: string;
  notes: string;
}

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'lost';
export type LeadSource = 'Inbound' | 'Referral' | 'Outbound' | 'Partner' | 'Event';

export interface FollowUpNote {
  id: string;
  date: string;
  channel: 'Email' | 'Call' | 'Meeting' | 'Note';
  summary: string;
  authorId: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  title: string;
  email: string;
  phone: string;
  source: LeadSource;
  status: LeadStatus;
  score: number;
  estimatedValue: number;
  ownerId: string;
  nextFollowUp: string;
  createdAt: string;
  notes: string;
  followUps: FollowUpNote[];
}

export type DealStage =
  | 'discovery'
  | 'qualification'
  | 'proposal'
  | 'negotiation'
  | 'closed_won';

export interface Deal {
  id: string;
  title: string;
  company: string;
  customerId?: string;
  value: number;
  stage: DealStage;
  probability: number;
  closeDate: string;
  ownerId: string;
  segment: CustomerSegment;
  updatedAt: string;
  notes: string;
}

export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskCategory = 'Follow-up' | 'Demo' | 'Proposal' | 'Renewal' | 'Internal';

export interface Task {
  id: string;
  title: string;
  description: string;
  relatedTo: string;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate: string;
  completed: boolean;
  assigneeId: string;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  location: string;
  timezone: string;
  avatar?: string;
  quota: number;
  closedRevenue: number;
  winRate: number;
  avgResponseHours: number;
  status: 'Active' | 'In meeting' | 'Away';
  joinedAt: string;
}

export interface ActivityItem {
  id: string;
  actorId: string;
  action: string;
  target: string;
  detail?: string;
  timestamp: string;
  route: NavRoute;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  category: 'deal' | 'lead' | 'task' | 'customer' | 'team';
  route: NavRoute;
}

export interface UserProfile {
  memberId: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  workspaceName: string;
  timezone: string;
  bio: string;
}

export interface AppearanceSettings {
  colorMode: 'dark' | 'light';
  atmosphere: 'neon' | 'midnight' | 'obsidian';
  accent: 'violet' | 'cobalt' | 'cyan';
  glassDepth: 'subtle' | 'balanced' | 'deep';
  density: 'comfortable' | 'compact';
  ambientGlow: boolean;
  reducedMotion: boolean;
}

export interface NotificationPrefs {
  dealStageChanges: boolean;
  newInboundLeads: boolean;
  taskReminders: boolean;
  noteMentions: boolean;
  weeklyDigest: boolean;
  inAppToasts: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: 'info' | 'success' | 'warning';
}

export interface CRMState {
  customers: Customer[];
  leads: Lead[];
  deals: Deal[];
  tasks: Task[];
  team: TeamMember[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  profile: UserProfile;
  appearance: AppearanceSettings;
  notificationPrefs: NotificationPrefs;
}

export interface MonthlyMetric {
  month: string;
  revenue: number;
  prevYear: number;
  target: number;
  salesCount: number;
  newCustomers: number;
  expansion: number;
  churned: number;
  leads: number;
  qualified: number;
  won: number;
}
