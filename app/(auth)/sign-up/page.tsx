"use client"
import { AuthForm } from "@/components/AuthForm"
import { signUpFormSchema } from "@/lib/validations"


const SignUpPage = () => {
  return (
    <AuthForm type="SIGN_UP" schema={signUpFormSchema} defaultValues={{ fullName: "", email: "", password: "", universityId: 0, universityCard: "" }} onSubmit={() => {}} />
  )
}

export default SignUpPage