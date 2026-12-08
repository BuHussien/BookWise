import Image from "next/image";
import BookCover from "./BookCover";
import { db } from "@/database/drizzle";
import { users } from "@/database/schema";
import { eq } from "drizzle-orm";
import BorrowBook from "./BorrowBook";

const  BookOverview = async({ id, title, author, genre, rating, coverUrl, coverColor, description, availableCopies, totalCopies, userId }: Book & {userId: string}) => {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) return null;

  const borrowingEligibility = {
    isEligible: availableCopies > 0 && user.status === "APPROVED",
    message: availableCopies <= 0 ? "Book is not available" : "You are not allowed to borrow this book until your account is approved",
  };

  return (
    <section className="book-overview">
      <div className="flex flex-1 flex-col gap-5">
        <h1>{title}</h1>
        <div className="book-info">
            <p>By: <span className="font-semibold text-light-200">{author}</span></p>
            <p>Category: <span className="font-semibold text-light-200">{genre}</span></p>
            <div className="flex flex-row gap-1">
                <Image src="/star.svg" alt="Star" width={22} height={22} />
                <p>{rating}</p>
            </div>
        </div>
        <div className="book-copies">
            <p>Available Copies: <span className="font-semibold text-light-200">{availableCopies}</span></p>
            <p>Total Copies: <span className="font-semibold text-light-200">{totalCopies}</span></p>
        </div>
        <p className="book-description">{description}</p>
        <BorrowBook
          bookId={id.toString()}
          userId={userId}
          borrowingEligibility={borrowingEligibility}
        />
      </div>
      <div className="relative flex flex-1 justify-center">
        <div className="relative">
            <BookCover variant="wide" className="z-10" coverColor={coverColor} coverImg={coverUrl} />
            <div className="absolute left-16 top-10 rotate-12 opacity-40 max-sm:hidden">
                <BookCover variant="wide" coverColor={coverColor} coverImg={coverUrl} />
            </div>
        </div>
      </div>
    </section>
  );
};

export default BookOverview;
