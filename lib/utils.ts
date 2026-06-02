import type { Client, ClientStatus, DerivedClient } from "./types";

export const DEFAULT_MONTHLY_FEE = 1000;

/** Derives monthly fee from full amount paid, or default when unpaid. */
export function resolveMonthlyFee(
  amountPaid: number,
  subscriptionMonths: number,
): number {
  if (amountPaid > 0) {
    return amountPaid / subscriptionMonths;
  }
  return DEFAULT_MONTHLY_FEE;
}

export function parseName(fullName: string): {
  firstName: string;
  lastName: string;
} {
  const trimmed = fullName.trim();
  const space = trimmed.indexOf(" ");
  if (space === -1) {
    return { firstName: trimmed, lastName: "" };
  }
  return {
    firstName: trimmed.slice(0, space),
    lastName: trimmed.slice(space + 1).trim(),
  };
}

function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const DAYS_PER_BILLING_MONTH = 30;

function addDaysToDate(dateStr: string, days: number): string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return toDateString(d);
}

/** Subscription end date using 30-day months (matches overdue billing) */
function computeDueDate(startDateStr: string, subscriptionMonths: number): string {
  return addDaysToDate(
    startDateStr,
    subscriptionMonths * DAYS_PER_BILLING_MONTH,
  );
}

/** 1 day past due = 1 month; each extra 30 days adds another month (119 days → 4 mo) */
export function renewalMonthsOwed(daysPastDue: number): number {
  if (daysPastDue <= 0) return 0;
  return Math.floor(daysPastDue / DAYS_PER_BILLING_MONTH) + 1;
}

export function calculateFeesDue(
  client: Client,
  subscriptionEnded: boolean,
  daysPastDue: number,
  paidForPeriod: boolean,
): number {
  const totalFee = client.monthlyFee * client.subscriptionMonths;

  if (subscriptionEnded) {
    const months = renewalMonthsOwed(daysPastDue);
    return client.monthlyFee * months;
  }

  if (paidForPeriod) {
    return 0;
  }

  return Math.max(0, totalFee - client.amountPaid);
}

export function deriveClient(client: Client): DerivedClient {
  const totalFee = client.monthlyFee * client.subscriptionMonths;
  const paidForPeriod = client.amountPaid >= totalFee;

  const dueDateStr = computeDueDate(
    client.startDate,
    client.subscriptionMonths,
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = parseLocalDate(dueDateStr);

  const diffMs = today.getTime() - due.getTime();
  const diffDays = Math.floor(diffMs / 86_400_000);
  const subscriptionEnded = diffDays > 0;
  const daysPastDue = subscriptionEnded ? diffDays : 0;
  const monthsOwed = subscriptionEnded ? renewalMonthsOwed(daysPastDue) : 0;

  const feesDue = calculateFeesDue(
    client,
    subscriptionEnded,
    daysPastDue,
    paidForPeriod,
  );

  let status: ClientStatus;

  if (subscriptionEnded && feesDue > 0) {
    status = "overdue";
  } else if (feesDue > 0) {
    if (diffDays > -7) status = "due_soon";
    else status = "upcoming";
  } else if (diffDays > -7) {
    status = "due_soon";
  } else {
    status = "paid";
  }

  return {
    ...client,
    totalFee,
    feesDue,
    balance: feesDue,
    dueDate: dueDateStr,
    status,
    subscriptionEnded,
    overdueDays: subscriptionEnded ? daysPastDue : 0,
    renewalMonthsOwed: monthsOwed,
  };
}

/** Apply payment; for overdue, extends due date by months paid from previous due date */
export function applyPartialPayment(
  client: Client,
  monthsPaid: number,
  amount: number,
  updateMonthlyFee: boolean,
): Client {
  const derived = deriveClient(client);
  const monthlyFee = updateMonthlyFee
    ? amount / monthsPaid
    : client.monthlyFee;

  if (derived.subscriptionEnded) {
    return {
      ...client,
      startDate: derived.dueDate,
      subscriptionMonths: monthsPaid,
      monthlyFee,
      amountPaid: amount,
    };
  }

  const totalFee = monthlyFee * client.subscriptionMonths;
  const newAmountPaid = Math.min(totalFee, client.amountPaid + amount);

  return {
    ...client,
    amountPaid: newAmountPaid,
    monthlyFee: updateMonthlyFee
      ? resolveMonthlyFee(newAmountPaid, client.subscriptionMonths)
      : client.monthlyFee,
  };
}

export function formatINR(amount: number): string {
  return "₹" + amount.toLocaleString("en-IN");
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getAvatarLetter(firstName: string, lastName: string): string {
  const name = `${firstName} ${lastName}`.trim();
  const letter = name[0];
  return letter ? letter.toUpperCase() : "?";
}

export function normalizePhone(phone: string): string {
  return phone.replace(/\s/g, "");
}

export function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}
