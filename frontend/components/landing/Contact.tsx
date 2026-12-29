"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, MessageSquare, ArrowRight, CheckCircle2 } from "lucide-react";

export function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    toast.success("Request received. Our team will reach out shortly.");
  };

  return (
    <section
      id="contact"
      className="py-24 bg-snow-200 dark:bg-espresso-950 border-b border-snow-400 dark:border-espresso-800"
    >
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="bg-espresso-900 dark:bg-espresso-900 rounded-sm border border-espresso-800 dark:border-espresso-700 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Content */}
            <div className="lg:col-span-6 p-10 md:p-14 text-snow-100 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wider text-brown-300 mb-3">
                Get In Touch
              </p>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-5 leading-tight text-snow-50 text-balance">
                Ready to standardize your agency operations?
              </h2>
              <p className="text-snow-300 text-base mb-8 max-w-md leading-relaxed">
                Speak with our team about onboarding multi-tenant workspaces, developer teams, and client billing workflows.
              </p>
              <div className="space-y-3.5 text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xs bg-brown-900 border border-brown-700 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-brown-300" />
                  </div>
                  <span className="text-snow-200 font-medium">Direct sales onboarding</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xs bg-brown-900 border border-brown-700 flex items-center justify-center">
                    <Mail className="w-4 h-4 text-brown-300" />
                  </div>
                  <span className="text-snow-200 font-medium">support@sevior.app</span>
                </div>
              </div>
            </div>

            {/* Right Form */}
            <div className="lg:col-span-6 p-10 md:p-14 bg-snow-50 dark:bg-espresso-950 border-t lg:border-t-0 lg:border-l border-espresso-800 dark:border-espresso-700">
              <h3 className="text-xl font-bold text-espresso-900 dark:text-snow-100 mb-6">
                Request a Demo
              </h3>

              {submitted ? (
                <div className="rounded-sm border border-brown-300 bg-brown-50 dark:bg-brown-950/60 dark:border-brown-800 p-6 space-y-3">
                  <div className="flex items-center gap-2.5 text-brown-700 dark:text-brown-300 font-semibold">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Demo request recorded</span>
                  </div>
                  <p className="text-sm text-espresso-700 dark:text-snow-200">
                    Thank you, {name || "team"}. We will contact {email || "your email"} regarding {company || "your agency"}.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setEmail("");
                      setCompany("");
                    }}
                    className="rounded-sm border-brown-600 text-brown-700 dark:text-brown-300 hover:bg-brown-100 dark:hover:bg-brown-900"
                  >
                    Submit Another Request
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-espresso-800 dark:text-snow-200 mb-1.5"
                    >
                      Full Name
                    </label>
                    <Input
                      id="contact-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Raka Pratama"
                      required
                      className="rounded-sm bg-snow-100 dark:bg-espresso-900 border-snow-400 dark:border-espresso-700 text-espresso-900 dark:text-snow-100 focus-visible:ring-brown-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-espresso-800 dark:text-snow-200 mb-1.5"
                    >
                      Work Email
                    </label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="raka@agency.com"
                      required
                      className="rounded-sm bg-snow-100 dark:bg-espresso-900 border-snow-400 dark:border-espresso-700 text-espresso-900 dark:text-snow-100 focus-visible:ring-brown-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-sm font-medium text-espresso-800 dark:text-snow-200 mb-1.5"
                    >
                      Agency Name
                    </label>
                    <Input
                      id="contact-company"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Northstar Digital Labs"
                      required
                      className="rounded-sm bg-snow-100 dark:bg-espresso-900 border-snow-400 dark:border-espresso-700 text-espresso-900 dark:text-snow-100 focus-visible:ring-brown-600"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full h-11 bg-brown-600 hover:bg-brown-700 text-snow-50 rounded-sm font-semibold text-sm mt-2 flex items-center justify-center border border-brown-700"
                  >
                    Submit Request
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              )}

              <p className="text-xs text-espresso-500 dark:text-espresso-400 mt-5">
                By submitting this form, you agree to our Privacy Policy and Terms of Service.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
