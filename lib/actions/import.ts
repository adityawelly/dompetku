"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { importPayloadSchema, type ImportRowInput } from "@/lib/validation/import";

export type ImportResult =
  | { error: string }
  | { inserted: number; failedRows: number };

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

export async function importTransactions(
  rawRows: unknown[],
): Promise<ImportResult> {
  const parsed = importPayloadSchema.safeParse(rawRows);
  if (!parsed.success) {
    return { error: "Data import tidak valid." };
  }
  const rows = parsed.data;

  const { supabase, user } = await requireUser();

  const newCategoryNames = Array.from(
    new Set(
      rows
        .filter((r): r is ImportRowInput & { new_category_name: string } =>
          r.new_category_name !== null,
        )
        .map((r) => r.new_category_name.trim()),
    ),
  );

  const nameToId = new Map<string, string>();

  if (newCategoryNames.length > 0) {
    const { data: existing } = await supabase
      .from("categories")
      .select("id, name")
      .in(
        "name",
        newCategoryNames,
      );
    for (const cat of existing ?? []) {
      nameToId.set(cat.name.toLowerCase(), cat.id);
    }

    const toCreate = newCategoryNames.filter(
      (name) => !nameToId.has(name.toLowerCase()),
    );
    if (toCreate.length > 0) {
      const { data: created, error: createError } = await supabase
        .from("categories")
        .insert(toCreate.map((name) => ({ name, created_by: user.id })))
        .select("id, name");
      if (createError) {
        return { error: `Gagal membuat kategori baru: ${createError.message}` };
      }
      for (const cat of created ?? []) {
        nameToId.set(cat.name.toLowerCase(), cat.id);
      }
    }
  }

  const toInsert = [];
  let failedRows = 0;

  for (const row of rows) {
    const categoryId =
      row.category_id ??
      (row.new_category_name
        ? nameToId.get(row.new_category_name.trim().toLowerCase())
        : undefined);
    if (!categoryId) {
      failedRows++;
      continue;
    }
    toInsert.push({
      occurred_on: row.occurred_on,
      note: row.note,
      amount: row.amount,
      category_id: categoryId,
      created_by: user.id,
    });
  }

  let inserted = 0;
  const CHUNK_SIZE = 500;
  for (let i = 0; i < toInsert.length; i += CHUNK_SIZE) {
    const chunk = toInsert.slice(i, i + CHUNK_SIZE);
    const { error } = await supabase.from("transactions").insert(chunk);
    if (error) {
      return { error: `Gagal menyimpan transaksi: ${error.message}` };
    }
    inserted += chunk.length;
  }

  revalidatePath("/transactions");
  revalidatePath("/categories");
  revalidatePath("/");

  return { inserted, failedRows };
}
