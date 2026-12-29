"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/_components/ui/button";
import { Menu, X } from "lucide-react";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "About", href: "#about" },
    { name: "Services", href: "#services" },
    { name: "Agencies", href: "#agencies" },
    { name: "Testimonials", href: "#testimonials" },
    { name: "Pricing", href: "#pricing" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        scrolled
          ? "bg-ivory-100/95 dark:bg-charcoal-950/95 backdrop-blur-sm border-b border-ivory-400 dark:border-charcoal-800 py-3.5"
          : "bg-ivory-200/80 dark:bg-charcoal-950/80 backdrop-blur-sm border-b border-transparent py-4"
      }`}
    >
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            href="/"
            className="text-xl font-extrabold tracking-tight text-charcoal-900 dark:text-ivory-100 whitespace-nowrap shrink-0"
          >
            Sevior<span className="text-forest-600">.</span>
          </Link>

          {/* Zone 2: Primary Navigation Links */}
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-charcoal-600 hover:text-forest-600 dark:text-charcoal-300 dark:hover:text-forest-300 transition-colors whitespace-nowrap shrink-0"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Zone 3: Auth Actions */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link
              href="/login"
              className="text-sm font-medium text-charcoal-700 hover:text-forest-600 dark:text-ivory-200 dark:hover:text-forest-300 px-3 py-2 transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </Link>
            <Link href="/register">
              <Button className="bg-forest-600 hover:bg-forest-700 text-ivory-50 rounded-sm px-5 h-9 text-sm font-semibold whitespace-nowrap shrink-0 border border-forest-700">
                Get Started
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden text-charcoal-900 dark:text-ivory-100 p-2 rounded-sm border border-ivory-400 dark:border-charcoal-700"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-ivory-50 dark:bg-charcoal-900 border-b border-ivory-400 dark:border-charcoal-700 py-4 px-6 flex flex-col gap-3">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-charcoal-900 dark:text-ivory-100 block py-2 border-b border-ivory-300 dark:border-charcoal-800"
            >
              {link.name}
            </a>
          ))}
          <div className="flex flex-col gap-2.5 pt-3">
            <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button
                variant="outline"
                className="w-full justify-center rounded-sm border-ivory-400 bg-ivory-100 text-charcoal-900 hover:bg-ivory-200 dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-ivory-100"
              >
                Sign In
              </Button>
            </Link>
            <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
              <Button className="w-full justify-center rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
