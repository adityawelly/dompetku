import { z } from "zod";

export const transactionSchema = z.object({
  amount: z.coerce.number().positive("Nominal harus lebih dari 0"),
  category_id: z.string().uuid("Pilih kategori"),
  occurred_on: z.string().min(1, "Tanggal wajib diisi"),
  note: z
    .string()
    .trim()
    .min(1, "Deskripsi wajib diisi")
    .max(280, "Deskripsi maksimal 280 karakter"),
});

export type TransactionInput = z.infer<typeof transactionSchema>;
