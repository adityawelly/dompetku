import { z } from "zod";

export const importRowSchema = z
  .object({
    occurred_on: z.string().min(1),
    note: z.string().trim().min(1).max(280),
    amount: z.coerce.number().positive(),
    category_id: z.string().uuid().nullable(),
    new_category_name: z.string().trim().min(1).max(50).nullable(),
  })
  .refine((row) => row.category_id !== null || row.new_category_name !== null, {
    message: "Kategori belum ditentukan",
  });

export const importPayloadSchema = z.array(importRowSchema).min(1).max(5000);

export type ImportRowInput = z.infer<typeof importRowSchema>;
