import { createClient } from "@/lib/supabase/server";
import { ImportWizard } from "@/components/transactions/import-wizard";
import type { Category } from "@/lib/types";

export default async function ImportTransactionsPage() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("name");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <h1 className="font-heading text-lg font-medium">Import dari Excel</h1>
      <ImportWizard categories={(categories as Category[]) ?? []} />
    </div>
  );
}
