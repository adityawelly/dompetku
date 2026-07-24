import { parseCsv } from "@/lib/import/csv";
import { parseAmount, parseDate } from "@/lib/import/parse";

export type ParsedImportRow = {
  rowNumber: number;
  category_name: string;
  note: string;
  rawDate: string;
  rawAmount: string;
  occurred_on: string | null;
  amount: number | null;
};

const HEADER_ALIASES: Record<"tanggal" | "kategori" | "deskripsi" | "nominal", string[]> = {
  tanggal: ["tanggal", "date"],
  kategori: ["kategori", "category"],
  deskripsi: ["deskripsi", "description", "catatan", "keterangan", "note"],
  nominal: ["nominal", "jumlah", "amount", "nilai"],
};

function findColumn(header: string[], aliases: string[]) {
  const normalized = header.map((h) => h.trim().toLowerCase());
  for (const alias of aliases) {
    const index = normalized.indexOf(alias);
    if (index !== -1) return index;
  }
  return -1;
}

export function parseImportFile(
  text: string,
): { rows: ParsedImportRow[] } | { error: string } {
  const table = parseCsv(text);
  if (table.length === 0) {
    return { error: "File kosong atau tidak bisa dibaca." };
  }

  const [header, ...body] = table;
  const columns = {
    tanggal: findColumn(header, HEADER_ALIASES.tanggal),
    kategori: findColumn(header, HEADER_ALIASES.kategori),
    deskripsi: findColumn(header, HEADER_ALIASES.deskripsi),
    nominal: findColumn(header, HEADER_ALIASES.nominal),
  };

  const missing = Object.entries(columns)
    .filter(([, index]) => index === -1)
    .map(([key]) => key);
  if (missing.length > 0) {
    return {
      error: `Kolom berikut tidak ditemukan di header CSV: ${missing.join(", ")}. Pastikan file punya kolom Tanggal, Kategori, Deskripsi, dan Nominal.`,
    };
  }

  const rows: ParsedImportRow[] = body.map((cells, i) => {
    const rawDate = (cells[columns.tanggal] ?? "").trim();
    const category_name = (cells[columns.kategori] ?? "").trim();
    const note = (cells[columns.deskripsi] ?? "").trim();
    const rawAmount = (cells[columns.nominal] ?? "").trim();

    return {
      rowNumber: i + 2,
      category_name,
      note,
      rawDate,
      rawAmount,
      occurred_on: parseDate(rawDate),
      amount: parseAmount(rawAmount),
    };
  });

  return { rows };
}
