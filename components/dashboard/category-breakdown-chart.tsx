"use client";

import {
  Bar,
  BarChart,
  Rectangle,
  type RectangleProps,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

const FALLBACK_COLOR = "#898781";

export type CategoryTotal = { name: string; color: string | null; total: number };

function renderBar(props: RectangleProps & { payload?: CategoryTotal }) {
  const { payload, ...rest } = props;
  return <Rectangle {...rest} fill={payload?.color ?? FALLBACK_COLOR} />;
}

export function CategoryBreakdownChart({ data }: { data: CategoryTotal[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pengeluaran per kategori (bulan ini)</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="py-6 text-sm text-muted-foreground">
            Belum ada pengeluaran bulan ini.
          </p>
        ) : (
          <div style={{ height: Math.max(data.length * 36 + 16, 100) }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 4, right: 16, bottom: 4, left: 0 }}
                barCategoryGap={10}
              >
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={96}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <Tooltip
                  cursor={{ fill: "var(--muted)" }}
                  contentStyle={{
                    background: "var(--popover)",
                    borderColor: "var(--border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "var(--foreground)" }}
                  formatter={(value) => formatCurrency(Number(value))}
                />
                <Bar dataKey="total" radius={4} maxBarSize={16} shape={renderBar} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
