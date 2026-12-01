import { api } from '../services/api';

export interface PublicCourse {
  id: string;
  title: string;
  code: string;
  category: string | null;
  description: string | null;
  durationWeeks: number | null;
  thumbnailUrl: string | null;
  syllabusUrl: string | null;
}

export interface EnquiryInput {
  name: string;
  phone: string;
  email?: string;
  courseId?: string;
  message?: string;
  /** Honeypot - must stay empty. */
  website?: string;
}

export const fetchPublicCourses = () => api<PublicCourse[]>('GET', '/public/courses');

export const submitEnquiry = (input: EnquiryInput) => api<{ received: boolean }>('POST', '/public/enquiries', input);
