export interface Business {
  id: string;
  name: string;
  email: string;
  authUid: string;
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
