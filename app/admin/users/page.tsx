import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Pagination from "@/components/Pagination";
import Menu from "@/components/admin/Menu";
import dayjs from "dayjs";
import { userRoles } from "@/constants";
import config from "@/lib/config";
import { getUsers } from "@/lib/admin/actions/user";

const UsersPage = ({ searchParams }: PageProps<"/admin/users">) => {
  return (
    <section className="w-full rounded-2xl bg-white p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">All Users</h2>
      </div>

      <Suspense fallback={<UsersTableSkeleton />}>
        <UsersTable searchParams={searchParams} />
      </Suspense>
    </section>
  );
};

const UsersTable = async ({ searchParams }: { searchParams: PageProps<"/admin/users">["searchParams"] }) => {
  const { query, sort, page } = await searchParams;
  const { data, metadata } = await getUsers({ query, sort, page });
  const users = data ?? [];

  return (
    <>
      <div className="mt-7 w-full overflow-hidden">
        <Table className="overflow-hidden">
          <TableHeader>
            <TableRow className="h-14 border-none bg-light-300">
              <TableHead className="w-125">Name</TableHead>
              <TableHead>Date Joined</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>University ID</TableHead>
              <TableHead>University ID Card</TableHead>
              <TableHead>Books Borrowed</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {users.length > 0 ? (
              users.map(({ user, totalBorrowedBooks }) => (
                <TableRow key={user.id} className="border-b-dark-100/5 text-sm font-medium">
                  <TableCell className="text-dark-200">{user.fullname}</TableCell>
                  <TableCell className="text-dark-200">
                    {dayjs(user.createdAt).format("MMM DD, YYYY")}
                  </TableCell>
                  <TableCell>
                    <Menu
                      userId={user.id}
                      label="Change Role"
                      initialValue={user.role!.toLowerCase()}
                      items={userRoles}
                    />
                  </TableCell>
                  <TableCell className="text-dark-200">{user.universityId}</TableCell>
                  <TableCell className="text-blue-100">
                    <div className="flex items-center gap-1.5">
                      <Link href={`${config.env.imagekit.urlEndpoint}${user.universityCard}`} target="_blank">
                        View ID Card
                      </Link>
                      <Image src="/icons/admin/link.svg" width={14} height={14} className="object-contain" alt="link" />
                    </div>
                  </TableCell>
                  <TableCell className="text-dark-200 w-24">{totalBorrowedBooks}</TableCell>
                  <TableCell className="flex justify-center">
                    <Image src="/icons/admin/trash.svg" width={20} height={20} className="object-contain" alt="delete" />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center pt-10">
                  No records found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-8">
        <Pagination variant="light" hasNextPage={metadata?.hasNextPage} />
      </div>
    </>
  );
};

const UsersTableSkeleton = () => (
  <div className="mt-7 w-full">
    <div className="h-14 rounded-t-lg bg-light-300" />
    <div className="animate-pulse space-y-4 p-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="h-10 rounded bg-gray-100" />
      ))}
    </div>
  </div>
);

export default UsersPage;