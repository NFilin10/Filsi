"use client";

import Script from "next/script";
import { ArrowRight } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
import {useTranslations} from "next-intl";
import { contactFields, type ContactFormAction, type ContactFormState } from "./form-state";
import styles from "./contact-page.module.css";

type Turnstile = {
  render: (container: HTMLElement, options: { sitekey: string; action: string; size: "normal" | "compact" }) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

function getTurnstile() {
  return (window as Window & { turnstile?: Turnstile }).turnstile;
}

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const initialState: ContactFormState = { status: "idle" };
export function ContactForm({action, permalink}: {
  action: ContactFormAction;
  permalink: string;
}) {
  const t = useTranslations("contact.form");
  const [state, formAction, pending] = useActionState(action, initialState, permalink);
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const formRef = useRef<HTMLFormElement>(null);

  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string>(null);

  function renderWidget() {
    const turnstile = getTurnstile();
    if (turnstile && widget.current && siteKey && widgetId.current === null) {
      widgetId.current = turnstile.render(widget.current, {
        sitekey: siteKey,
        action: "contact",
        size: widget.current.clientWidth < 300 ? "compact" : "normal",
      });
    }
  }

  useEffect(() => () => {
    if (widgetId.current !== null) getTurnstile()?.remove(widgetId.current);
    widgetId.current = null;
  }, []);

  useEffect(() => {
    if (state.status !== "idle" && widgetId.current !== null) {
      getTurnstile()?.reset(widgetId.current);
    }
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
      <form ref={formRef} action={formAction} className={styles.form}>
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
        {siteKey && (
          <>
            <div ref={widget} />
            <Script
              src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
              onReady={renderWidget}
            />
          </>
        )}
        <button className="button button-primary" type="submit" disabled={pending || !siteKey || state.status === "sent"}>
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
