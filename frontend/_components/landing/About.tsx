import { Building2, CheckCircle2, HeartHandshake, Users2 } from "lucide-react";

export const aboutCards = [
  {
    title: "Agency Control",
    description: "Manage multiple client projects under one isolated workspace.",
    icon: Building2,
  },
  {
    title: "Team Coordination",
    description: "Assign developers, designate a leader, and track weekly stages.",
    icon: Users2,
  },
];

interface AboutCardProps {
  title: string;
  description: string;
  icon: React.ElementType;
}

export function AboutCard({ title, description, icon: Icon }: AboutCardProps) {
  return (
    <div className="bg-ivory-50 dark:bg-charcoal-900 p-6 rounded-sm border border-ivory-400 dark:border-charcoal-700 transition-colors hover:border-forest-600 dark:hover:border-forest-500">
      <div className="w-10 h-10 rounded-sm bg-forest-100 dark:bg-forest-900/60 border border-forest-200 dark:border-forest-800 mb-4 flex items-center justify-center">
        <Icon className="w-5 h-5 text-forest-700 dark:text-forest-300" />
      </div>
      <h3 className="font-bold text-charcoal-900 dark:text-ivory-100 mb-2">{title}</h3>
      <p className="text-sm text-charcoal-600 dark:text-charcoal-300 leading-relaxed">{description}</p>
    </div>
  );
}

export function About() {
  return (
    <section
      id="about"
      className="py-24 bg-ivory-100 dark:bg-charcoal-900 border-b border-ivory-400 dark:border-charcoal-800"
    >
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
          {/* Structured Grid Side */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-4">
              {aboutCards.map((card) => (
                <AboutCard key={card.title} {...card} />
              ))}
            </div>
            <div className="space-y-4 sm:mt-8">
              <div className="bg-ivory-50 dark:bg-charcoal-900 p-6 rounded-sm border border-ivory-400 dark:border-charcoal-700 transition-colors hover:border-forest-600 dark:hover:border-forest-500">
                <div className="w-10 h-10 bg-forest-100 dark:bg-forest-900/60 border border-forest-200 dark:border-forest-800 rounded-sm mb-4 flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5 text-forest-700 dark:text-forest-300" />
                </div>
                <h3 className="font-bold text-charcoal-900 dark:text-ivory-100 mb-2">
                  Client Transparency
                </h3>
                <p className="text-sm text-charcoal-600 dark:text-charcoal-300 leading-relaxed">
                  Give clients direct milestone visibility, Git activity logs, and structured handover packages.
                </p>
              </div>
              <div className="bg-charcoal-900 dark:bg-forest-900 p-6 rounded-sm border border-charcoal-800 dark:border-forest-700 text-ivory-100">
                <p className="text-3xl font-extrabold font-mono tabular-nums mb-1 text-ivory-50">
                  8 Stages
                </p>
                <p className="text-sm text-ivory-300">
                  Sequential delivery workflow from requirement gathering to signed handover.
                </p>
              </div>
            </div>
          </div>

          {/* Narrative Column */}
          <div className="lg:col-span-6 lg:pl-6">
            <p className="text-xs font-semibold tracking-wider text-forest-700 dark:text-forest-300 mb-3">
              About Sevior
            </p>
            <h2 className="text-3xl md:text-4xl font-extrabold text-charcoal-900 dark:text-ivory-100 mb-6 leading-tight text-balance">
              Built specifically for modern development agencies.
            </h2>
            <p className="text-base md:text-lg text-charcoal-600 dark:text-charcoal-300 mb-8 leading-relaxed">
              Generic task boards break down when agencies manage multiple client organizations simultaneously. Sevior unifies tenant isolation, engineering handovers, and invoicing in one disciplined platform.
            </p>

            <ul className="space-y-4">
              {[
                "Centralized multi-tenant architecture scoped by agency_id.",
                "Granular role-based access control for four workspace roles.",
                "Invoice tracking with Paid, Unpaid, Late, Overdue, and Cancelled states.",
                "Mandatory handover validation with ZIP archive, repository link, and docs.",
              ].map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-forest-600 dark:text-forest-400 shrink-0 mt-0.5" />
                  <span className="text-charcoal-800 dark:text-ivory-200 font-medium text-sm md:text-base">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
