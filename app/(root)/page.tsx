import BookList from "@/components/BookList";
import BookOverview from "@/components/BookOverview";
import { sampleBooks } from "@/constants";

export default async function HomePage() {

  return (
   <div className="space-y-12">
      <BookOverview createdAt={null} {...sampleBooks[0]} />
      <BookList title="Latest Books" books={sampleBooks as Book[]} containerClassName="mt-28" />
   </div>
  );
}
