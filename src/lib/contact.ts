import { BRANCHES } from "@/data/site";

/** Shared by the form (instant feedback) and the Server Action (the real check) */

export const CONTACT_TOPICS = [
  { value: "order", label: "An order I placed" },
  { value: "feedback", label: "Feedback on the food" },
  { value: "events", label: "Catering or a big order" },
  { value: "jobs", label: "Working at OOZE" },
  { value: "other", label: "Something else" },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]["value"];

export type ContactValues = {
  name: string;
  email: string;
  topic: string;
  branch: string;
  message: string;
};

export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const MESSAGE_LIMITS = { min: 20, max: 1200 };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const EMPTY_CONTACT: ContactValues = { name: "", email: "", topic: "", branch: "", message: "" };

export const readContactForm = (formData: FormData): ContactValues => {
  const text = (field: ContactField) => {
    const value = formData.get(field);
    return typeof value === "string" ? value.trim() : "";
  };
  return { name: text("name"), email: text("email"), topic: text("topic"), branch: text("branch"), message: text("message") };
};

export const validateContact = (values: ContactValues): ContactErrors => {
  const errors: ContactErrors = {};
  if (values.name.length < 2) errors.name = "Add your name so we know who to reply to.";
  else if (values.name.length > 80) errors.name = "Keep your name under 80 characters.";

  if (!values.email) errors.email = "Add an email address for the reply.";
  else if (!EMAIL_PATTERN.test(values.email)) errors.email = "That email address looks incomplete, for example name@example.com.";

  if (!CONTACT_TOPICS.some((topic) => topic.value === values.topic)) errors.topic = "Pick what your message is about.";

  if (values.branch && !BRANCHES.some((branch) => branch.slug === values.branch)) errors.branch = "Pick one of our four shops, or leave it blank.";

  if (values.message.length < MESSAGE_LIMITS.min)
    errors.message = `Tell us a little more: at least ${MESSAGE_LIMITS.min} characters.`;
  else if (values.message.length > MESSAGE_LIMITS.max)
    errors.message = `Keep it under ${MESSAGE_LIMITS.max} characters.`;

  return errors;
};

export const topicLabel = (value: string) => CONTACT_TOPICS.find((topic) => topic.value === value)?.label ?? value;
