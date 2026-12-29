import { LucideIcon } from "lucide-react";

interface PageHeaderProps {
    icon: LucideIcon;
    title: string;
    description: string;
}

export function SectionHeader({
    icon: Icon,
    title,
    description,
}: PageHeaderProps) {
    return (
        <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-brown-700 shadow-sm">
                <Icon className="h-6 w-6 text-snow-50" />
            </div>

            <div>
                <h1 className="text-2xl font-bold tracking-tight text-espresso-600">
                    {title}
                </h1>

                <p className="mt-1 text-sm text-espresso-500">
                    {description}
                </p>
            </div>
        </div>
    );
}
