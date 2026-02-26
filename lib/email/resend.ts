import { Resend } from "resend";
import { decrypt } from "@/lib/crypto";

type SendEmailOptions = {
  apiKey: string;
  fromName: string;
  fromAddress: string;
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
};

type SendResult = {
  success: boolean;
  error?: string;
  messageId?: string;
};

export async function sendEmail(
  options: SendEmailOptions,
): Promise<SendResult> {
  let plainKey = "";

  try {
    plainKey = decrypt(options.apiKey);
  } catch {
    return { success: false, error: "Invalid API key configuration." };
  }

  const resend = new Resend(plainKey);

  try {
    const { data, error } = await resend.emails.send({
      from: `${options.fromName} <${options.fromAddress}>`,
      to: Array.isArray(options.to) ? options.to : [options.to],
      subject: options.subject,
      html: options.html,
      replyTo: options.replyTo,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, messageId: data?.id };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown email error.",
    };
  }
}
