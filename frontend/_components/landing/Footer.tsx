import Link from "next/link";
import { Twitter, Linkedin, Github } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-ivory-100 dark:bg-charcoal-950 pt-16 pb-10">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-14">
          {/* Brand Info */}
          <div className="md:col-span-1">
            <Link
              href="/"
              className="text-xl font-extrabold tracking-tight text-charcoal-900 dark:text-ivory-100 inline-block mb-3"
            >
              Sevior<span className="text-forest-600">.</span>
            </Link>
            <p className="text-charcoal-600 dark:text-charcoal-400 text-sm mb-5 leading-relaxed">
              Multi-tenant management platform built for modern development agencies.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#contact"
                aria-label="Twitter"
                className="w-8 h-8 rounded-xs border border-ivory-400 dark:border-charcoal-700 flex items-center justify-center text-charcoal-600 hover:text-forest-600 hover:border-forest-600 dark:text-charcoal-400 dark:hover:text-forest-400 transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#contact"
                aria-label="LinkedIn"
                className="w-8 h-8 rounded-xs border border-ivory-400 dark:border-charcoal-700 flex items-center justify-center text-charcoal-600 hover:text-forest-600 hover:border-forest-600 dark:text-charcoal-400 dark:hover:text-forest-400 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="#contact"
                aria-label="GitHub"
                className="w-8 h-8 rounded-xs border border-ivory-400 dark:border-charcoal-700 flex items-center justify-center text-charcoal-600 hover:text-forest-600 hover:border-forest-600 dark:text-charcoal-400 dark:hover:text-forest-400 transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-bold text-sm text-charcoal-900 dark:text-ivory-100 mb-4">Product</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#services" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">Capabilities</a></li>
              <li><a href="#agencies" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">Agency Directory</a></li>
              <li><a href="#pricing" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">Pricing</a></li>
              <li><a href="#testimonials" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">Testimonials</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-bold text-sm text-charcoal-900 dark:text-ivory-100 mb-4">Company</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#about" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">About</a></li>
              <li><a href="#contact" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">Contact</a></li>
              <li><Link href="/login" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">Sign In</Link></li>
              <li><Link href="/register" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">Register</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-bold text-sm text-charcoal-900 dark:text-ivory-100 mb-4">Legal</h4>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#contact" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">Terms of Service</a></li>
              <li><a href="#contact" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">Privacy Policy</a></li>
              <li><a href="#contact" className="text-charcoal-600 dark:text-charcoal-400 hover:text-forest-600 dark:hover:text-forest-300 transition-colors">Security</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-ivory-400 dark:border-charcoal-800 pt-7 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-charcoal-500 dark:text-charcoal-400">
          <p>&copy; {currentYear} Sevior. All rights reserved.</p>
          <p>Multi-tenant SaaS for software agencies</p>
        </div>
      </div>
    </footer>
  );
}
