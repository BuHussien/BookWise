import { resend } from "@/lib/resend";

export type SendEmailParams = {
  email: string;
  subject: string;
  message: string;
};

export class EmailSender {
  constructor(
    private readonly client = resend,
    private readonly from = process.env.EMAIL_FROM ?? "BookWise <onboarding@resend.dev>"
  ) {}

  async send({ email, subject, message }: SendEmailParams) {
    const { data, error } = await this.client.emails.send({
      from: this.from,
      to: email,
      subject,
      text: message,
    });

    // Throwing lets Upstash Workflow retry the context.run step
    if (error) {
      throw new Error(`Failed to send email to ${email}: ${error.message}`);
    }

    return data;
  }
}

export const emailSender = new EmailSender();

export const sendEmail = (params: SendEmailParams) => emailSender.send(params);