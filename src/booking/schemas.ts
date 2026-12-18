import { z } from "zod";

const EMAIL_MAX_LENGTH = 254;

export const emailSchema = z
  .string()
  .trim()
  .min(1, { error: "Enter your email address." })
  .max(EMAIL_MAX_LENGTH, { error: `Use an email address of ${EMAIL_MAX_LENGTH} characters or fewer.` })
  .pipe(z.email({ error: "Enter a valid email address, like name@example.com." }));
