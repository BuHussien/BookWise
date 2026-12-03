"use server";

import { signIn } from "@/auth";
import { db } from "@/database/drizzle";
import { users } from "@/database/schema";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";

const SignUp = async (dto: AuthCredentails) => {
  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, dto.email))
    .limit(1);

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

  return signInWithCredential({ email: dto.email, password: dto.password });
};

const signInWithCredential = async (dto: Pick<AuthCredentails, "email" | "password">) => {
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