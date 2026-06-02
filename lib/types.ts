export interface Business {
  id: string;
  name: string;
  email: string;
  authUid: string;
  clientsEnabled: boolean;
  leadsEnabled: boolean;
  createdAt: string;
}

export interface Client {
  id: string;
  businessId: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  monthlyFee: number;
  subscriptionMonths: number;
  amountPaid: number;
  startDate: string;
  createdAt: string;
}

export type ClientStatus = "paid" | "overdue" | "due_soon" | "upcoming";

export interface DerivedClient extends Client {
  totalFee: number;
  feesDue: number;
  balance: number;
  dueDate: string;
  status: ClientStatus;
  overdueDays: number;
  subscriptionEnded: boolean;
  renewalMonthsOwed: number;
}

export type FilterType = "all" | "paid" | "unpaid" | "overdue";

export type PaymentKind = "initial" | "renewal" | "partial";

export interface Payment {
  id: string;
  businessId: string;
  clientId: string;
  amount: number;
  monthsPaid: number;
  monthlyFee: number;
  updateMonthlyFee: boolean;
  kind: PaymentKind;
  paidAt: string;
  createdAt: string;
}

export type LeadStatus =
  | "new"
  | "contacted"
  | "follow_up"
  | "converted"
  | "lost";

export interface Lead {
  id: string;
  businessId: string;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  source?: string;
  status: LeadStatus;
  notes?: string;
  createdAt: string;
}

export type LeadFilterType =
  | "all"
  | "new"
  | "contacted"
  | "follow_up"
  | "converted"
  | "lost";

export type LeadDateSort = "newest" | "oldest";
