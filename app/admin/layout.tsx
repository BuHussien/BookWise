import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { ReactNode, Suspense } from "react";
import { auth } from "@/auth";
import { db } from "@/database/drizzle";
import { users } from "@/database/schema";
import Sidebar from "@/components/admin/Sidebar";
import Header from "@/components/admin/Header";
import "@/styles/admin.css";

const AdminGate = async ({ children }: { children: ReactNode }) => {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const [user] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);

  if (user?.role !== "ADMIN") redirect("/");

  return (
    <main className="flex min-h-screen w-full flex-row">
      <Sidebar session={session} />

      <div className="admin-container">
        <Header session={session} />
        {children}
      </div>
    </main>
  );
};

const AdminLayout = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<div className="flex min-h-screen w-full flex-row" />}>
    <AdminGate>{children}</AdminGate>
  </Suspense>
);

export default AdminLayout;
