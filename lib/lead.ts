import { z } from "zod";

export const SPEND_BANDS = ["Under $500", "$500 to $5,000", "$5,000 to $25,000", "Over $25,000"] as const;

export const leadSchema = z.object({
  kind: z.enum(["report", "call", "price_alert"]),
  email: z.email("Enter a valid email address").max(200),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
});
export type Lead = z.infer<typeof leadSchema>;
