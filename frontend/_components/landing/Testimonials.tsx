import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Jenkins",
    role: "CEO at Nexus Digital",
    content: "Sevior completely transformed how we manage our client projects. The multi-tenant architecture means we never cross-contaminate data.",
    rating: 5,
    avatar: "S",
  },
  {
    name: "David Chen",
    role: "Lead Developer",
    content: "Finally, a platform that doesn't get in the way of writing code. Automated invoicing alone saved us 20 hours a week of administrative headache.",
    rating: 5,
    avatar: "D",
  },
  {
    name: "Elena Rodriguez",
    role: "Operations Manager",
    content: "The role-based access control is exact. I can give our junior devs the permissions they need without exposing sensitive financial data.",
    rating: 5,
    avatar: "E",
  },
  {
    name: "Marcus Thorne",
    role: "Founder, Thorne Creative",
    content: "The analytics dashboard gave us insights into our project profitability that we were completely blind to before using Sevior.",
    rating: 5,
    avatar: "M",
  },
  {
    name: "Aisha Patel",
    role: "Client Success Lead",
    content: "Onboarding new agencies used to take days. Now it takes minutes. Our team training time dropped dramatically.",
    rating: 5,
    avatar: "A",
  },
  {
    name: "James Wilson",
    role: "CTO, Elevate Tech",
    content: "Scaling our agency meant dealing with disjointed tools. Sevior brought everything under one disciplined roof.",
    rating: 5,
    avatar: "J",
  },
];

export function Testimonials() {
  return (
    <section
      id="testimonials"
      className="py-24 bg-ivory-200 dark:bg-charcoal-950 border-b border-ivory-400 dark:border-charcoal-800"
    >
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold tracking-wider text-forest-700 dark:text-forest-300 mb-3">
            Testimonials
          </p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-charcoal-900 dark:text-ivory-100 mb-4 text-balance">
            Trusted by modern agencies.
          </h2>
          <p className="text-charcoal-600 dark:text-charcoal-300 text-base md:text-lg leading-relaxed">
            What agency owners, lead developers, and operations teams report after moving their delivery workflow to Sevior.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {testimonials.map((testimonial, idx) => {
            const isFeatured = idx === testimonials.length - 1;

            if (isFeatured) {
              return (
                <div
                  key={testimonial.name}
                  className="relative bg-charcoal-900 dark:bg-forest-900 rounded-sm p-7 border border-charcoal-800 dark:border-forest-700 flex flex-col justify-between overflow-hidden"
                >
                  <Quote className="w-6 h-6 text-forest-400 mb-5" />
                  <div className="flex-1">
                    <div className="flex gap-1 mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-ivory-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-ivory-100 mb-8 leading-relaxed text-sm md:text-base">
                      &ldquo;{testimonial.content}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-3.5 pt-5 border-t border-charcoal-700 dark:border-forest-800">
                    <div className="w-10 h-10 rounded-xs bg-forest-600 text-ivory-50 flex items-center justify-center font-bold text-sm shrink-0">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <h3 className="font-bold text-ivory-50 text-sm">{testimonial.name}</h3>
                      <p className="text-xs text-ivory-300">{testimonial.role}</p>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={testimonial.name}
                className="bg-ivory-50 dark:bg-charcoal-900 rounded-sm p-7 border border-ivory-400 dark:border-charcoal-700 flex flex-col justify-between"
              >
                <div className="flex-1">
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-forest-600 dark:text-forest-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-charcoal-700 dark:text-ivory-200 mb-8 leading-relaxed text-sm md:text-base">
                    &ldquo;{testimonial.content}&rdquo;
                  </p>
                </div>
                <div className="flex items-center gap-3.5 pt-5 border-t border-ivory-300 dark:border-charcoal-800">
                  <div className="w-10 h-10 rounded-xs bg-forest-100 dark:bg-forest-900/60 border border-forest-200 dark:border-forest-800 text-forest-700 dark:text-forest-300 flex items-center justify-center font-bold text-sm shrink-0">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <h3 className="font-bold text-charcoal-900 dark:text-ivory-100 text-sm">
                      {testimonial.name}
                    </h3>
                    <p className="text-xs text-charcoal-500 dark:text-charcoal-400">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
