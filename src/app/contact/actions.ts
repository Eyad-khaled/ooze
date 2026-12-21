"use server";

import { readContactForm, validateContact, type ContactErrors, type ContactValues } from "@/lib/contact";

export type ContactState =
  | { status: "idle" }
  | { status: "invalid"; values: ContactValues; errors: ContactErrors }
  | { status: "checked"; values: ContactValues };

/**
 * Validates on the server so the rules can't be skipped. There's no inbox behind
 * this site yet, so a valid message is handed back (not stored or sent) and the
 * form offers to open it in the visitor's own email app instead.
 */
export async function checkContactMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const values = readContactForm(formData);
  const errors = validateContact(values);
  if (Object.keys(errors).length > 0) return { status: "invalid", values, errors };
  return { status: "checked", values };
}
