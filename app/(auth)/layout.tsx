import { Suspense } from "react";
import { auth } from "@/auth";
import Image from "next/image";
import { redirect } from "next/navigation";

const GuestOnly = async ({ children }: { children: React.ReactNode }) => {
  const session = await auth();
  if (session) redirect("/");
  return <>{children}</>;
};

const AuthLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <main className="auth-container">
      <section className="auth-form">
        <div className="auth-box">
          <div className="flex flex-row gap-3">
            <Image alt="logo" src="/icons/logo.svg" width={37} height={37} />
            <h1 className="text-2xl font-semibold text-white">BookWise</h1>
          </div>
          <div>
            <Suspense fallback={null}>
              <GuestOnly>{children}</GuestOnly>
            </Suspense>
          </div>
        </div>
      </section>
      <section className="auth-illustration">
        <Image
          alt="illustration"
          src="/images/auth-illustration.png"
          width={1000}
          height={1000}
          className="size-full object-cover"
        />
      </section>
    </main>
  );
};

export default AuthLayout;