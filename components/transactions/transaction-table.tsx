"use client";

import { Pencil, Trash2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TransactionDialog } from "@/components/transactions/transaction-dialog";
import {
  deleteTransaction,
  updateTransaction,
} from "@/lib/actions/transactions";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Category, TransactionWithRelations } from "@/lib/types";

export function TransactionTable({
  transactions,
  categories,
}: {
  transactions: TransactionWithRelations[];
  categories: Category[];
}) {
  if (transactions.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Belum ada transaksi.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Tanggal</TableHead>
          <TableHead>Kategori</TableHead>
          <TableHead>Deskripsi</TableHead>
          <TableHead>Oleh</TableHead>
          <TableHead className="text-right">Nominal</TableHead>
          <TableHead className="w-20" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((tx) => (
          <TableRow key={tx.id}>
            <TableCell>{formatDate(tx.occurred_on)}</TableCell>
            <TableCell>
              <Badge
                variant="outline"
                style={
                  tx.category?.color
                    ? { borderColor: tx.category.color, color: tx.category.color }
                    : undefined
                }
              >
                {tx.category?.name ?? "-"}
              </Badge>
            </TableCell>
            <TableCell className="max-w-48 truncate text-muted-foreground">
              {tx.note}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {tx.creator?.display_name ?? "-"}
            </TableCell>
            <TableCell className="text-right font-medium">
              -{formatCurrency(tx.amount)}
            </TableCell>
            <TableCell>
              <div className="flex justify-end gap-1">
                <TransactionDialog
                  trigger={
                    <Button variant="ghost" size="icon-sm">
                      <Pencil />
                    </Button>
                  }
                  title="Edit transaksi"
                  action={updateTransaction.bind(null, tx.id)}
                  categories={categories}
                  defaultValues={tx}
                  submitLabel="Simpan"
                />
                <form
                  action={deleteTransaction.bind(null, tx.id)}
                  onSubmit={(e) => {
                    if (!confirm("Hapus transaksi ini?")) {
                      e.preventDefault();
                    }
                  }}
                >
                  <Button variant="ghost" size="icon-sm" type="submit">
                    <Trash2 />
                  </Button>
                </form>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
