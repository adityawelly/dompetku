"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { categorySchema } from "@/lib/validation/category";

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

export async function createCategory(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid." };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("categories").insert({
    ...parsed.data,
    created_by: user.id,
  });
  if (error) {
    return {
      error:
        error.code === "23505" ? "Kategori sudah ada." : error.message,
    };
  }

  revalidatePath("/categories");
  revalidatePath("/transactions");
  return null;
}

export async function deleteCategory(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    throw new Error(
      error.code === "23503"
        ? "Kategori masih dipakai pada transaksi."
        : error.message,
    );
  }

  revalidatePath("/categories");
  revalidatePath("/transactions");
}
