import { ShieldCheck, Zap, BarChart3, CreditCard, BrickWallShield, Eye } from "lucide-react";

const services = [
  {
    index: "01",
    title: "Multi-Tenant Architecture",
    description: "Safely isolate agency data with strict JWT-scoped queries across hundreds of concurrent client projects.",
    icon: BrickWallShield,
  },
  {
    index: "02",
    title: "Role-Based Access Control",
    description: "Enforce distinct workspaces for Internal Admin, Agency Owner, Developer, and Client roles.",
    icon: ShieldCheck,
  },
  {
    index: "03",
    title: "Multi-View Project Tracking",
    description: "Switch seamlessly between analytics charts, data tables, Kanban boards, and milestone timelines.",
    icon: BarChart3,
  },
  {
    index: "04",
    title: "Invoice & Billing Control",
    description: "Create project invoices, track payment states, and filter records by date range and status.",
    icon: CreditCard,
  },
  {
    index: "05",
    title: "Client Git Visibility",
    description: "Audit branch, commit, push, and pull events from GitHub webhooks without cluttering client views.",
    icon: Eye,
  },
  {
    index: "06",
    title: "Golang & Next.js Core",
    description: "Strict separation between the Gin REST API backend and Next.js App Router frontend.",
    icon: Zap,
  },
];

export function Services() {
  return (
    <section
      id="services"
      className="py-24 bg-snow-200 dark:bg-espresso-950 border-b border-snow-400 dark:border-espresso-800"
    >
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold tracking-wider text-brown-700 dark:text-brown-300 mb-3">
            Platform Capabilities
          </p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-espresso-900 dark:text-snow-100 mb-4 text-balance">
            Everything required to run an engineering agency.
          </h2>
          <p className="text-espresso-600 dark:text-espresso-300 text-base md:text-lg leading-relaxed">
            Built for accountability across every stage—from initial client request through final production handover.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.index}
                className="bg-snow-50 dark:bg-espresso-900 rounded-sm p-7 border border-snow-400 dark:border-espresso-700 transition-colors hover:border-brown-600 dark:hover:border-brown-500 flex flex-col"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-10 h-10 rounded-sm bg-brown-100 dark:bg-brown-900/60 border border-brown-200 dark:border-brown-800 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-brown-700 dark:text-brown-300" />
                  </div>
                  <span className="text-xs font-mono tabular-nums text-espresso-400 dark:text-espresso-500">
                    {service.index}.
                  </span>
                </div>
                <h3 className="text-lg font-bold text-espresso-900 dark:text-snow-100 mb-2.5">
                  {service.title}
                </h3>
                <p className="text-sm text-espresso-600 dark:text-espresso-300 leading-relaxed">
                  {service.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
