"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { parseImportFile, type ParsedImportRow } from "@/lib/import/rows";
import { importTransactions } from "@/lib/actions/import";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Category } from "@/lib/types";

const CREATE_NEW = "__create__";

type Step = "upload" | "mapping" | "preview" | "done";

type CategoryChoice = {
  name: string;
  matchedId: string | null;
  choice: string;
};

export function ImportWizard({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("upload");
  const [fileError, setFileError] = useState<string | null>(null);
  const [rows, setRows] = useState<ParsedImportRow[]>([]);
  const [mapping, setMapping] = useState<CategoryChoice[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<{ inserted: number; failedRows: number } | null>(
    null,
  );

  async function handleFile(file: File) {
    setFileError(null);
    const text = await file.text();
    const parsed = parseImportFile(text);
    if ("error" in parsed) {
      setFileError(parsed.error);
      return;
    }
    if (parsed.rows.length === 0) {
      setFileError("Tidak ada baris data ditemukan di file.");
      return;
    }

    setRows(parsed.rows);

    const distinctNames = Array.from(
      new Set(parsed.rows.map((r) => r.category_name).filter(Boolean)),
    );
    const nextMapping: CategoryChoice[] = distinctNames.map((name) => {
      const matched = categories.find(
        (c) => c.name.toLowerCase() === name.toLowerCase(),
      );
      return {
        name,
        matchedId: matched?.id ?? null,
        choice: matched?.id ?? "",
      };
    });
    setMapping(nextMapping);

    const hasUnmatched = nextMapping.some((m) => !m.matchedId);
    setStep(hasUnmatched ? "mapping" : "preview");
  }

  const unmatched = mapping.filter((m) => !m.matchedId);
  const mappingComplete = unmatched.every((m) => m.choice !== "");

  const resolvedRows = useMemo(() => {
    const choiceByName = new Map(mapping.map((m) => [m.name, m.choice]));
    return rows.map((row) => {
      const choice = row.category_name ? choiceByName.get(row.category_name) : undefined;
      const category_id =
        choice && choice !== CREATE_NEW ? choice : null;
      const new_category_name =
        choice === CREATE_NEW ? row.category_name : null;
      const valid =
        row.occurred_on !== null &&
        row.amount !== null &&
        row.note.length > 0 &&
        row.category_name.length > 0 &&
        Boolean(choice);
      return { row, category_id, new_category_name, valid };
    });
  }, [rows, mapping]);

  const validCount = resolvedRows.filter((r) => r.valid).length;
  const invalidCount = resolvedRows.length - validCount;

  async function handleImport() {
    setSubmitting(true);
    setSubmitError(null);
    const payload = resolvedRows
      .filter((r) => r.valid)
      .map((r) => ({
        occurred_on: r.row.occurred_on,
        note: r.row.note,
        amount: r.row.amount,
        category_id: r.category_id,
        new_category_name: r.new_category_name,
      }));

    const outcome = await importTransactions(payload);
    setSubmitting(false);
    if ("error" in outcome) {
      setSubmitError(outcome.error);
      return;
    }
    setResult({ inserted: outcome.inserted, failedRows: outcome.failedRows + invalidCount });
    setStep("done");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      {step === "upload" && (
        <Card>
          <CardHeader>
            <CardTitle>Upload file CSV</CardTitle>
            <CardDescription>
              Export sheet Excel kamu ke .csv dengan kolom Tanggal, Kategori, Deskripsi, dan
              Nominal.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
              }}
              className="text-sm"
            />
            {fileError && <p className="text-sm text-destructive">{fileError}</p>}
          </CardContent>
        </Card>
      )}

      {step === "mapping" && (
        <Card>
          <CardHeader>
            <CardTitle>Petakan kategori</CardTitle>
            <CardDescription>
              {unmatched.length} kategori di file tidak cocok dengan kategori yang ada. Pilih mau
              dipetakan ke kategori mana, atau buat kategori baru.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {unmatched.map((entry) => (
              <div key={entry.name} className="flex items-center gap-2">
                <span className="w-40 shrink-0 truncate text-sm font-medium">
                  {entry.name}
                </span>
                <select
                  value={entry.choice}
                  onChange={(e) => {
                    const value = e.target.value;
                    setMapping((prev) =>
                      prev.map((m) =>
                        m.name === entry.name ? { ...m, choice: value } : m,
                      ),
                    );
                  }}
                  className="h-8 flex-1 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none dark:bg-input/30"
                >
                  <option value="" disabled>
                    -- pilih --
                  </option>
                  <option value={CREATE_NEW}>Buat kategori baru: &quot;{entry.name}&quot;</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      Petakan ke: {c.name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
            <Button
              disabled={!mappingComplete}
              onClick={() => setStep("preview")}
              className="mt-1 w-fit"
            >
              Lanjut ke preview
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "preview" && (
        <Card>
          <CardHeader>
            <CardTitle>Preview import</CardTitle>
            <CardDescription>
              {validCount} baris siap diimpor
              {invalidCount > 0 ? `, ${invalidCount} baris dilewati (data tidak lengkap/tidak valid)` : ""}
              .
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="max-h-96 overflow-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Deskripsi</TableHead>
                    <TableHead className="text-right">Nominal</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {resolvedRows.map(({ row, valid }) => (
                    <TableRow
                      key={row.rowNumber}
                      className={cn(!valid && "bg-destructive/5 text-muted-foreground")}
                    >
                      <TableCell>
                        {row.occurred_on ? formatDate(row.occurred_on) : `"${row.rawDate}" ?`}
                      </TableCell>
                      <TableCell>{row.category_name || "-"}</TableCell>
                      <TableCell className="max-w-48 truncate">{row.note || "-"}</TableCell>
                      <TableCell className="text-right">
                        {row.amount !== null ? formatCurrency(row.amount) : `"${row.rawAmount}" ?`}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {submitError && <p className="text-sm text-destructive">{submitError}</p>}
            <Button disabled={validCount === 0 || submitting} onClick={handleImport} className="w-fit">
              {submitting ? "Mengimpor..." : `Import ${validCount} transaksi`}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "done" && result && (
        <Card>
          <CardHeader>
            <CardTitle>Import selesai</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm">
              {result.inserted} transaksi berhasil diimpor.
              {result.failedRows > 0 ? ` ${result.failedRows} baris dilewati.` : ""}
            </p>
            <Button
              variant="outline"
              className="w-fit"
              onClick={() => {
                setStep("upload");
                setRows([]);
                setMapping([]);
                setResult(null);
              }}
            >
              Import file lain
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
