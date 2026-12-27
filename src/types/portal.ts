export type NavRoute =
  | 'cable-tv-dashboard'
  | 'broadband-dashboard'
  | 'reminders'
  | 'recharge-and-plans'
  | 'subscribers'
  | 'collections-and-billing'
  | 'complaints-and-tickets'
  | 'reports-and-commission'
  | 'olt-and-fiber-health';

export type ServiceDivision = 'all' | 'cable_tv' | 'broadband';
export type ServiceCategory = 'cable_tv' | 'broadband';

export type TemplateLang = 'bn' | 'en' | 'hi';

export type SubscriberStatus = 'active' | 'expiring_today' | 'due_soon' | 'overdue' | 'suspended';

export interface Collector {
  id: string;
  name: string;
  phone: string;
  primaryAreas: string[];
}

export interface Subscriber {
  id: string; // e.g. SUB-98214 or CATV-51024
  serviceType: ServiceCategory;
  name: string;
  bengaliName?: string;
  phone: string;
  address: string;
  zone: string; // Area name (e.g. Jadavpur, Behala)
  collectorName: string; // Assigned bill collector name
  // Broadband fields
  oltPort: string; // e.g. OLT-04-P02 (or RF Node for Cable TV e.g. RF-NODE-04)
  macAddress: string;
  onuPowerDbm: number;
  // Cable TV fields
  stbNumber?: string;
  vcNumber?: string;
  rfSignalDbUv?: number;
  // Billing
  planId: string;
  planName: string;
  totalBill: number;
  paidAmount: number;
  dueAmount: number;
  expiryLabel: string;
  expiryDateIso: string;
  status: SubscriberStatus;
  channel: 'whatsapp' | 'sms' | 'failed';
  lastNoticeTime: string;
  lastNoticeStatus: string;
  waOptIn: boolean;
}

export interface BroadbandPlan {
  id: string;
  serviceType: ServiceCategory;
  name: string;
  speedMbps: number; // For Cable TV, stores channel count
  channelCount?: number;
  hdChannels?: number;
  validityDays: number;
  dataLimit: string; // For Cable TV, stores bouquet description
  mrpWithGst: number;
  lcoWholesaleCost: number;
  lcoCommission: number;
  activeCount: number;
  popular?: boolean;
  ottIncluded?: string[];
}

export interface AutomationRule {
  id: string;
  code: string;
  codeBg: string;
  titleBn: string;
  titleEn: string;
  scheduleLabel: string;
  scheduleHighlight?: boolean;
  isDanger?: boolean;
  isSuccess?: boolean;
  description: string;
  enabled: boolean;
}

export interface MessageTemplate {
  id: string;
  code: string;
  label: string;
  metaId: string;
  metaStatus: 'APPROVED' | 'PENDING';
  category: string;
  bodies: Record<TemplateLang, string>;
}

export interface DispatchLogItem {
  id: string;
  time: string;
  message: string;
  statusText: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export interface CollectionTransaction {
  id: string;
  timestamp: string;
  dateIso?: string;
  type: 'upi_collection' | 'cash_collection' | 'collector_settlement' | 'plan_renewal';
  serviceType?: ServiceCategory;
  subscriberId?: string;
  subscriberName?: string;
  paymentMode?: 'UPI' | 'Cash' | 'Collector Cash' | 'Bank Transfer';
  title: string;
  collectorName?: string;
  area?: string;
  reference: string;
  amount: number;
}

export interface RechargeRecord {
  id: string;
  subscriberId: string;
  subscriberName: string;
  serviceType: ServiceCategory;
  planId: string;
  planName: string;
  amount: number;
  validityDays: number;
  rechargedAt: string;
  validUntil: string;
  channel: string;
  collectorName?: string;
}

export interface SupportTicket {
  id: string;
  serviceType: ServiceCategory;
  subscriberId: string;
  subscriberName: string;
  phone: string;
  oltPort: string;
  category:
    | 'Red LOS'
    | 'Slow Speed'
    | 'Billing Dispute'
    | 'Router Config'
    | 'Fiber Cut'
    | 'E-16 / No Signal'
    | 'Channel Scrambled'
    | 'STB / Remote Fault'
    | 'Coax Cable Cut';
  priority: 'Critical' | 'High' | 'Normal';
  status: 'Open' | 'In Progress' | 'Resolved';
  assignedTo: string;
  createdAt: string;
  slaRemaining: string;
  notes: string;
}

export interface OltNode {
  id: string;
  name: string;
  location: string;
  status: 'online' | 'degraded';
  uptimePct: number;
  latencyMs: number;
  tempC: number;
  activeOnus: number;
  totalPorts: number;
}

export interface PonPort {
  portId: string;
  oltId: string;
  area: string;
  activeOnus: number;
  maxOnus: number;
  txPowerDbm: number;
  avgRxDbm: number;
  losCount: number;
  status: 'optimal' | 'warning';
}

export interface CableRfNode {
  nodeId: string;
  area: string;
  casStatus: 'CAS Synced' | 'Warning';
  activeStbs: number;
  maxCapacity: number;
  rfLevelDbUv: number;
  merDb: number;
  qamChannels: number;
  status: 'optimal' | 'warning';
}

export interface PortalNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  route: NavRoute;
}
