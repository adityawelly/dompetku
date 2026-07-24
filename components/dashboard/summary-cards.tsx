import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

export function SummaryCards({
  monthExpense,
  allTimeExpense,
}: {
  monthExpense: number;
  allTimeExpense: number;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardDescription>Pengeluaran bulan ini</CardDescription>
          <CardTitle className="text-2xl tabular-nums">
            {formatCurrency(monthExpense)}
          </CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardDescription>Total pengeluaran</CardDescription>
          <CardTitle className="text-2xl tabular-nums">
            {formatCurrency(allTimeExpense)}
          </CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}
