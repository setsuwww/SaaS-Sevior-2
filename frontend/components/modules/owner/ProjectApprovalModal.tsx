"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";
import type { DeveloperRecord } from "@/types/developer";

export interface ProjectRequestSummary {
  id: string;
  title: string;
  client_name: string;
  description: string;
  requested_budget?: string;
}

interface ProjectApprovalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: ProjectRequestSummary | null;
  developers: DeveloperRecord[];
  onApprove?: (payload: {
    requestId: string;
    leaderId: string;
    memberIds: string[];
    note: string;
  }) => Promise<void> | void;
  onReject?: (payload: { requestId: string; note: string }) => Promise<void> | void;
}

export function ProjectApprovalModal({
  open,
  onOpenChange,
  request,
  developers,
  onApprove,
  onReject,
}: ProjectApprovalModalProps) {
  const [leaderId, setLeaderId] = useState("");
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const toggleMember = (id: string) => {
    setMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetForm = () => {
    setLeaderId("");
    setMemberIds([]);
    setNote("");
    setError(null);
  };

  const handleDecision = async (decision: "approve" | "reject") => {
    if (!request) return;
    if (decision === "approve" && !leaderId) {
      setError("Select one project leader before approving this request.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      if (decision === "approve") {
        await onApprove?.({
          requestId: request.id,
          leaderId,
          memberIds: memberIds.filter((id) => id !== leaderId),
          note: note.trim(),
        });
      } else {
        await onReject?.({ requestId: request.id, note: note.trim() });
      }
      resetForm();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save decision.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) resetForm();
        onOpenChange(next);
      }}
    >
      <DialogContent className="rounded-sm border-snow-400 dark:border-espresso-700 bg-snow-50 dark:bg-espresso-900 text-espresso-900 dark:text-snow-100 max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">
            Review Project Request
          </DialogTitle>
          <DialogDescription className="text-espresso-600 dark:text-espresso-400">
            {request
              ? `Submitted by ${request.client_name}${
                  request.requested_budget ? ` · Budget ${request.requested_budget}` : ""
                }`
              : "Select a pending request to assign a leader and team."}
          </DialogDescription>
        </DialogHeader>

        {request && (
          <div className="space-y-4 py-2">
            <div className="p-3 rounded-sm border border-snow-300 dark:border-espresso-800 bg-snow-100 dark:bg-espresso-950">
              <p className="text-sm font-bold text-espresso-900 dark:text-snow-100">
                {request.title}
              </p>
              <p className="text-xs text-espresso-600 dark:text-espresso-300 mt-1 leading-relaxed">
                {request.description}
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="approval-leader"
                className="text-xs font-semibold text-espresso-800 dark:text-snow-200"
              >
                Project Leader (required for approval)
              </label>
              <select
                id="approval-leader"
                value={leaderId}
                onChange={(e) => setLeaderId(e.target.value)}
                className="w-full h-9 px-3 rounded-sm border border-snow-400 dark:border-espresso-700 bg-snow-100 dark:bg-espresso-950 text-xs text-espresso-900 dark:text-snow-100 focus:outline-none focus:ring-1 focus:ring-brown-600"
              >
                <option value="">Choose a developer leader...</option>
                {developers.map((dev) => (
                  <option key={dev.id} value={dev.id}>
                    {dev.username} ({dev.job_badge || "Engineer"})
                  </option>
                ))}
              </select>
            </div>

            {developers.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-espresso-800 dark:text-snow-200">
                  Team Members (optional)
                </p>
                <div className="max-h-32 overflow-y-auto border border-snow-300 dark:border-espresso-800 rounded-sm divide-y divide-snow-300 dark:divide-espresso-800 bg-snow-100 dark:bg-espresso-950">
                  {developers
                    .filter((dev) => dev.id !== leaderId)
                    .map((dev) => (
                      <label
                        key={dev.id}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs cursor-pointer hover:bg-snow-200/70 dark:hover:bg-espresso-800/70"
                      >
                        <input
                          type="checkbox"
                          checked={memberIds.includes(dev.id)}
                          onChange={() => toggleMember(dev.id)}
                          className="rounded-xs border-snow-500 text-brown-600 focus:ring-brown-600"
                        />
                        <span className="font-medium text-espresso-900 dark:text-snow-100">
                          {dev.username}
                        </span>
                        <span className="text-espresso-500 dark:text-espresso-400">
                          {dev.job_badge || "Engineer"}
                        </span>
                      </label>
                    ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="approval-note"
                className="text-xs font-semibold text-espresso-800 dark:text-snow-200"
              >
                Decision Note
              </label>
              <textarea
                id="approval-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add scope notes, schedule expectations, or reason for rejection..."
                className="w-full px-3 py-2 rounded-sm border border-snow-400 dark:border-espresso-700 bg-snow-100 dark:bg-espresso-950 text-xs text-espresso-900 dark:text-snow-100 focus:outline-none focus:ring-1 focus:ring-brown-600"
              />
            </div>

            {error && (
              <p className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-sm px-3 py-2">
                {error}
              </p>
            )}
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={submitting || !request}
            onClick={() => handleDecision("reject")}
            className="rounded-sm border-snow-500 bg-snow-100 hover:bg-snow-200 text-espresso-900 dark:border-espresso-700 dark:bg-espresso-800 dark:text-snow-100"
          >
            <XCircle className="w-4 h-4 mr-1.5" />
            Reject
          </Button>
          <Button
            type="button"
            disabled={submitting || !request}
            onClick={() => handleDecision("approve")}
            className="rounded-sm bg-brown-600 hover:bg-brown-700 text-snow-50 border border-brown-700"
          >
            <CheckCircle2 className="w-4 h-4 mr-1.5" />
            Approve &amp; Assign
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
