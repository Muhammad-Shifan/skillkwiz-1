'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'About Us', href: '/about' },
  { name: 'Services', href: '/services' },
  { name: 'Blog', href: '/blog' },
];

export default function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full h-24 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto h-full px-6 md:px-10 flex items-center justify-between">
        <Link href="/" className="flex items-center" onClick={() => setIsMenuOpen(false)}>
          <img
            src="/logo.svg"
            alt="SkillKwiz Logo"
            className="h-12 sm:h-14 w-auto object-contain"
          />
        </Link>

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-10">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-base transition-colors duration-200 ${isActive
                    ? 'font-semibold text-[#1E88E5] hover:text-[#6A286E]'
                    : 'font-medium text-[#1E293B] hover:text-[#6A286E]'
                  }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav-menu"
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-gray-800 hover:text-[#5b2c5e] hover:bg-gray-100 transition-colors cursor-pointer text-2xl leading-none"
        >
          {isMenuOpen ? '✕' : '☰'}
        </button>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="md:hidden absolute top-24 left-0 right-0 w-full bg-white border-b border-gray-200 shadow-lg py-5 px-6 flex flex-col items-center gap-4"
        >
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className={`w-full text-center py-2 text-base rounded-md transition-colors duration-200 ${isActive
                    ? 'font-semibold text-[#1E88E5] bg-[#1E88E5]/10 hover:text-[#6A286E]'
                    : 'font-medium text-[#1E293B] hover:text-[#6A286E] hover:bg-gray-50'
                  }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
