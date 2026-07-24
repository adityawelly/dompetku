"use client";

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCategory, type ActionState } from "@/lib/actions/categories";

export function CategoryForm() {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createCategory,
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    if (submittedRef.current && !pending && !state?.error) {
      formRef.current?.reset();
      submittedRef.current = false;
    }
  }, [pending, state]);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        submittedRef.current = true;
        await formAction(formData);
      }}
      className="flex flex-wrap items-end gap-2"
    >
      <Input
        name="name"
        placeholder="Nama kategori baru"
        required
        maxLength={50}
        className="w-48"
      />
      <Button type="submit" disabled={pending}>
        {pending ? "Menyimpan..." : "Tambah"}
      </Button>
      {state?.error && (
        <p className="w-full text-sm text-destructive">{state.error}</p>
      )}
    </form>
  );
}
