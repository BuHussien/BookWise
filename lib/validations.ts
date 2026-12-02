import * as z from "zod";

export const signUpFormSchema = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters.").max(32, "Full name must be at most 32 characters."),
  email: z.string().email("Please enter a valid email address."),
  universityId: z.coerce.number(),
  universityCard: z.string().nonempty("University card is required."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});
export const signInFormSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});
