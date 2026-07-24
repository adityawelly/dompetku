import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(50, "Maksimal 50 karakter"),
});

export type CategoryInput = z.infer<typeof categorySchema>;
