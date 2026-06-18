export function formatPhoneForWhatsApp(phone: string): string {
  let digits = phone.replace(/\D/g, "");

  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  if (digits.length === 10) {
    return `91${digits}`;
  }

  return digits;
}

export function buildOverdueReminderMessage(businessName: string): string {
  return `Hi, this is a reminder from ${businessName} that your membership fee is overdue. Please clear the pending amount at your earliest convenience. Thank you!`;
}

function isMobileDevice(): boolean {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function openWhatsAppUrl(url: string): void {
  if (isMobileDevice()) {
    window.location.assign(url);
    return;
  }

  window.open(url, "_blank", "noopener,noreferrer");
}

export function openWhatsAppReminder(phone: string, message: string): void {
  const formatted = formatPhoneForWhatsApp(phone);
  if (!formatted) return;

  openWhatsAppUrl(
    `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`,
  );
}
