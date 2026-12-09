import Link from "next/link";

import { Button } from "@/components/ui/button";
import BookForm from "@/components/admin/forms/BookForm";
import { getBook } from "@/lib/admin/actions/book";
import { redirect } from "next/navigation";

const Page = async ({ params }: PageProps<"/admin/books/[id]/edit">) => {
  const { id } = await params;
  const { success, data: book } = await getBook({ id });

  if (!success) redirect("/404");
  return (
    <>
      <Button className="back-btn">
        <Link href="/admin/books">Go Back</Link>
      </Button>

      <section className="w-full max-w-2xl ml-5">
        <BookForm type="update" {...book} />
      </section>
    </>
  );
};

export default Page;
