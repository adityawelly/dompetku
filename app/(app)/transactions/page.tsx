import Link from "next/link";
import { PlusIcon, UploadIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { TransactionTable } from "@/components/transactions/transaction-table";
import { TransactionDialog } from "@/components/transactions/transaction-dialog";
import { createTransaction } from "@/lib/actions/transactions";
import type { Category, TransactionWithRelations } from "@/lib/types";

export default async function TransactionsPage() {
  const supabase = await createClient();

  const [{ data: transactions }, { data: categories }] = await Promise.all([
    supabase
      .from("transactions")
      .select("*, category:categories(id,name,icon,color), creator:profiles(id,display_name)")
      .order("occurred_on", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("name"),
  ]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-lg font-medium">Transaksi</h1>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/transactions/import">
              <UploadIcon /> Import
            </Link>
          </Button>
          <TransactionDialog
            trigger={
              <Button>
                <PlusIcon /> Tambah
              </Button>
            }
            title="Tambah transaksi"
            action={createTransaction}
            categories={(categories as Category[]) ?? []}
            submitLabel="Tambah"
          />
        </div>
      </div>
      <TransactionTable
        transactions={(transactions as TransactionWithRelations[]) ?? []}
        categories={(categories as Category[]) ?? []}
      />
    </div>
  );
}
