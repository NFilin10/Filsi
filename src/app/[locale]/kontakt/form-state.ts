export const contactFields = {
  name: { maxLength: 100 },
  email: { maxLength: 254 },
  message: { maxLength: 2000 },
} as const;

export type ContactFormErrors = Partial<Record<keyof typeof contactFields, string>>;

export type ContactFormState =
  | { status: "idle" | "blocked" | "sent" | "sendError" }
  | { status: "invalid"; errors: ContactFormErrors };

export type ContactFormAction = (
  previousState: ContactFormState,
  formData: FormData,
) => Promise<ContactFormState>;
