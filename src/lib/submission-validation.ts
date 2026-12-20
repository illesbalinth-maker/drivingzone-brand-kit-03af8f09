import { z } from "zod";
export const idSchema = z.string().uuid();
export const reviewStatusSchema = z.enum(["pending", "approved", "rejected"]);
export const contactStatusSchema = z.enum(["new", "read"]);
export const reviewEditSchema = z.object({
  name: z.string().trim().min(2).max(80), age: z.string().trim().max(60),
  text: z.string().trim().min(10).max(1000), rating: z.number().int().min(1).max(5),
});
export const inboxSchema = z.object({page: z.number().int().min(0).default(0), filter: z.string().default("all")}).default({page:0,filter:"all"});
export const PAGE_SIZE = 50;
export function isAllowedEditor(email: string | undefined, allowed: string) {
  return Boolean(email && allowed.split(",").map(e => e.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase()));
}
