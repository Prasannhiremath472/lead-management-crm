import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { SiteLayout } from './SiteLayout';
import { AboutPage, ContactPage, CoursesPage, HomePage, NotFoundPage } from './pages';

const SiteRoutes: React.FC = () => (
  <Routes>
    <Route element={<SiteLayout />}>
      <Route index element={<HomePage />} />
      <Route path="courses" element={<CoursesPage />} />
      <Route path="about" element={<AboutPage />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
);

export default SiteRoutes;
