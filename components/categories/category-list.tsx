"use client";

import { LockIcon, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteCategory } from "@/lib/actions/categories";
import type { Category } from "@/lib/types";

export function CategoryList({ categories }: { categories: Category[] }) {
  if (categories.length === 0) {
    return (
      <p className="py-4 text-sm text-muted-foreground">Belum ada kategori.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-1.5">
      {categories.map((category) => (
        <li
          key={category.id}
          className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
        >
          <Badge
            variant="outline"
            style={
              category.color
                ? { borderColor: category.color, color: category.color }
                : undefined
            }
          >
            {category.name}
          </Badge>
          {category.is_default ? (
            <LockIcon className="size-3.5 text-muted-foreground" />
          ) : (
            <form
              action={deleteCategory.bind(null, category.id)}
              onSubmit={(e) => {
                if (!confirm(`Hapus kategori "${category.name}"?`)) {
                  e.preventDefault();
                }
              }}
            >
              <Button variant="ghost" size="icon-sm" type="submit">
                <Trash2 />
              </Button>
            </form>
          )}
        </li>
      ))}
    </ul>
  );
}
