"use server";

import { signIn } from "@/auth";
import { db } from "@/database/drizzle";
import { users } from "@/database/schema";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { headers } from "next/headers";
import rateLimit from "../rateLimit";
import { redirect } from "next/navigation";
import { triggerOnboardingWorkflow } from "../workflow";


const SignUp = async (dto: AuthCredentails) => {
  
  const userIP = (await headers()).get('x-forwarded-for') || '127.0.0.1';
  const { success } = await rateLimit.limit(userIP);
  if(!success) return redirect('/too-fast');
  
  const [existingUser] = await db.select().from(users).where(eq(users.email, dto.email)).limit(1);
  if (existingUser) return { success: false, error: "User already exists." };

  const hashedPassword = await hash(dto.password, 10);

  try {
    await db.insert(users).values({
      fullname: dto.fullName,
      email: dto.email,
      password: hashedPassword,
      universityId: dto.universityId,
      universityCard: dto.universityCard,
    });
  } catch (error) {
    console.error("Insert failed:", error);
    return { success: false, error: "Error while signing up." };
  }
  try {
    await triggerOnboardingWorkflow({ email: dto.email, fullname: dto.fullName });
  } catch (error) {
    console.error("Failed to start onboarding workflow:", error);
  }

  return signInWithCredential({ email: dto.email, password: dto.password });
};

const signInWithCredential = async (dto: Pick<AuthCredentails, "email" | "password">) => {
  const userIP = (await headers()).get('x-forwarded-for') || '127.0.0.1';
  const { success } = await rateLimit.limit(userIP);
  if(!success) return redirect('/too-fast');
  
  try {
    const result = await signIn("credentials", {
      email: dto.email,
      password: dto.password,
      redirect: false,
    });
    if (result?.error) return { success: false, error: result.error };
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError && error.type === "CredentialsSignin") {
      return { success: false, error: "Invalid email or password." };
    }
    console.error("Sign in failed:", error);
    return { success: false, error: "Error while signing in." };
  }
};

export { SignUp, signInWithCredential };