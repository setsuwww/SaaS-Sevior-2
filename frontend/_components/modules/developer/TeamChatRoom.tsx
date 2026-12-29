"use client";

import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { Button, Input } from "@/_components/ui";
import { EmptyState } from "@/_components/shared/EmptyState";

export interface TeamChatMessage {
  id: string;
  sender_name: string;
  sender_role: string;
  body: string;
  created_at: string;
  is_self?: boolean;
}

interface TeamChatRoomProps {
  channelName: string;
  messages: TeamChatMessage[];
  onSendMessage?: (body: string) => Promise<void> | void;
}

export function TeamChatRoom({
  channelName,
  messages,
  onSendMessage,
}: TeamChatRoomProps) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setSending(true);
    try {
      await onSendMessage?.(body);
      setDraft("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-sm border border-ivory-400 dark:border-charcoal-700 bg-ivory-50 dark:bg-charcoal-900 flex flex-col min-h-[420px]">
      <div className="px-5 py-3.5 border-b border-ivory-300 dark:border-charcoal-800 bg-ivory-100 dark:bg-charcoal-950 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-forest-600 dark:text-forest-400" />
          <p className="text-sm font-bold text-charcoal-900 dark:text-ivory-100">
            #{channelName}
          </p>
        </div>
        <span className="text-xs font-mono text-charcoal-500 dark:text-charcoal-400">
          Internal team only
        </span>
      </div>

      <div className="flex-1 p-5 space-y-3 overflow-y-auto">
        {messages.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No messages yet"
            description="Start coordinating sprint tasks, blockers, and handover notes with your agency team."
          />
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`max-w-xl p-3 rounded-sm border ${
                msg.is_self
                  ? "ml-auto border-forest-500 bg-forest-50 dark:border-forest-700 dark:bg-forest-900/40"
                  : "border-ivory-300 bg-ivory-100 dark:border-charcoal-800 dark:bg-charcoal-950"
              }`}
            >
              <div className="flex items-center justify-between gap-4 mb-1">
                <span className="text-xs font-bold text-charcoal-900 dark:text-ivory-100">
                  {msg.sender_name}
                  <span className="ml-1.5 font-mono font-normal text-[11px] text-forest-700 dark:text-forest-400">
                    {msg.sender_role}
                  </span>
                </span>
                <span className="text-[11px] font-mono tabular-nums text-charcoal-500 dark:text-charcoal-400">
                  {msg.created_at}
                </span>
              </div>
              <p className="text-sm text-charcoal-800 dark:text-ivory-200 leading-relaxed">
                {msg.body}
              </p>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="p-4 border-t border-ivory-300 dark:border-charcoal-800 bg-ivory-100 dark:bg-charcoal-950 flex items-center gap-2"
      >
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write an internal update for your team..."
          aria-label="Team chat message"
          className="h-9 rounded-sm bg-ivory-50 dark:bg-charcoal-900 border-ivory-400 dark:border-charcoal-700 text-charcoal-900 dark:text-ivory-100"
        />
        <Button
          type="submit"
          disabled={sending || !draft.trim()}
          className="h-9 px-4 rounded-sm bg-forest-600 hover:bg-forest-700 text-ivory-50 border border-forest-700 text-xs font-semibold shrink-0"
        >
          <Send className="w-3.5 h-3.5 mr-1.5" />
          Send
        </Button>
      </form>
    </div>
  );
}
