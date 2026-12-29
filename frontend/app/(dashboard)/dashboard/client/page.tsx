"use client";

import { FolderKanban, Store, Send, ShieldCheck, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/_components/ui/button";
import { useAuth } from "@/_providers/AuthProvider";

export default function ClientDashboard() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-ivory-200/50">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-ivory-300 border-t-forest-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-ivory-200/50 p-4 sm:p-6 lg:p-8">
            <div className="max-w-[1400px] mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-black text-charcoal-900 tracking-tight mb-2">
                        Welcome Back, {user?.FullName || "User"}!
                    </h1>

                    <p className="text-charcoal-500">
                        Here's what's happening with your projects today.
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

                    <div className="bg-ivory-50 p-6 rounded-sm border border-ivory-400 shadow-xs flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-charcoal-500 uppercase tracking-wider mb-1">
                                Active Projects
                            </p>
                            <p className="text-3xl font-black text-charcoal-900">
                                4
                            </p>
                        </div>

                        <div className="w-12 h-12 bg-forest-50 rounded-sm flex items-center justify-center border border-forest-100">
                            <FolderKanban className="w-6 h-6 text-forest-600" />
                        </div>
                    </div>

                    <div className="bg-ivory-50 p-6 rounded-sm border border-ivory-400 shadow-xs flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-charcoal-500 uppercase tracking-wider mb-1">
                                Pending Requests
                            </p>

                            <p className="text-3xl font-black text-charcoal-900">
                                1
                            </p>
                        </div>

                        <div className="w-12 h-12 bg-amber-50 rounded-sm flex items-center justify-center border border-amber-100">
                            <Send className="w-6 h-6 text-amber-600" />
                        </div>
                    </div>

                    <div className="bg-ivory-50 p-6 rounded-sm border border-ivory-400 shadow-xs flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-charcoal-500 uppercase tracking-wider mb-1">
                                Total Spent
                            </p>

                            <p className="text-3xl font-black text-charcoal-900">
                                $24.5k
                            </p>
                        </div>

                        <div className="w-12 h-12 bg-blue-50 rounded-sm flex items-center justify-center border border-blue-100">
                            <ShieldCheck className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>

                </div>

                {/* Bottom Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Next Action */}
                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-sm p-8 lg:p-10 text-ivory-50 relative overflow-hidden shadow-md">

                        <div className="absolute -top-4 -right-10 p-12 opacity-5">
                            <Store className="w-64 h-64" />
                        </div>

                        <div className="relative z-10 max-w-sm">
                            <h2 className="text-2xl lg:text-3xl font-black tracking-tight mb-4 leading-tight">
                                Ready to build something amazing?
                            </h2>

                            <p className="text-gray-300 mb-8 leading-relaxed">
                                Discover top-rated development agencies perfectly
                                matched for your next project.
                            </p>

                            <Link href="/dashboard/client/agencies">
                                <Button className="bg-forest-600 hover:bg-forest-600 text-ivory-50 h-12 px-8 rounded-sm font-bold shadow-sm text-base">
                                    Browse Marketplace
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-ivory-50 rounded-sm border border-ivory-300 shadow-sm p-6 lg:p-8">

                        <h2 className="text-xl font-bold text-charcoal-900 mb-6">
                            Quick Actions
                        </h2>

                        <div className="space-y-4">

                            <Link
                                href="/dashboard/client/requests"
                                className="flex items-center p-4 bg-ivory-200 rounded-sm border border-ivory-300 hover:border-ivory-300 hover:bg-ivory-100/50 transition-colors group"
                            >
                                <div className="w-10 h-10 bg-ivory-50 rounded-sm shadow-sm flex items-center justify-center mr-4 text-charcoal-500 group-hover:text-forest-600 transition-colors">
                                    <Send className="w-5 h-5" />
                                </div>

                                <div className="flex-1">
                                    <h3 className="text-base font-bold text-charcoal-900">
                                        Check Request Status
                                    </h3>

                                    <p className="text-sm text-charcoal-500">
                                        You have 1 pending proposal
                                    </p>
                                </div>

                                <ArrowRight className="w-5 h-5 text-charcoal-400 group-hover:text-charcoal-600" />
                            </Link>

                            <Link
                                href="/dashboard/client/invoices"
                                className="flex items-center p-4 bg-ivory-200 rounded-sm border border-ivory-300 hover:border-ivory-300 hover:bg-ivory-100/50 transition-colors group"
                            >
                                <div className="w-10 h-10 bg-ivory-50 rounded-sm shadow-sm flex items-center justify-center mr-4 text-charcoal-500 group-hover:text-forest-600 transition-colors">
                                    <FolderKanban className="w-5 h-5" />
                                </div>

                                <div className="flex-1">
                                    <h3 className="text-base font-bold text-charcoal-900">
                                        Review Invoices
                                    </h3>

                                    <p className="text-sm text-charcoal-500">
                                        1 invoice due next week
                                    </p>
                                </div>

                                <ArrowRight className="w-5 h-5 text-charcoal-400 group-hover:text-charcoal-600" />
                            </Link>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
