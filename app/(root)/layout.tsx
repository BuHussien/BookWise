import { Suspense } from "react";
import { auth } from "@/auth";
import Header from "@/components/Header";
import { redirect } from "next/navigation";

const AuthenticatedShell = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth();
  if (!session) redirect("/sign-in");
  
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