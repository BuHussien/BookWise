"use client"
import { AuthForm } from "@/components/AuthForm"
import { signInWithCredential } from "@/lib/actions/auth"
import { signInFormSchema } from "@/lib/validations"


const SignInPage = () => {
  return (
    <AuthForm type="SIGN_IN" schema={signInFormSchema} defaultValues={{ email: "", password: "" }} onSubmit={signInWithCredential} />
  )
}

export default SignInPage