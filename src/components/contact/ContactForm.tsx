"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import { checkContactMessage, type ContactState } from "@/app/contact/actions";
import { BRANCHES, CONTACT } from "@/data/site";
import {
  CONTACT_TOPICS,
  EMPTY_CONTACT,
  MESSAGE_LIMITS,
  topicLabel,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "@/lib/contact";
import styles from "./ContactForm.module.css";

const INITIAL_STATE: ContactState = { status: "idle" };
const FIELD_ORDER: ContactField[] = ["name", "email", "topic", "branch", "message"];

const composeEmail = (values: ContactValues) => {
  const branch = BRANCHES.find((b) => b.slug === values.branch);
  const subject = `${topicLabel(values.topic)}${branch ? ` (${branch.name})` : ""}`;
  const body = `${values.message}\n\n${values.name}\n${values.email}`;
  return { subject, body, href: `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
};

export const ContactForm = () => {
  const [state, formAction, pending] = useActionState(checkContactMessage, INITIAL_STATE);
  const [values, setValues] = useState<ContactValues>(EMPTY_CONTACT);
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const clientErrors = validateContact(values);
  const serverErrors: ContactErrors = state.status === "invalid" ? state.errors : {};
  const errorFor = (field: ContactField) => (touched[field] ? (clientErrors[field] ?? serverErrors[field]) : undefined);

  const update = (field: ContactField, value: string) => setValues((current) => ({ ...current, [field]: value }));
  const touch = (field: ContactField) => setTouched((current) => ({ ...current, [field]: true }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    setTouched({ name: true, email: true, topic: true, branch: true, message: true });
    const firstInvalid = FIELD_ORDER.find((field) => clientErrors[field]);
    if (firstInvalid) {
      event.preventDefault();
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    setEditing(false);
    setCopied(false);
  };

  if (state.status === "checked" && !editing) {
    const email = composeEmail(state.values);
    return (
      <div className={styles.checked} role="status">
        <p className={styles.checkedTitle}>Your message is ready, {state.values.name.split(" ")[0]}.</p>
        <p>
          This website isn&apos;t connected to our inbox yet, so nothing has been sent. Open it in your email app and it
          will go straight to {CONTACT.email}, or copy it and send it however you like.
        </p>
        <div className={styles.checkedActions}>
          <a href={email.href} className="btn btn-lg">
            Open in my email app
          </a>
          <button
            type="button"
            className="btn btn-ghost btn-lg"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(`${email.subject}\n\n${email.body}`);
                setCopied(true);
              } catch {
                setCopied(false);
              }
            }}
          >
            {copied ? "Copied" : "Copy message"}
          </button>
          <button type="button" className={styles.edit} onClick={() => setEditing(true)}>
            Edit message
          </button>
        </div>
      </div>
    );
  }

  const field = (name: ContactField) => {
    const error = errorFor(name);
    return {
      id: `contact-${name}`,
      name,
      value: values[name],
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `contact-${name}-error` : undefined,
      onBlur: () => touch(name),
    };
  };

  const errorText = (name: ContactField) => {
    const error = errorFor(name);
    return error ? (
      <p id={`contact-${name}-error`} className={styles.error}>
        {error}
      </p>
    ) : null;
  };

  return (
    <form ref={formRef} action={formAction} onSubmit={handleSubmit} noValidate className={styles.form}>
      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="contact-name">Your name</label>
          <input {...field("name")} type="text" autoComplete="name" onChange={(e) => update("name", e.target.value)} />
          {errorText("name")}
        </div>
        <div className={styles.field}>
          <label htmlFor="contact-email">Email</label>
          <input
            {...field("email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            onChange={(e) => update("email", e.target.value)}
          />
          {errorText("email")}
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="contact-topic">What&apos;s it about?</label>
          <select {...field("topic")} onChange={(e) => update("topic", e.target.value)}>
            <option value="" disabled>
              Choose one
            </option>
            {CONTACT_TOPICS.map((topic) => (
              <option key={topic.value} value={topic.value}>
                {topic.label}
              </option>
            ))}
          </select>
          {errorText("topic")}
        </div>
        <div className={styles.field}>
          <label htmlFor="contact-branch">
            Which shop? <span className={styles.optional}>Optional</span>
          </label>
          <select {...field("branch")} onChange={(e) => update("branch", e.target.value)}>
            <option value="">Not about a shop</option>
            {BRANCHES.map((branch) => (
              <option key={branch.slug} value={branch.slug}>
                {branch.name}
              </option>
            ))}
          </select>
          {errorText("branch")}
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="contact-message">Message</label>
        <textarea {...field("message")} rows={6} maxLength={MESSAGE_LIMITS.max} onChange={(e) => update("message", e.target.value)} />
        <div className={styles.messageMeta}>
          {errorText("message")}
          <span className={`${styles.count} tabular`}>
            {values.message.trim().length} / {MESSAGE_LIMITS.max}
          </span>
        </div>
      </div>

      <div className={styles.submitRow}>
        <button type="submit" className="btn btn-lg" disabled={pending}>
          {pending ? "Checking…" : "Check my message"}
        </button>
        <p className={styles.note}>
          We&apos;ll check it here, then you send it from your own email app. Nothing is stored on this site.
        </p>
      </div>
    </form>
  );
};
