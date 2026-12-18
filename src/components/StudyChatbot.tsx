"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Badge } from "./Badge";
import {
  ArrowUpRightIcon,
  CloseIcon,
  MessageSquareIcon,
  SendIcon,
} from "./Icons";

interface ChatSource {
  title: string;
  category: string;
  href: string;
  external?: boolean;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  mode?: "ai" | "library";
  sources?: ChatSource[];
}

const STARTER_PROMPTS = [
  "Normal PR interval?",
  "Vaughan Williams classes",
  "Severe aortic stenosis criteria",
  "Second Year PYQs",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Ask a cardiology question or search notes, ECG strips, Echo views, PYQs, and uploaded Google Drive files.",
  mode: "library",
};

export function StudyChatbot() {
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const endRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(0);

  // Close floating panel when Activity hides a route.
  useLayoutEffect(() => {
    return () => setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: "auto" });
  }, [messages, open, loading]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    seqRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${seqRef.current}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });

      const data = (await res.json()) as {
        answer?: string;
        error?: string;
        mode?: "ai" | "library";
        sources?: ChatSource[];
      };

      seqRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${seqRef.current}`,
          role: "assistant",
          text:
            data.answer ??
            data.error ??
            "Sorry, I could not look that up right now. Please browse Cardiology Notes directly.",
          mode: data.mode ?? "library",
          sources: data.sources ?? [],
        },
      ]);
    } catch {
      seqRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${seqRef.current}`,
          role: "assistant",
          text: "Connection error while searching study resources. Please try again.",
          mode: "library",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {open && (
        <section
          role="dialog"
          aria-label="Study Assistant"
          className="mb-3 flex h-[min(78vh,540px)] w-[calc(100vw-2rem)] flex-col border border-border bg-surface sm:w-[390px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-border bg-background px-4 py-3">
            <div>
              <p className="font-serif text-sm font-bold text-text-primary">
                Study Assistant
              </p>
              <p className="text-[11px] text-text-secondary">
                Educational search &amp; quick revision · Not for clinical care
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close study assistant"
              className="inline-flex h-10 w-10 items-center justify-center border border-border bg-surface text-text-primary hover:border-primary hover:text-primary"
            >
              <CloseIcon width={16} height={16} />
            </button>
          </div>

          {/* Message area */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}
              >
                <div
                  className={`max-w-[90%] border p-3 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "border-primary-bg bg-primary-bg text-text-on-primary"
                      : "border-border bg-background text-text-primary"
                  }`}
                >
                  {msg.role === "assistant" && msg.mode && (
                    <div className="mb-1.5">
                      <Badge
                        variant={msg.mode === "ai" ? "info" : "neutral"}
                        uppercase
                      >
                        {msg.mode === "ai" ? "AI-assisted" : "Journal search"}
                      </Badge>
                    </div>
                  )}

                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 border-t border-border pt-2.5">
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-text-secondary">
                        Related resources
                      </p>
                      <ul className="space-y-1.5">
                        {msg.sources.map((src) => (
                          <li key={`${src.href}-${src.title}`}>
                            {src.external ? (
                              <a
                                href={src.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="prose-link inline-flex items-center gap-1 text-xs font-semibold"
                              >
                                <span>
                                  {src.title} ({src.category})
                                </span>
                                <ArrowUpRightIcon width={12} height={12} />
                              </a>
                            ) : (
                              <Link
                                href={src.href}
                                onNavigate={() => setOpen(false)}
                                className="prose-link text-xs font-semibold"
                              >
                                {src.title} · {src.category}
                              </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <p className="text-xs text-text-secondary" role="status">
                Searching study library…
              </p>
            )}

            {messages.length === 1 && !loading && (
              <div className="pt-1">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-text-secondary">
                  Try asking
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="min-h-[36px] border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border bg-surface p-3"
          >
            <label htmlFor={inputId} className="sr-only">
              Ask a cardiology study question
            </label>
            <input
              id={inputId}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about ECG, echo, drugs, or notes…"
              maxLength={400}
              className="h-11 min-w-0 flex-1 border border-border bg-background px-3 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-border-strong"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send question"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border-2 border-primary-bg bg-primary-bg text-text-on-primary transition-colors duration-150 ease-out hover:border-primary-bg-hover hover:bg-primary-bg-hover disabled:border-border disabled:bg-border disabled:text-text-secondary disabled:cursor-not-allowed"
            >
              <SendIcon width={17} height={17} />
            </button>
          </form>
        </section>
      )}

      {/* Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Close study assistant" : "Open study assistant"}
        className="inline-flex h-12 items-center gap-2 border-2 border-primary-bg bg-primary-bg px-4 text-sm font-semibold text-text-on-primary transition-colors duration-150 ease-out hover:border-primary-bg-hover hover:bg-primary-bg-hover"
      >
        {open ? (
          <>
            <CloseIcon width={18} height={18} />
            <span>Close</span>
          </>
        ) : (
          <>
            <MessageSquareIcon width={18} height={18} />
            <span>Study help</span>
          </>
        )}
      </button>
    </div>
  );
}
