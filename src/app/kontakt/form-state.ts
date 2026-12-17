export const contactFields = {
  name: { label: "Nimi", maxLength: 100 },
  email: { label: "E-posti aadress", maxLength: 254 },
  message: { label: "Sõnum", maxLength: 2000 },
} as const;

export type ContactFormErrors = Partial<Record<keyof typeof contactFields, string>>;

export type ContactFormState =
  | { status: "idle" | "blocked" | "checked" }
  | { status: "invalid"; errors: ContactFormErrors };

export type ContactFormAction = (
  previousState: ContactFormState,
  formData: FormData,
) => Promise<ContactFormState>;
