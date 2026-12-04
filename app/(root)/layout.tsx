import { Suspense } from "react";
import { auth } from "@/auth";
import Header from "@/components/Header";
import { redirect } from "next/navigation";
import { users } from "@/database/schema";
import { db } from "@/database/drizzle";
import { eq } from "drizzle-orm";
import { after } from "next/server";

const AuthenticatedShell = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth();
  if (!session) redirect("/sign-in");

  after(async () => {
    const userId = session.user?.id;
    if (!userId) return;

    const currentDate = new Date().toISOString().slice(0, 10);
    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

    if (!user) return;
    if (user.lastActivityDate === currentDate) return;

    await db.update(users).set({ lastActivityDate: currentDate }).where(eq(users.id, userId));
  });

  return (
    <div className="mx-auto max-w-7xl">
      <Header session={session} />
      <div className="mt-20 pb-20">{children}</div>
    </div>
  );
};
const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <main className="root-container">
      <Suspense fallback={<div className="mx-auto max-w-7xl" />}>
        <AuthenticatedShell>{children}</AuthenticatedShell>
      </Suspense>
    </main>
  );
};

export default RootLayout;