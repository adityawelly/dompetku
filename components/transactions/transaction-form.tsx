"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { ActionState } from "@/lib/actions/transactions";
import type { Category, Transaction } from "@/lib/types";

const selectClassName = cn(
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30",
);

export function TransactionForm({
  action,
  categories,
  defaultValues,
  onSuccess,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  categories: Category[];
  defaultValues?: Partial<Transaction>;
  onSuccess?: () => void;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    null,
  );
  const submittedRef = useRef(false);

  useEffect(() => {
    if (submittedRef.current && !pending && !state?.error) {
      onSuccess?.();
    }
  }, [pending, state, onSuccess]);

  return (
    <form
      action={async (formData) => {
        submittedRef.current = true;
        await formAction(formData);
      }}
      className="flex flex-col gap-3"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="occurred_on" className="text-sm font-medium">
          Tanggal
        </label>
        <Input
          id="occurred_on"
          name="occurred_on"
          type="date"
          required
          defaultValue={
            defaultValues?.occurred_on ?? new Date().toISOString().slice(0, 10)
          }
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="category_id" className="text-sm font-medium">
          Kategori
        </label>
        <select
          id="category_id"
          name="category_id"
          required
          defaultValue={defaultValues?.category_id ?? ""}
          className={selectClassName}
        >
          <option value="" disabled>
            Pilih kategori
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-medium">
          Deskripsi
        </label>
        <Input
          id="note"
          name="note"
          type="text"
          required
          maxLength={280}
          defaultValue={defaultValues?.note ?? ""}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="amount" className="text-sm font-medium">
          Nominal (Rp)
        </label>
        <Input
          id="amount"
          name="amount"
          type="number"
          min="0"
          step="1"
          required
          defaultValue={defaultValues?.amount}
        />
      </div>

      {state?.error && (
        <p className="text-sm text-destructive">{state.error}</p>
      )}

      <Button type="submit" disabled={pending} className="mt-1 w-full">
        {pending ? "Menyimpan..." : submitLabel}
      </Button>
    </form>
  );
}
