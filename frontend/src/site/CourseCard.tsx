import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { PublicCourse } from './publicApi';

export const CourseCard: React.FC<{ course: PublicCourse }> = ({ course }) => (
  <article className="flex h-full flex-col rounded-card border border-border bg-white p-5">
    {course.category && (
      <span className="w-fit rounded-md bg-primary-subtle px-2 py-0.5 text-xs font-medium text-primary">{course.category}</span>
    )}
    <h3 className="mt-3 text-lg font-semibold text-text-primary">{course.title}</h3>
    {course.description && <p className="mt-2 line-clamp-3 text-sm text-text-secondary">{course.description}</p>}
    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
      {course.durationWeeks ? (
        <span className="inline-flex items-center gap-1.5 text-sm text-text-secondary">
          <Clock className="h-4 w-4" aria-hidden />
          {course.durationWeeks} weeks
        </span>
      ) : (
        <span />
      )}
      <Link
        to={`/contact?course=${encodeURIComponent(course.id)}`}
        className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-hover"
      >
        Enquire <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  </article>
);
