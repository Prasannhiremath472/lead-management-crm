import React, { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { ApiError } from '../services/api';
import { submitEnquiry } from './publicApi';
import { useCourses } from './useCourses';

const inputClass =
  'block w-full rounded-lg border border-border-strong bg-white px-3 py-2.5 text-base text-text-primary placeholder:text-text-secondary/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm';

const Field: React.FC<{ id: string; label: string; required?: boolean; error?: string; children: React.ReactNode }> = ({
  id,
  label,
  required,
  error,
  children,
}) => (
  <div>
    <label htmlFor={id} className="mb-1 block text-sm font-medium text-text-primary">
      {label}
      {required && <span className="text-danger"> *</span>}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="mt-1 text-xs text-danger">
        {error}
      </p>
    )}
  </div>
);

export const EnquiryForm: React.FC<{ defaultCourseId?: string }> = ({ defaultCourseId = '' }) => {
  const { courses } = useCourses();
  const [values, setValues] = useState({ name: '', phone: '', email: '', courseId: defaultCourseId, message: '', website: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    // Quick client-side checks for a better experience; the server validates again.
    const next: Record<string, string> = {};
    if (values.name.trim().length < 2) next.name = 'Please enter your name';
    if (!/^[0-9+()\-\s]{7,20}$/.test(values.phone.trim())) next.phone = 'Please enter a valid phone number';
    if (values.email.trim() && !/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = 'Please enter a valid e-mail address';
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await submitEnquiry({
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email.trim() || undefined,
        courseId: values.courseId || undefined,
        message: values.message.trim() || undefined,
        website: values.website,
      });
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError && err.details?.length) {
        setErrors(Object.fromEntries(err.details.map((d) => [d.field, d.message])));
      } else {
        setFormError(
          err instanceof ApiError && err.status !== 0
            ? err.message
            : 'We could not send your enquiry right now. Please check your connection and try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-card border border-border bg-white p-6 text-center sm:p-8" role="status">
        <CheckCircle2 className="mx-auto h-10 w-10 text-success" aria-hidden />
        <h3 className="mt-3 text-lg font-semibold text-text-primary">Thank you, we have your enquiry</h3>
        <p className="mt-1 text-sm text-text-secondary">One of our counsellors will contact you shortly.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-card border border-border bg-white p-5 sm:p-6">
      <Field id="enq-name" label="Full name" required error={errors.name}>
        <input
          id="enq-name"
          className={inputClass}
          value={values.name}
          onChange={set('name')}
          autoComplete="name"
          maxLength={200}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? 'enq-name-error' : undefined}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="enq-phone" label="Phone" required error={errors.phone}>
          <input
            id="enq-phone"
            type="tel"
            inputMode="tel"
            className={inputClass}
            value={values.phone}
            onChange={set('phone')}
            autoComplete="tel"
            maxLength={20}
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'enq-phone-error' : undefined}
          />
        </Field>
        <Field id="enq-email" label="E-mail (optional)" error={errors.email}>
          <input
            id="enq-email"
            type="email"
            className={inputClass}
            value={values.email}
            onChange={set('email')}
            autoComplete="email"
            maxLength={255}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'enq-email-error' : undefined}
          />
        </Field>
      </div>
      {courses.length > 0 && (
        <Field id="enq-course" label="Course you are interested in (optional)">
          <select id="enq-course" className={inputClass} value={values.courseId} onChange={set('courseId')}>
            <option value="">Not sure yet</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field id="enq-message" label="Message (optional)" error={errors.message}>
        <textarea id="enq-message" rows={3} className={inputClass} value={values.message} onChange={set('message')} maxLength={1000} />
      </Field>

      {/* Honeypot: hidden from people and assistive technology, bots tend to fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="enq-website">Website</label>
        <input id="enq-website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
      </div>

      {formError && (
        <p className="rounded-lg bg-danger-subtle px-3 py-2 text-sm text-danger" role="alert">
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {submitting ? 'Sending…' : 'Request a call back'}
      </button>
      <p className="text-center text-xs text-text-secondary">We only use your details to respond to this enquiry.</p>
    </form>
  );
};
