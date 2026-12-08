import { Client } from "@upstash/workflow";
import config from "./config";

if (!process.env.QSTASH_TOKEN) {
  throw new Error("Missing QSTASH_TOKEN environment variable.");
}

export const workflowClient = new Client({ token: process.env.QSTASH_TOKEN });

export const triggerOnboardingWorkflow = (payload: { email: string; fullname: string }) => {
  const url = `${config.env.appUrl}/api/workflow/onboarding`;
  return workflowClient.trigger({ url, body: payload });
};