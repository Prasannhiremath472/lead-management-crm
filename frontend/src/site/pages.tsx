import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Award, Briefcase, CalendarCheck, ClipboardCheck, LayoutDashboard, BookOpen } from 'lucide-react';
import { siteConfig, loginUrl } from './siteConfig';
import { CourseCard } from './CourseCard';
import { EnquiryForm } from './EnquiryForm';
import { useCourses } from './useCourses';

function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | ${siteConfig.name}` : `${siteConfig.name} - ${siteConfig.tagline}`;
  }, [title]);
}

const Section: React.FC<{ title?: string; intro?: string; tone?: 'plain' | 'muted'; children: React.ReactNode }> = ({
  title,
  intro,
  tone = 'plain',
  children,
}) => (
  <section className={tone === 'muted' ? 'bg-background' : 'bg-white'}>
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
      {title && (
        <div className="mb-8 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">{title}</h2>
          {intro && <p className="mt-2 text-base text-text-secondary">{intro}</p>}
        </div>
      )}
      {children}
    </div>
  </section>
);

const FEATURES = [
  { icon: BookOpen, title: 'Structured courses', text: 'Every course is organised into modules and lessons, so you always know what comes next.' },
  { icon: CalendarCheck, title: 'Scheduled batches', text: 'Learn in a batch with a fixed timetable and trainers who track your attendance and progress.' },
  { icon: ClipboardCheck, title: 'Assignments & exams', text: 'Practice through assignments and examinations with results you can see in your portal.' },
  { icon: Award, title: 'Verified certificates', text: 'Complete your course and receive a certificate issued and recorded by the institute.' },
  { icon: Briefcase, title: 'Placement support', text: 'Build your resume and apply to openings shared by our placement team.' },
  { icon: LayoutDashboard, title: 'Your student portal', text: 'Courses, fees, receipts, documents and notifications in one place, on any device.' },
];

const STEPS = [
  { title: 'Send an enquiry', text: 'Tell us what you want to learn using the form on this site.' },
  { title: 'Talk to a counsellor', text: 'We call you back, understand your goals and suggest the right course.' },
  { title: 'Complete admission', text: 'Submit your documents and pay the admission fee to confirm your seat.' },
  { title: 'Start learning', text: 'Get your student login and join your batch.' },
];

export const HomePage: React.FC = () => {
  usePageTitle();
  const { courses, loading } = useCourses();
  const featured = courses.slice(0, 6);

  return (
    <>
      <section className="bg-primary-subtle">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">{siteConfig.name}</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl md:text-5xl">
              {siteConfig.tagline} for your next step.
            </h1>
            <p className="mt-4 text-base text-text-secondary sm:text-lg">
              Learn with trainers, structured batches and a student portal that keeps your classes, fees and certificates in one place.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/contact" className="rounded-lg bg-primary px-6 py-3 text-center text-sm font-semibold text-white hover:bg-primary-hover">
                Enquire now
              </Link>
              <Link
                to="/courses"
                className="rounded-lg border border-border-strong bg-white px-6 py-3 text-center text-sm font-semibold text-text-primary hover:border-primary hover:text-primary"
              >
                Explore courses
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Section title="Why learn with us" intro="What you get when you join a batch.">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-card border border-border bg-white p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-3 text-base font-semibold text-text-primary">{title}</h3>
              <p className="mt-1 text-sm text-text-secondary">{text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {(loading || featured.length > 0) && (
        <Section tone="muted" title="Our courses" intro="Pick a course and talk to a counsellor about the next batch.">
          {loading ? (
            <p className="text-sm text-text-secondary" role="status">
              Loading courses…
            </p>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((c) => (
                  <CourseCard key={c.id} course={c} />
                ))}
              </div>
              {courses.length > featured.length && (
                <div className="mt-6">
                  <Link to="/courses" className="text-sm font-semibold text-primary hover:text-primary-hover">
                    View all courses →
                  </Link>
                </div>
              )}
            </>
          )}
        </Section>
      )}

      <Section title="How admission works">
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-card border border-border bg-white p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-3 text-base font-semibold text-text-primary">{s.title}</h3>
              <p className="mt-1 text-sm text-text-secondary">{s.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <section className="bg-primary">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">Ready to start?</h2>
            <p className="mt-1 text-sm text-white/85">Leave your number and we will call you back.</p>
          </div>
          <Link to="/contact" className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary hover:bg-primary-subtle">
            Request a call back
          </Link>
        </div>
      </section>
    </>
  );
};

export const CoursesPage: React.FC = () => {
  usePageTitle('Courses');
  const { courses, loading, failed } = useCourses();

  return (
    <Section title="Courses" intro="Choose a course to enquire about the next batch.">
      {loading && (
        <p className="text-sm text-text-secondary" role="status">
          Loading courses…
        </p>
      )}
      {!loading && failed && (
        <p className="rounded-lg bg-warning-subtle px-4 py-3 text-sm text-text-primary">
          We could not load the course list right now. Please try again shortly or{' '}
          <Link to="/contact" className="font-semibold text-primary">
            send us an enquiry
          </Link>
          .
        </p>
      )}
      {!loading && !failed && courses.length === 0 && (
        <p className="rounded-lg border border-border bg-white px-4 py-6 text-sm text-text-secondary">
          Our course list is being updated.{' '}
          <Link to="/contact" className="font-semibold text-primary">
            Contact us
          </Link>{' '}
          to know what is available.
        </p>
      )}
      {courses.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      )}
    </Section>
  );
};

export const AboutPage: React.FC = () => {
  usePageTitle('About');
  return (
    <>
      <Section title={`About ${siteConfig.name}`}>
        <div className="max-w-2xl space-y-4 text-base text-text-secondary">
          <p>
            {siteConfig.name} offers career-focused training delivered through structured courses and scheduled batches. Our aim is simple: help
            students build skills they can use at work.
          </p>
          <p>
            From your first enquiry to your certificate, everything is managed in one system. Counsellors guide you through admission, trainers
            track attendance, assignments and examinations, and you can follow your progress, fees and documents from your own student portal.
          </p>
        </div>
      </Section>
      <Section tone="muted">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-text-primary">Already a student?</h2>
            <p className="mt-1 text-sm text-text-secondary">Sign in to see your courses, fees, certificates and notifications.</p>
          </div>
          <a href={loginUrl} className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-hover">
            Student login
          </a>
        </div>
      </Section>
    </>
  );
};

export const ContactPage: React.FC = () => {
  usePageTitle('Contact');
  const [params] = useSearchParams();
  const course = params.get('course') || '';

  return (
    <Section title="Talk to us" intro="Send an enquiry and a counsellor will get back to you.">
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <EnquiryForm defaultCourseId={course} />
        </div>
        <aside className="space-y-4 text-sm text-text-secondary lg:col-span-2">
          <h3 className="text-base font-semibold text-text-primary">Contact details</h3>
          {siteConfig.phone && (
            <p>
              Phone:{' '}
              <a className="font-medium text-text-primary hover:text-primary" href={`tel:${siteConfig.phone.replace(/\s/g, '')}`}>
                {siteConfig.phone}
              </a>
            </p>
          )}
          {siteConfig.email && (
            <p>
              E-mail:{' '}
              <a className="break-all font-medium text-text-primary hover:text-primary" href={`mailto:${siteConfig.email}`}>
                {siteConfig.email}
              </a>
            </p>
          )}
          {siteConfig.address && <p>Address: {siteConfig.address}</p>}
          {!siteConfig.phone && !siteConfig.email && !siteConfig.address && <p>Use the form and we will contact you.</p>}
        </aside>
      </div>
    </Section>
  );
};

export const NotFoundPage: React.FC = () => {
  usePageTitle('Page not found');
  return (
    <Section>
      <div className="py-8 text-center">
        <h1 className="text-2xl font-bold text-text-primary">Page not found</h1>
        <p className="mt-2 text-sm text-text-secondary">The page you are looking for does not exist.</p>
        <Link to="/" className="mt-6 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover">
          Back to home
        </Link>
      </div>
    </Section>
  );
};
