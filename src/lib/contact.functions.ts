import { createServerFn } from "@tanstack/react-start";

import { requireAdmin } from "@/lib/supabase/auth-middleware";
import type { ContactInput, ContactStatus, ContactSubmission } from "@/lib/contact.server";

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((input: ContactInput) => {
    if (!input || typeof input !== "object") throw new Error("Hibás beküldés.");
    return input;
  })
  .handler(async ({ data }) => {
    const { insertContact } = await import("@/lib/contact.server");
    return insertContact(data);
  });

export const listContactSubmissions = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async (): Promise<ContactSubmission[]> => {
    const { listContacts } = await import("@/lib/contact.server");
    return listContacts();
  });

export const setContactStatus = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input: { id: string; status: ContactStatus }) => {
    if (!input?.id) throw new Error("Hiányzó azonosító.");
    return input;
  })
  .handler(async ({ data }) => {
    const { updateContact } = await import("@/lib/contact.server");
    return updateContact(data.id, data.status);
  });

export const deleteContactSubmission = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .inputValidator((input: { id: string }) => {
    if (!input?.id) throw new Error("Hiányzó azonosító.");
    return input;
  })
  .handler(async ({ data }) => {
    const { removeContact } = await import("@/lib/contact.server");
    return removeContact(data.id);
  });
