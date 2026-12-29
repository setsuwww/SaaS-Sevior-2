"use client";

import { useState } from "react";
import { FileArchive, Github, Send } from "lucide-react";
import { Button, Input } from "@/components/ui";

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
      className="rounded-sm border border-snow-400 dark:border-espresso-700 bg-snow-50 dark:bg-espresso-900 p-5 space-y-4"
    >
      <div>
        <h3 className="text-base font-bold text-espresso-900 dark:text-snow-100">
          Mandatory Delivery Handover
        </h3>
        <p className="text-xs text-espresso-600 dark:text-espresso-400 mt-0.5">
          {projectTitle
            ? `Complete all three required artifacts before marking "${projectTitle}" as Done.`
            : "A .zip archive, GitHub repository link, and setup documentation (min. 50 chars) are required to complete delivery."}
        </p>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="handover-zip"
          className="text-xs font-semibold text-espresso-800 dark:text-snow-200 flex items-center gap-1.5"
        >
          <FileArchive className="w-3.5 h-3.5 text-brown-600 dark:text-brown-400" />
          Source Code Archive (.zip)
        </label>
        <input
          id="handover-zip"
          type="file"
          accept=".zip,application/zip"
          onChange={(e) => setZipFile(e.target.files?.[0] ?? null)}
          className="block w-full text-xs text-espresso-700 dark:text-snow-200 file:mr-3 file:py-2 file:px-3 file:rounded-xs file:border file:border-snow-500 file:bg-snow-200 file:text-xs file:font-semibold file:text-espresso-900 hover:file:bg-snow-300 dark:file:border-espresso-700 dark:file:bg-espresso-800 dark:file:text-snow-100"
        />
        {zipFile && (
          <p className="text-xs font-mono text-brown-700 dark:text-brown-300">
            Selected: {zipFile.name}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="handover-github"
          className="text-xs font-semibold text-espresso-800 dark:text-snow-200 flex items-center gap-1.5"
        >
          <Github className="w-3.5 h-3.5 text-brown-600 dark:text-brown-400" />
          GitHub Repository URL
        </label>
        <Input
          id="handover-github"
          type="url"
          value={githubUrl}
          onChange={(e) => setGithubUrl(e.target.value)}
          placeholder="https://github.com/agency-org/project-repo"
          className="h-9 rounded-sm bg-snow-100 dark:bg-espresso-950 border-snow-400 dark:border-espresso-700 text-espresso-900 dark:text-snow-100"
        />
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="handover-docs"
            className="text-xs font-semibold text-espresso-800 dark:text-snow-200"
          >
            Technical &amp; Setup Documentation
          </label>
          <span className="text-[11px] font-mono tabular-nums text-espresso-500 dark:text-espresso-400">
            {documentation.trim().length} / 50 min
          </span>
        </div>
        <textarea
          id="handover-docs"
          rows={5}
          value={documentation}
          onChange={(e) => setDocumentation(e.target.value)}
          placeholder="Describe environment variables, build commands, database migration steps, and admin login instructions..."
          className="w-full px-3 py-2 rounded-sm border border-snow-400 dark:border-espresso-700 bg-snow-100 dark:bg-espresso-950 text-xs text-espresso-900 dark:text-snow-100 focus:outline-none focus:ring-1 focus:ring-brown-600"
        />
      </div>

      {error && (
        <p className="text-xs text-destructive bg-destructive/10 border border-destructive/30 rounded-sm px-3 py-2">
          {error}
        </p>
      )}
      {success && (
        <p className="text-xs text-brown-800 dark:text-brown-200 bg-brown-100 dark:bg-brown-900/50 border border-brown-300 dark:border-brown-700 rounded-sm px-3 py-2">
          {success}
        </p>
      )}

      <Button
        type="submit"
        disabled={submitting}
        className="h-9 px-4 rounded-sm bg-brown-600 hover:bg-brown-700 text-snow-50 border border-brown-700 text-xs font-semibold"
      >
        <Send className="w-3.5 h-3.5 mr-1.5" />
        Submit Handover Package
      </Button>
    </form>
  );
}
