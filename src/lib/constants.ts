export const ADMIN_EMAIL = 'your-email@gmail.com';
export const OWNER_EMAILS = ['your-email@gmail.com', 'owner@quickserve.com'];

export const SERVICE_CATEGORIES = [
  { id: 'plumbing', name: 'Plumbing', icon: 'Droplets' },
  { id: 'electrical', name: 'Electrical', icon: 'Zap' },
  { id: 'ac-repair', name: 'AC Repair', icon: 'Wind' },
  { id: 'appliance', name: 'Appliance Repair', icon: 'Tv' },
  { id: 'carpentry', name: 'Carpentry', icon: 'Hammer' },
  { id: 'cleaning', name: 'Cleaning', icon: 'Sparkles' },
  { id: 'other', name: 'Other', icon: 'Wrench' },
] as const;

export type ServiceCategory = typeof SERVICE_CATEGORIES[number]['id'];

export const JOB_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  EN_ROUTE: 'enroute',
  ARRIVED: 'arrived',
  STARTED: 'started',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;

export type JobStatus = typeof JOB_STATUS[keyof typeof JOB_STATUS];
