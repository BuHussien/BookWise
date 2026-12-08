"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "./ui/button";

import { borrowBook } from "@/lib/actions/book";
import { toast } from "./ui/toast";

interface Props {
  userId: string;
  bookId: string;
  borrowingEligibility: {
    isEligible: boolean;
    message: string;
  };
}

const BorrowBook = ({ userId, bookId, borrowingEligibility }: Props) => {
  const router = useRouter();
  const [borrowing, setBorrowing] = useState(false);

  const handleBorrowBook = async () => {
    if (!borrowingEligibility.isEligible) {
      toast.add({
        title: "Error",
        description: borrowingEligibility.message,
      });
      return;
    }

    setBorrowing(true);
    try {
      const result = await borrowBook({ bookId, userId });
      if (result.success) {
        toast.add({
          title: "Success",
          description: "Book borrowed successfully.",
        });

        router.push("/my-profile");
      } else {
        toast.add({
          title: "Error",
          description: result.error,
        });
      }
    } catch (error) {
      console.log(error);

      toast.add({
        title: "Error",
        description: "Failed to borrow book.",
      });
    } finally {
      setBorrowing(false);
    }
  };

  return (
    <Button
      className="book-overview_btn"
      onClick={handleBorrowBook}
      disabled={borrowing}
    >
      <Image src="/icons/book.svg" alt="book" width={20} height={20} />

      <p className="font-bebas-neue text-xl text-dark-100">
        {borrowing ? "Borrowing..." : "Borrow Book Request"}
      </p>
    </Button>
  );
};

export default BorrowBook;
