"use client";

import { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

type Field = "name" | "email" | "phone" | "subject" | "message";

type FormState = Record<Field, string>;
type ErrorState = Partial<Record<Field, string>>;

const INITIAL: FormState = { name: "", email: "", phone: "", subject: "", message: "" };

function validate(data: FormState, t: Record<string, string>): ErrorState {
  const errors: ErrorState = {};
  if (!data.name.trim()) errors.name = t.errRequired;
  if (!data.email.trim()) {
    errors.email = t.errRequired;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = t.errEmail;
  }
  if (!data.subject.trim()) errors.subject = t.errRequired;
  if (!data.message.trim()) errors.message = t.errRequired;
  else if (data.message.trim().length < 10) errors.message = t.errMessageMin;
  return errors;
}

type Props = {
  labels: {
    badge: string;
    title: string;
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    send: string;
    successTitle: string;
    successDesc: string;
    errRequired: string;
    errEmail: string;
    errMessageMin: string;
  };
};

export function ContactForm({ labels }: Props) {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<ErrorState>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (field: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(form, labels);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
        <CheckCircle2 className="w-14 h-14 text-[#6BBF00]" />
        <h3 className="font-heading font-bold text-[#1C2B1A] text-xl">{labels.successTitle}</h3>
        <p className="text-gray-500 text-sm max-w-xs">{labels.successDesc}</p>
        <button
          onClick={() => { setForm(INITIAL); setSubmitted(false); }}
          className="mt-2 text-sm font-semibold text-[#6BBF00] hover:underline"
        >
          ← Enviar otro mensaje
        </button>
      </div>
    );
  }

  const inputBase =
    "w-full border rounded-lg px-4 py-2.5 text-sm text-[#1C2B1A] placeholder-gray-400 bg-[#F2F7EE] outline-none transition-colors duration-150 focus:border-[#6BBF00] focus:ring-1 focus:ring-[#6BBF00]/30";
  const inputError = "border-red-400 bg-red-50";
  const inputOk = "border-gray-200";

  return (
    <div>
      <div className="inline-flex items-center gap-1.5 text-[#6BBF00] text-xs font-bold uppercase tracking-widest mb-2">
        <Send className="w-3.5 h-3.5" />
        {labels.badge}
      </div>
      <h2
        className="font-heading font-extrabold text-[#1C2B1A] leading-tight mb-6"
        style={{ fontSize: "clamp(1.5rem, 2.5vw, 2rem)" }}
      >
        {labels.title}
      </h2>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Row 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <input
              type="text"
              placeholder={`${labels.name} *`}
              value={form.name}
              onChange={set("name")}
              className={`${inputBase} ${errors.name ? inputError : inputOk}`}
            />
            {errors.name && <FieldError msg={errors.name} />}
          </div>
          <div>
            <input
              type="email"
              placeholder={`${labels.email} *`}
              value={form.email}
              onChange={set("email")}
              className={`${inputBase} ${errors.email ? inputError : inputOk}`}
            />
            {errors.email && <FieldError msg={errors.email} />}
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <input
              type="tel"
              placeholder={labels.phone}
              value={form.phone}
              onChange={set("phone")}
              className={`${inputBase} ${inputOk}`}
            />
          </div>
          <div>
            <input
              type="text"
              placeholder={`${labels.subject} *`}
              value={form.subject}
              onChange={set("subject")}
              className={`${inputBase} ${errors.subject ? inputError : inputOk}`}
            />
            {errors.subject && <FieldError msg={errors.subject} />}
          </div>
        </div>

        {/* Message */}
        <div>
          <textarea
            rows={5}
            placeholder={`${labels.message} *`}
            value={form.message}
            onChange={set("message")}
            className={`${inputBase} resize-none ${errors.message ? inputError : inputOk}`}
          />
          {errors.message && <FieldError msg={errors.message} />}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 bg-[#6BBF00] hover:bg-[#5aad00] disabled:opacity-60 text-white font-semibold text-sm px-8 py-3 rounded-full transition-colors duration-200 shadow-lg shadow-[#6BBF00]/25"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {labels.send}
        </button>
      </form>
    </div>
  );
}

function FieldError({ msg }: { msg: string }) {
  return (
    <p className="flex items-center gap-1 text-red-500 text-xs mt-1">
      <AlertCircle className="w-3 h-3 shrink-0" />
      {msg}
    </p>
  );
}
