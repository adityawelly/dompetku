"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TransactionForm } from "@/components/transactions/transaction-form";
import type { ActionState } from "@/lib/actions/transactions";
import type { Category, Transaction } from "@/lib/types";

export function TransactionDialog({
  trigger,
  title,
  action,
  categories,
  defaultValues,
  submitLabel,
}: {
  trigger: React.ReactNode;
  title: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  categories: Category[];
  defaultValues?: Partial<Transaction>;
  submitLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <TransactionForm
          action={action}
          categories={categories}
          defaultValues={defaultValues}
          submitLabel={submitLabel}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
