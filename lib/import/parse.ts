const EXCEL_EPOCH_UTC = Date.UTC(1899, 11, 30);

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Accepts dd/mm/yyyy, dd-mm-yyyy, yyyy-mm-dd, or an Excel date serial number. Returns yyyy-mm-dd. */
export function parseDate(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;

  const isoMatch = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return `${y}-${pad(Number(m))}-${pad(Number(d))}`;
  }

  const dmyMatch = value.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    const day = Number(d);
    const month = Number(m);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    return `${y}-${pad(month)}-${pad(day)}`;
  }

  if (/^\d+(\.\d+)?$/.test(value)) {
    const serial = Number(value);
    if (serial > 0 && serial < 200000) {
      const ms = EXCEL_EPOCH_UTC + serial * 86400000;
      const date = new Date(ms);
      return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
    }
  }

  return null;
}

/** Strips currency symbols/separators and reads the value as a whole-rupiah integer. */
export function parseAmount(raw: string): number | null {
  const digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return null;
  const amount = Number(digits);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}
