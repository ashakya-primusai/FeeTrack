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

function openWhatsAppUrl(url: string): void {
  window.open(url, "_blank", "noopener,noreferrer");
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  }
}

export type WhatsAppBulkResult =
  | { mode: "single"; count: 1 }
  | { mode: "multiple"; count: number; copied: boolean };

export async function openWhatsAppOverdueReminder(
  phones: string[],
  message: string,
): Promise<WhatsAppBulkResult | null> {
  const formatted = [
    ...new Set(phones.map(formatPhoneForWhatsApp).filter(Boolean)),
  ];

  if (formatted.length === 0) return null;

  const encodedMessage = encodeURIComponent(message);

  if (formatted.length === 1) {
    openWhatsAppUrl(`https://wa.me/${formatted[0]}?text=${encodedMessage}`);
    return { mode: "single", count: 1 };
  }

  const copied = await copyToClipboard(formatted.join("\n"));
  openWhatsAppUrl(`https://wa.me/?text=${encodedMessage}`);
  return { mode: "multiple", count: formatted.length, copied };
}

export function openWhatsAppReminder(phone: string, message: string): void {
  const formatted = formatPhoneForWhatsApp(phone);
  if (!formatted) return;
  openWhatsAppUrl(
    `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`,
  );
}
