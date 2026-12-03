"use client";

import { Controller, SubmitHandler, useForm, UseFormReturn, type DefaultValues, type FieldValues, type Path, type Resolver } from "react-hook-form";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import * as z from "zod";
import Link from "next/link";
import { FIELD_TYPES } from "@/constants";
import FileUpload from "./FileUpload";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { useRef } from "react";


type IProps<T extends FieldValues> = {
  type: "SIGN_IN" | "SIGN_UP";
  schema: z.ZodType<T, any, any>;
  defaultValues: T;
  onSubmit: (data: T) => Promise<{ success: boolean; error?: string }>;
};

const labels: Record<string, string> = {
  fullName: "Full Name",
  email: "Email",
  password: "Password",
  universityId: "University ID",
  universityCard: "University ID Card",
};

const inputTypes: Record<string, string> = {
  email: "email",
  password: "password",
  universityId: "number",
  universityCard: "file",
};

export function AuthForm<T extends FieldValues>({ type, schema, defaultValues, onSubmit }: IProps<T>) {
  const router = useRouter();
  const form: UseFormReturn<T> = useForm<T>({
    resolver: zodResolver(schema) as Resolver<T>,
    defaultValues: defaultValues as DefaultValues<T>,
  });

  const fieldNames = Object.keys(defaultValues) as Path<T>[];
  const isSignUp = type === "SIGN_UP";
  const { isSubmitting } = form.formState;
  const isSubmittingRef = useRef(false);

  const onSubmitHandler: SubmitHandler<T> = async (data) => {
    console.log('submetting .....');
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    let result: { success: boolean; error?: string };
    try {
      result = await onSubmit(data);
    } catch (error) {
      console.error(error);
      result = { success: false, error: "Something went wrong. Please try again." };
    }

    if (result.success) {
      toast.add({
        title: "Success",
        description: isSignUp ? "You have successfully signed up." : "You have successfully signed in.",
      });
      router.push("/");
      return;
    }

    isSubmittingRef.current = false;
    toast.add({
      title: `Error ${isSignUp ? "signing up" : "signing in"}`,
      description: result.error ?? "Something went wrong. Please try again.",
    });
};
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-white">
        {isSignUp ? "Create Your Library Account" : "Welcome Back to BookWise"}
      </h1>
      <p className="text-light-100">
        {isSignUp
          ? "Please complete all fields and upload a valid university ID to gain access to the library"
          : "Access the vast collection of resources, and stay updated"}
      </p>
      <form onSubmit={form.handleSubmit(onSubmitHandler)} className="w-full max-w-md space-y-6">
        <FieldGroup>
          {fieldNames.map((name) => (
            <Controller
              key={name}
              name={name}
              control={form.control}
              render={({ field, fieldState }) => {
                const isFile = inputTypes[name] === "file";
                return (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={name}>{labels[name] ?? name}</FieldLabel>
                    {isFile ? (<FileUpload type="image" accept="image/*" placeholder="Upload a file" folder="ids" variant="dark" onFileChange={field.onChange}/>)
                      : (<Input type={ FIELD_TYPES[field.name as keyof typeof FIELD_TYPES] } {...field} className="form-input"/>)
                    }
                    {fieldState.invalid && ( <FieldError errors={[fieldState.error]} />)}
                  </Field>
                );
              }}
            />
          ))}

          <Button type="submit" className="form-btn">
            {isSignUp ? "Sign Up" : "Sign In"}
          </Button>
        </FieldGroup>
        <p className="text-center text-base font-medium">
          {isSignUp ? "Have an account already? " : "No account yet? "}
          <Link href={!isSignUp ? "/sign-up" : "/sign-in"} className="font-bold text-primary">
            {!isSignUp ? "Sign Up" : "Sign In"}
          </Link>
        </p>
      </form>
    </div>
  );
}
