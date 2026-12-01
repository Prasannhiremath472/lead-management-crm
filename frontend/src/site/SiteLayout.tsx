import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { GraduationCap, Mail, MapPin, Menu, Phone, X } from 'lucide-react';
import { loginUrl, siteConfig } from './siteConfig';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/courses', label: 'Courses' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'text-primary' : 'text-text-primary hover:text-primary'
  }`;

export const SiteLayout: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile menu and start each page at the top.
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-border bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2" aria-label={`${siteConfig.name} home`}>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <GraduationCap className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-base font-bold tracking-tight text-text-primary">{siteConfig.name}</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
                {item.label}
              </NavLink>
            ))}
            <a
              href={loginUrl}
              className="ml-2 rounded-lg border border-border-strong px-4 py-2 text-sm font-medium text-text-primary hover:border-primary hover:text-primary"
            >
              Student login
            </a>
            <Link
              to="/contact"
              className="ml-1 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Enquire now
            </Link>
          </nav>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-text-primary hover:bg-background md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <nav id="mobile-nav" className="border-t border-border bg-white px-4 py-3 md:hidden" aria-label="Mobile">
            <ul className="flex flex-col gap-1">
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `block rounded-md px-3 py-3 text-base font-medium ${
                        isActive ? 'bg-primary-subtle text-primary' : 'text-text-primary'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
              <li className="mt-2 grid grid-cols-2 gap-2">
                <a
                  href={loginUrl}
                  className="rounded-lg border border-border-strong px-4 py-3 text-center text-sm font-medium text-text-primary"
                >
                  Student login
                </a>
                <Link to="/contact" className="rounded-lg bg-primary px-4 py-3 text-center text-sm font-semibold text-white">
                  Enquire now
                </Link>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
          <div>
            <p className="text-base font-bold text-text-primary">{siteConfig.name}</p>
            <p className="mt-2 max-w-xs text-sm text-text-secondary">{siteConfig.tagline}.</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">Explore</p>
            <ul className="mt-3 space-y-2 text-sm">
              {NAV.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-text-secondary hover:text-primary">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href={loginUrl} className="text-text-secondary hover:text-primary">
                  Student &amp; staff login
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">Contact</p>
            <ul className="mt-3 space-y-2 text-sm text-text-secondary">
              {siteConfig.phone && (
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <a href={`tel:${siteConfig.phone.replace(/\s/g, '')}`} className="hover:text-primary">
                    {siteConfig.phone}
                  </a>
                </li>
              )}
              {siteConfig.email && (
                <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <a href={`mailto:${siteConfig.email}`} className="break-all hover:text-primary">
                    {siteConfig.email}
                  </a>
                </li>
              )}
              {siteConfig.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <span>{siteConfig.address}</span>
                </li>
              )}
              {!siteConfig.phone && !siteConfig.email && !siteConfig.address && (
                <li>
                  <Link to="/contact" className="hover:text-primary">
                    Send us an enquiry
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>
        <div className="border-t border-border py-4 text-center text-xs text-text-secondary">
          © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
