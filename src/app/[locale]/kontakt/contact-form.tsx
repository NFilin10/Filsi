"use client";

import { ArrowRight, Info } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import {useTranslations} from "next-intl";
import { contactFields, type ContactFormAction, type ContactFormState } from "./form-state";
import styles from "./contact-page.module.css";

const initialState: ContactFormState = { status: "idle" };
export function ContactForm({action, permalink, email}: {
  action: ContactFormAction;
  permalink: string;
  email: string;
}) {
  const t = useTranslations("contact.form");
  const [state, formAction, pending] = useActionState(action, initialState, permalink);
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "invalid") {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  function fieldProps(field: keyof typeof contactFields) {
    const invalid = state.status === "invalid" && Boolean(state.errors[field]);

    return {
      id: `contact-${field}`,
      name: field,
      value: values[field],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setValues({ ...values, [field]: event.target.value });
      },
      maxLength: contactFields[field].maxLength,
      required: true,
      "aria-invalid": invalid || undefined,
      "aria-describedby": invalid ? `contact-${field}-error` : undefined,
    };
  }

  function fieldError(field: keyof typeof contactFields) {
    const error = state.status === "invalid" ? state.errors[field] : undefined;

    return error && <p className={styles.error} id={`contact-${field}-error`}>{error}</p>;
  }

  return (
    <section className={styles.panel} aria-labelledby="contact-form-title">
      <h2 id="contact-form-title">{t("title")}</h2>
      <div className={styles.notice} id="contact-form-notice">
        <Info size={18} aria-hidden="true" />
        {t.rich("testMode", {
          address: email,
          email: (address) => <a href={`mailto:${email}`}>{address}</a>,
        })}
      </div>
      <form ref={formRef} action={formAction} className={styles.form} aria-describedby="contact-form-notice">
        <p className={styles.caption}>{t("allFieldsRequired")}</p>
        <div className={styles.fieldPair}>
          <div className={styles.field}>
            <label htmlFor="contact-name">{t("fields.name")}</label>
            <input {...fieldProps("name")} autoComplete="name" />
            {fieldError("name")}
          </div>
          <div className={styles.field}>
            <label htmlFor="contact-email">{t("fields.email")}</label>
            <input {...fieldProps("email")} type="email" autoComplete="email" />
            {fieldError("email")}
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="contact-message">{t("fields.message")}</label>
          <textarea {...fieldProps("message")} rows={5} />
          {fieldError("message")}
        </div>
        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor="contact-website">{t("fields.website")}</label>
          <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <button className="button button-primary" type="submit" disabled={pending}>
          {t(pending ? "pending" : "submit")}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
        <p className={styles.feedback} role="status" data-state={state.status}>
          {!pending && state.status !== "idle" ? t(`feedback.${state.status}`) : null}
        </p>
      </form>
    </section>
  );
}
