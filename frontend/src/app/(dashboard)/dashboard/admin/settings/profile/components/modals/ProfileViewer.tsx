"use client";

import { Dialog, DialogContent, DialogTitle } from "@/_components/ui/dialog";
import { VisuallyHidden } from "radix-ui";

interface ProfileViewerProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    fullName: string;
    image: string | null;
    avatarClassName: string;
}

export function ProfileViewer({ open, onOpenChange, fullName, image, avatarClassName }: ProfileViewerProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <VisuallyHidden.Root>
                <DialogTitle>{fullName}</DialogTitle>
            </VisuallyHidden.Root>
            <DialogContent className="max-w-3xl border-none bg-transparent p-0 shadow-none">
                <div className="flex max-h-[80vh] w-full items-center justify-center rounded-sm bg-black/60 p-1">
                    {image ? (
                        <img
                            src={image}
                            alt={fullName}
                            className="max-h-[75vh] max-w-full rounded-sm object-contain"
                        />
                    ) : (
                        <div
                            className={`flex h-80 w-80 items-center justify-center rounded-sm bg-gradient-to-br ${avatarClassName}`}
                        >
                            <span className="text-8xl font-bold text-ivory-50">
                                {fullName?.charAt(0) || "A"}
                            </span>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
