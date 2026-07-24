"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { transactionSchema } from "@/lib/validation/transaction";

export type ActionState = { error: string } | null;

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return { supabase, user };
}

function parseTransactionForm(formData: FormData) {
  return transactionSchema.safeParse({
    amount: formData.get("amount"),
    category_id: formData.get("category_id"),
    occurred_on: formData.get("occurred_on"),
    note: formData.get("note"),
  });
}

export async function createTransaction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseTransactionForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("transactions").insert({
    ...parsed.data,
    created_by: user.id,
  });
  if (error) {
    return { error: error.message };
  }

  revalidatePath("/transactions");
  revalidatePath("/");
  return null;
}

export async function updateTransaction(
  id: string,
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = parseTransactionForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("transactions")
    .update(parsed.data)
    .eq("id", id);
  if (error) {
    return { error: error.message };
  }

  revalidatePath("/transactions");
  revalidatePath("/");
  return null;
}

export async function deleteTransaction(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("transactions").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/transactions");
  revalidatePath("/");
}
