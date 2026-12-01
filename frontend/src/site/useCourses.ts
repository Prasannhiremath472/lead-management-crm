import { useEffect, useState } from 'react';
import { fetchPublicCourses, PublicCourse } from './publicApi';

// Courses are fetched once per page load and shared between the pages that need them.
let cache: PublicCourse[] | null = null;
let inflight: Promise<PublicCourse[]> | null = null;

function load(): Promise<PublicCourse[]> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetchPublicCourses()
      .then((rows) => (cache = rows))
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export function useCourses() {
  const [courses, setCourses] = useState<PublicCourse[]>(cache ?? []);
  const [loading, setLoading] = useState(!cache);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (cache) return;
    let cancelled = false;
    load()
      .then((rows) => !cancelled && setCourses(rows))
      .catch(() => !cancelled && setFailed(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  return { courses, loading, failed };
}
