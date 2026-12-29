export function DetailItem({ label, value }: { label: string; value: string; }) {
    return (
        <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-charcoal-400">
                {label}
            </p>

            <p className="whitespace-pre-wrap break-words text-sm text-charcoal-700">
                {value}
            </p>
        </div>
    );
}
