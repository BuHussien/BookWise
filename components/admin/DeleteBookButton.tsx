"use client";

import Image from "next/image";
import { useTransition } from "react";
import { deleteBook } from "@/lib/admin/actions/book";

export default function DeleteBookButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
      await deleteBook({ id });
    });
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      aria-label="delete"
      className="disabled:opacity-50"
    >
      <Image src="/icons/admin/trash.svg" width={20} height={20} className="object-contain" alt="delete" />
    </button>
  );
}