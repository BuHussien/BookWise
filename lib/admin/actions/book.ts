"use server";
import { books, borrowRecords, users } from "@/database/schema";
import { db } from "@/database/drizzle";
import { auth } from "@/auth";

import { and, asc, count, desc, eq, getTableColumns, gt, ilike, isNull, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

const ITEMS_PER_PAGE = 20;

// Every exported function here is a public server action endpoint,
// so each one must check the caller. The role is read from the database,
// not the session, so a stale or forged session can't pass.
async function requireAdmin() {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) throw new Error("Unauthorized");

  const [user] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (user?.role !== "ADMIN") throw new Error("Unauthorized");
}

export async function createBook(params: BookParams) {
  try {
    await requireAdmin();
    const newBook = await db
      .insert(books)
      .values({ ...params, availableCopies: params.totalCopies })
      .returning();
    return { success: true, data: JSON.parse(JSON.stringify(newBook[0])) };
  } catch (error) {
    console.log(error);
    return { success: false, error: "Error creating book" };
  }
}

export async function editBook(params: UpdateBookParams) {
  try {
    await requireAdmin();
    const existingBook = await db
      .select()
      .from(books)
      .where(eq(books.id, params.bookId))
      .limit(1);
    if (existingBook.length === 0) {
      return { success: false, error: "Book not found" };
    }

    // Changing the total shifts availability by the same amount.
    // Copies currently out stay out, so availability can't go negative.
    const delta = params.totalCopies - existingBook[0].totalCopies;
    const availableCopies = existingBook[0].availableCopies + delta;
    if (availableCopies < 0) {
      return {
        success: false,
        error: "Total copies cannot be lower than the number currently borrowed",
      };
    }

    const updatedBook = await db
      .update(books)
      .set({ ...params, availableCopies })
      .where(eq(books.id, params.bookId))
      .returning();
    return { success: true, data: JSON.parse(JSON.stringify(updatedBook[0])) };
  } catch (error) {
    console.error("Error editing book:", error);
    return { success: false, error: "Error editing book" };
  }
}

export async function getBook({ id }: { id: string }) {
  try {
    const book = await db.select().from(books).where(eq(books.id, id)).limit(1);

    return {
      success: true,
      data: JSON.parse(JSON.stringify(book[0])),
    };
  } catch (error) {
    console.log(error);
    return {
      success: false,
      error: "Error getting book",
    };
  }
}

export async function getBooks({
  query,
  sort = "available",
  page = 1,
  limit = ITEMS_PER_PAGE,
}: QueryParams) {
  try {
    const searchConditions = query
      ? or(
          ilike(books.title, `%${query}%`),
          ilike(books.genre, `%${query}%`),
          ilike(books.author, `%${query}%`),
        )
      : undefined;

    const sortOptions: Record<string, any> = {
      newest: desc(books.createdAt),
      oldest: asc(books.createdAt),
      highestRated: desc(books.rating),
      available: desc(books.totalCopies),
    };

    const sortingCondition = sortOptions[sort] || desc(books.createdAt);

    const booksData = await db
      .select()
      .from(books)
      .where(searchConditions)
      .orderBy(sortingCondition)
      .limit(limit)
      .offset((page - 1) * limit);

    const totalItems = await db
      .select({
        count: count(books.id),
      })
      .from(books)
      .where(searchConditions);

    const totalPages = Math.ceil(totalItems[0].count / ITEMS_PER_PAGE);
    const hasNextPage = page < totalPages;

    return {
      success: true,
      data: booksData,
      metadata: {
        totalPages,
        hasNextPage,
      },
    };
  } catch (error) {
    console.error("Error fetching books:", error);
    return {
      success: false,
      error: "An error occurred while fetching books",
    };
  }
}

