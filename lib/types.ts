export type Category = {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  is_default: boolean;
  created_by: string | null;
  created_at: string;
};

export type Transaction = {
  id: string;
  amount: number;
  category_id: string;
  occurred_on: string;
  note: string;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  display_name: string;
  avatar_url: string | null;
};

export type TransactionWithRelations = Transaction & {
  category: Pick<Category, "id" | "name" | "icon" | "color"> | null;
  creator: Pick<Profile, "id" | "display_name"> | null;
};
