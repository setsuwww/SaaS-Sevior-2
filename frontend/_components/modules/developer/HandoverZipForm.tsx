"use client";

import { useState } from "react";
import { FileArchive, Github, Send } from "lucide-react";
import { Button, Input } from "@/_components/ui";

export interface HandoverPayload {
  zipFileName: string;
  zipFile: File;
  githubUrl: string;
  documentation: string;
}

interface HandoverZipFormProps {
  projectTitle?: string;
  onSubmit?: (payload: HandoverPayload) => Promise<void> | void;
}

function isValidGithubUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "github.com" || parsed.hostname === "www.github.com") &&
      parsed.pathname.split("/").filter(Boolean).length >= 2
    );
  } catch {
    return false;
  }
}

export function HandoverZipForm({ projectTitle, onSubmit }: HandoverZipFormProps) {
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [githubUrl, setGithubUrl] = useState("");
  const [documentation, setDocumentation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(null);

    if (!zipFile || !zipFile.name.toLowerCase().endsWith(".zip")) {
      setError("Attach a valid .zip source archive for handover.");
      return;
    }
    if (!isValidGithubUrl(githubUrl)) {
      setError("Enter a valid HTTPS GitHub repository URL (e.g. https://github.com/org/repo).");
      return;
    }
    if (documentation.trim().length < 50) {
      setError("Documentation must be at least 50 characters describing setup and deployment.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit?.({
        zipFileName: zipFile.name,
        zipFile,
        githubUrl: githubUrl.trim(),
        documentation: documentation.trim(),
      });
      setSuccess("Handover package validated and ready for delivery.");
      setZipFile(null);
      setGithubUrl("");
      setDocumentation("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit handover package.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 p-5 space-y-4"
    >
      <div>
        <h3 className="text-base font-bold text-charcoal-900 dark:text-ivory-100">
          Mandatory Delivery Handover
        </h3>
        <p className="text-xs text-charcoal-600 dark:text-charcoal-400 mt-0.5">
          {projectTitle
            ? `Complete all three required artifacts before marking "${projectTitle}" as Done.`
            : "A .zip archive, GitHub repository link, and setup documentation (min. 50 chars) are required to complete delivery."}
        </p>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="handover-zip"
          className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200 flex items-center gap-1.5"
        >
          <FileArchive className="w-3.5 h-3.5 text-forest-600 dark:text-forest-400" />
          Source Code Archive (.zip)
        </label>
        <input
          id="handover-zip"
          type="file"
          accept=".zip,application/zip"
          onChange={(e) => setZipFile(e.target.files?.[0] ?? null)}
          className="block w-full text-xs text-charcoal-700 dark:text-ivory-200 file:mr-3 file:py-2 file:px-3 file:rounded-xs file:border file:border-ivory-500 file:bg-ivory-200 file:text-xs file:font-semibold file:text-charcoal-900 hover:file:bg-ivory-300 dark:file:border-charcoal-700 dark:file:bg-charcoal-800 dark:file:text-ivory-100"
        />
        {zipFile && (
          <p className="text-xs font-mono text-forest-700 dark:text-forest-300">
            Selected: {zipFile.name}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="handover-github"
          className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200 flex items-center gap-1.5"
        >
          <Github className="w-3.5 h-3.5 text-forest-600 dark:text-forest-400" />
          GitHub Repository URL
        </label>
        <Input
          id="handover-github"
          type="url"
          value={githubUrl}
          onChange={(e) => setGithubUrl(e.target.value)}
          placeholder="https://github.com/agency-org/project-repo"
          className="h-9 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700 text-charcoal-900 dark:text-ivory-100"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="handover-docs"
            className="text-xs font-semibold text-charcoal-800 dark:text-ivory-200"
          >
            Technical &amp; Setup Documentation
          </label>
          <span className="text-[11px] font-mono tabular-nums text-charcoal-500 dark:text-charcoal-400">
            {documentation.trim().length} / 50 min
          </span>
        </div>
        <textarea
          id="handover-docs"
          rows={5}
          value={documentation}
          onChange={(e) => setDocumentation(e.target.value)}
          placeholder="Describe environment variables, build commands, database migration steps, and admin login instructions..."
          className="w-full px-3 py-2 rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-100 dark:bg-charcoal-950 text-xs text-charcoal-900 dark:text-ivory-100 focus:outline-none focus:ring-1 focus:ring-forest-600"
        />
      </div>

      {error && (
        <p className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-sm px-3 py-2">
          {error}
        </p>
      )}
      {success && (
        <p className="text-xs text-forest-800 dark:text-forest-200 bg-forest-100 dark:bg-forest-900/50 border border-forest-300 dark:border-forest-700 rounded-sm px-3 py-2">
          {success}
        </p>
      )}

      <Button
        type="submit"
        disabled={submitting}
        className="h-9 px-4 rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50 border border-forest-700 text-xs font-semibold"
      >
        <Send className="w-3.5 h-3.5 mr-1.5" />
        Submit Handover Package
      </Button>
    </form>
  );
}
