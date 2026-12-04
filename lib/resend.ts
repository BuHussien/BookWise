// Singleton: one Resend client shared across the server process.


import { Resend } from "resend";
import config from "@/lib/config";

if (!config.env.resendToken) {
  throw new Error( "Missing RESEND_API_KEY environment variable. " + "Get your API key from https://resend.com/api-keys");
}

export const resend = new Resend(config.env.resendToken);