export async function getBorrowRecords({
  query,
  sort = "available",
  page = 1,
  limit = ITEMS_PER_PAGE,
}: QueryParams) {
  try {
    const offset = (page - 1) * limit;

    const searchConditions = query
      ? or(
          ilike(books.title, `%${query}%`),
          ilike(books.genre, `%${query}%`),
          ilike(users.fullname, `%${query}%`),
        )
      : undefined;

    const sortOptions = {
      newest: desc(books.createdAt),
      oldest: asc(books.createdAt),
      highestRated: desc(books.rating),
      available: desc(books.availableCopies),
    };

    const sortingCondition =
      sortOptions[sort as keyof typeof sortOptions] || sortOptions.available;

    const [borrowRecordsData, totalItems] = await Promise.all([
      db
        .select({
          ...getTableColumns(books),
          borrow: {
            ...getTableColumns(borrowRecords),
          },
          user: {
            ...getTableColumns(users),
          },
        })
        .from(borrowRecords)
        .innerJoin(books, eq(borrowRecords.bookId, books.id))
        .innerJoin(users, eq(borrowRecords.userId, users.id))
        .where(searchConditions ? and(searchConditions) : undefined)
        .orderBy(sortingCondition)
        .limit(limit)
        .offset(offset),

      db
        .select({ count: count() })
        .from(borrowRecords)
        .innerJoin(books, eq(borrowRecords.bookId, books.id))
        .innerJoin(users, eq(borrowRecords.userId, users.id))
        .where(searchConditions ? and(searchConditions) : undefined),
    ]);

    const totalCount = Number(totalItems[0]?.count) || 0;
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;

    return {
      success: true,
      data: borrowRecordsData,
      metadata: {
        totalPages,
        hasNextPage,
        totalCount,
        currentPage: page,
      },
    };
  } catch (error) {
    console.error("Error fetching borrow records:", error);
    return {
      success: false,
      error: "Something went wrong while fetching borrow records.",
    };
  }
}

export async function deleteBook({ id }: { id: string }) {
  await requireAdmin();
  // in future must delete assets related to the book before delete it. => all function in one transaction
  await db.delete(books).where(eq(books.id, id));
  revalidatePath("/admin/books");
}

const OUT_STATUSES = new Set(["BORROWED", "OVERDUE"]);
type BorrowStatus = "BORROWED" | "OVERDUE" | "RETURNED";
const VALID_STATUSES = new Set<BorrowStatus>(["BORROWED", "OVERDUE", "RETURNED"]);

function isValidStatus(status: string): status is BorrowStatus {
  return VALID_STATUSES.has(status as BorrowStatus);
}

export async function changeBorrowStatus(recordId: string, status: string): Promise<void> {
  await requireAdmin();

  const next = status.toUpperCase();
  if (!isValidStatus(next)) throw new Error("Invalid status");

  await db.transaction(async (tx) => {
    const [record] = await tx
      .select()
      .from(borrowRecords)
      .where(eq(borrowRecords.id, recordId))
      .limit(1);

    if (!record) throw new Error("Borrow record not found");
    if (record.status === next) return;

    const wasOut = OUT_STATUSES.has(record.status ?? "");
    const isOut = OUT_STATUSES.has(next);

    // Claim the change first. This only matches if nobody changed the status since we read it.
    const sameStatus =
      record.status === null
        ? isNull(borrowRecords.status)
        : eq(borrowRecords.status, record.status);

    const [claimed] = await tx
      .update(borrowRecords)
      .set({
        status: next,
        returnDate: next === "RETURNED" ? new Date().toISOString() : null,
      })
      .where(and(eq(borrowRecords.id, recordId), sameStatus))
      .returning({ id: borrowRecords.id });

    if (!claimed) throw new Error("This record was changed by someone else. Refresh and try again.");

    if (wasOut && !isOut) {
      // Copy returns to the shelf
      await tx
        .update(books)
        .set({ availableCopies: sql`${books.availableCopies} + 1` })
        .where(eq(books.id, record.bookId));
    } else if (!wasOut && isOut) {
      // Copy leaves the shelf, only if one is left
      const [taken] = await tx
        .update(books)
        .set({ availableCopies: sql`${books.availableCopies} - 1` })
        .where(and(eq(books.id, record.bookId), gt(books.availableCopies, 0)))
        .returning({ id: books.id });

      if (!taken) throw new Error("No copies available");
    }
  });

  revalidatePath("/admin/borrow-records");
}