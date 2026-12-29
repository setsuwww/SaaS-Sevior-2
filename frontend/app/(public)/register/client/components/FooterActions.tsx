import React from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function FooterActions({ loading }: { loading: boolean }) {
    const router = useRouter();

    return (
        <div className="dark:bg-zinc-900 border-t border-snow-300 dark:border-espresso-800 p-8 flex items-center justify-between">
            <Button
                type="button"
                variant="ghost"
                onClick={() => router.push("/register")}
                className="bg-snow-100 hover:bg-snow-300 text-espresso-700"
            >
                Cancel
            </Button>
            <Button
                type="submit"
                form="client-register-form"
                disabled={loading}
                className="bg-brown-600 hover:bg-brown-700 text-snow-50 font-semibold"
            >
                {loading ? "Registering..." : "Register"}
            </Button>
        </div>
    );
}
