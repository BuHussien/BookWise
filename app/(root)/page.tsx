import { Suspense } from "react";
import { auth } from "@/auth";
import BookList from "@/components/BookList";
import BookOverview from "@/components/BookOverview";
import { sampleBooks } from "@/constants";
import { db } from "@/database/drizzle";
import { books } from "@/database/schema";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="space-y-12" />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const session = await auth();
  const latestBooks = (await db.select().from(books).limit(11)) as unknown as Book[];

  return (
    <div className="space-y-12">
      <BookOverview createdAt={null} {...sampleBooks[0]} userId={session?.user?.id as string} />
      <BookList title="Latest Books" books={latestBooks} containerClassName="mt-28" />
    </div>
  );
}