import { createClient } from "@/lib/supabase/server";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import {
  CategoryBreakdownChart,
  type CategoryTotal,
} from "@/components/dashboard/category-breakdown-chart";

function monthRange(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return { start, end };
}

type Row = {
  amount: number;
  occurred_on: string;
  category: { id: string; name: string; color: string | null } | null;
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("transactions")
    .select("amount, occurred_on, category:categories(id,name,color)");

  const transactions = (data ?? []) as unknown as Row[];
  const { start, end } = monthRange(new Date());

  let allTimeExpense = 0;
  let monthExpense = 0;
  const expenseByCategory = new Map<string, CategoryTotal>();

  for (const tx of transactions) {
    allTimeExpense += tx.amount;

    const occurredOn = new Date(tx.occurred_on);
    if (occurredOn < start || occurredOn > end) continue;

    monthExpense += tx.amount;
    const key = tx.category?.id ?? "lainnya";
    const existing = expenseByCategory.get(key);
    expenseByCategory.set(key, {
      name: tx.category?.name ?? "Lainnya",
      color: tx.category?.color ?? null,
      total: (existing?.total ?? 0) + tx.amount,
    });
  }

  const breakdown = Array.from(expenseByCategory.values()).sort(
    (a, b) => b.total - a.total,
  );

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <h1 className="font-heading text-lg font-medium">Dashboard</h1>
      <SummaryCards monthExpense={monthExpense} allTimeExpense={allTimeExpense} />
      <CategoryBreakdownChart data={breakdown} />
    </div>
  );
}
