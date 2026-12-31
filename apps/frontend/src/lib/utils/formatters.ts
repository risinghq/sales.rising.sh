export function formatPrice(price: number): string {
  return price.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatDate(date: string | Date | number): string {
  return new Date(date).toLocaleDateString("es-PE", {
    timeZone: "America/Lima",
  });
}

export function formatDateTime(date: string | Date | number): string {
  return new Date(date).toLocaleString("es-PE", {
    timeZone: "America/Lima",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Hour and minute in Lima, for a list already grouped by day. */
export function formatClock(date: string | Date | number): string {
  return new Date(date).toLocaleTimeString("es-PE", {
    timeZone: "America/Lima",
    hour: "numeric",
    minute: "2-digit",
  });
}

const LIMA_DAY = new Intl.DateTimeFormat("es-PE", {
  timeZone: "America/Lima",
  day: "numeric",
  month: "short",
});

/** A calendar date `YYYY-MM-DD` as "26 dic". */
export function formatDay(date: string): string {
  return LIMA_DAY.format(new Date(`${date}T12:00:00-05:00`));
}

const DAY_MS = 86_400_000;

/** A recent moment as people say it: the hour today, "Ayer", or "26 dic". */
export function formatRecent(timestamp: number, now = Date.now()): string {
  const day = limaDateString(timestamp);

  if (day === limaDateString(now)) return formatClock(timestamp);
  if (day === limaDateString(now - DAY_MS)) return "Ayer";

  const short = LIMA_DAY.format(timestamp);
  const year = day.slice(0, 4);
  return year === limaDateString(now).slice(0, 4) ? short : `${short} ${year}`;
}

const LIMA_DATE = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Lima",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The America/Lima calendar date `YYYY-MM-DD` of a ms timestamp, today by default. */
export function limaDateString(timestamp: number = Date.now()): string {
  const part = (type: string) =>
    LIMA_DATE.formatToParts(timestamp).find((p) => p.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/^\+?51(?=\d{9}$)/, "");
  if (cleaned.length === 9) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)}`;
  }
  return cleaned;
}

/** "340 KB", "1.2 MB". */
export function formatFileSize(bytes: number): string {
  const kilobytes = bytes / 1024;
  return kilobytes < 1000
    ? `${Math.max(1, Math.round(kilobytes))} KB`
    : `${(kilobytes / 1024).toFixed(1)} MB`;
}

export function pluralize(
  count: number,
  singular: string,
  plural: string,
): string {
  return count === 1 ? singular : plural;
}
