import React from "react";
import { Button } from "@/_components/ui/button";
import { useRouter } from "next/navigation";

export function FooterActions({ loading }: { loading: boolean }) {
    const router = useRouter();

    return (
        <div className="dark:bg-zinc-900 border-t border-ivory-300 dark:border-charcoal-800 p-8 flex items-center justify-between">
            <Button
                type="button"
                variant="ghost"
                onClick={() => router.push("/register")}
                className="bg-ivory-100 hover:bg-ivory-300 text-charcoal-700"
            >
                Cancel
            </Button>
            <Button
                type="submit"
                form="client-register-form"
                disabled={loading}
                className="bg-forest-600 hover:bg-forest-700 text-ivory-50 font-semibold"
            >
                {loading ? "Registering..." : "Register"}
            </Button>
        </div>
    );
}
