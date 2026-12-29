"use client";

import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { EmptyState } from "@/components/shared/EmptyState";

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
    <div className="rounded-sm border border-snow-400 dark:border-espresso-700 bg-snow-50 dark:bg-espresso-900 flex flex-col min-h-[420px]">
      <div className="px-5 py-3.5 border-b border-snow-300 dark:border-espresso-800 bg-snow-100 dark:bg-espresso-950 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-brown-600 dark:text-brown-400" />
          <p className="text-sm font-bold text-espresso-900 dark:text-snow-100">
            #{channelName}
          </p>
        </div>
        <span className="text-xs font-mono text-espresso-500 dark:text-espresso-400">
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
                  ? "ml-auto border-brown-500 bg-brown-50 dark:border-brown-700 dark:bg-brown-900/40"
                  : "border-snow-300 bg-snow-100 dark:border-espresso-800 dark:bg-espresso-950"
              }`}
            >
              <div className="flex items-center justify-between gap-4 mb-1">
                <span className="text-xs font-bold text-espresso-900 dark:text-snow-100">
                  {msg.sender_name}
                  <span className="ml-1.5 font-mono font-normal text-[11px] text-brown-700 dark:text-brown-400">
                    {msg.sender_role}
                  </span>
                </span>
                <span className="text-[11px] font-mono tabular-nums text-espresso-500 dark:text-espresso-400">
                  {msg.created_at}
                </span>
              </div>
              <p className="text-sm text-espresso-800 dark:text-snow-200 leading-relaxed">
                {msg.body}
              </p>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="p-4 border-t border-snow-300 dark:border-espresso-800 bg-snow-100 dark:bg-espresso-950 flex items-center gap-2"
      >
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write an internal update for your team..."
          aria-label="Team chat message"
          className="h-9 rounded-sm bg-snow-50 dark:bg-espresso-900 border-snow-400 dark:border-espresso-700 text-espresso-900 dark:text-snow-100"
        />
        <Button
          type="submit"
          disabled={sending || !draft.trim()}
          className="h-9 px-4 rounded-sm bg-brown-600 hover:bg-brown-700 text-snow-50 border border-brown-700 text-xs font-semibold shrink-0"
        >
          <Send className="w-3.5 h-3.5 mr-1.5" />
          Send
        </Button>
      </form>
    </div>
  );
}
