"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { CardioAvatar, type InayaMood } from "./CardioAvatar";
import {
  ArrowUpRightIcon,
  CheckSquareIcon,
  CloseIcon,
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
  mood?: InayaMood;
  sources?: ChatSource[];
}

const STARTER_PROMPTS = [
  "RBBB vs LBBB",
  "LVH criteria",
  "Coronary territories",
  "Echo views",
  "Tell me a joke",
  "Normal intervals",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  mood: "happy",
  text: "Hiii! I'm **Inaya AI** — your sweet, calm, and slightly sassy cardiology study mentor. Ask about any of our **39 ECG patterns**, normal intervals, Echo views, pharmacology, ACLS, or just say hi!",
};

/** Safe lightweight inline markdown renderer (**bold** and *italic* only — no HTML injection). */
function renderFormattedLine(line: string, lineKey: string): ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    const key = `${lineKey}-${idx}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={key} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

function RichMessageText({ text, isUser }: { text: string; isUser: boolean }) {
  if (isUser) {
    return <p className="whitespace-pre-line">{text}</p>;
  }
  const lines = text.split("\n");
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={`sp-${i}`} className="h-1" />;
        return (
          <p key={`ln-${i}`} className="leading-relaxed">
            {renderFormattedLine(line, `ln-${i}`)}
          </p>
        );
      })}
    </div>
  );
}

export function StudyChatbot() {
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const seqRef = useRef(0);

  // Close floating panel when Activity hides a route.
  useLayoutEffect(() => {
    return () => setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, open, loading]);

  useEffect(() => {
    if (!open) return;
    if (window.innerWidth >= 640) {
      inputRef.current?.focus();
    }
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
        mood?: InayaMood;
        sources?: ChatSource[];
      };

      seqRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${seqRef.current}`,
          role: "assistant",
          mood: data.mood ?? "happy",
          text:
            data.answer ??
            data.error ??
            "Oops, something glitched! Browse Cardiology Notes or ECG Lab while I catch my breath.",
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

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(
        text.replace(/\*\*/g, "").replace(/\*/g, "")
      );
      setCopiedId(id);
      window.setTimeout(
        () => setCopiedId((prev) => (prev === id ? null : prev)),
        1500
      );
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handleClear = () => {
    setMessages([INITIAL_MESSAGE]);
    setCopiedId(null);
  };

  const latestMood: InayaMood = loading
    ? "thinking"
    : [...messages].reverse().find((m) => m.role === "assistant")?.mood ?? "happy";

  return (
    <div className="fixed bottom-3 right-3 z-50 flex flex-col items-end sm:bottom-5 sm:right-5">
      {open && (
        <section
          role="dialog"
          aria-label="Inaya AI Study Assistant"
          className="chat-slide-up mb-3 flex h-[min(78dvh,560px)] w-[calc(100vw-1.5rem)] max-w-[400px] flex-col overflow-hidden border border-border bg-surface shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-border bg-background px-3.5 py-2.5 sm:px-4 sm:py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <CardioAvatar size={40} mood={latestMood} pulse={loading} />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-serif text-sm font-bold text-text-primary">
                    Inaya AI
                  </p>
                  <span
                    aria-hidden="true"
                    className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-success"
                  />
                </div>
                <p className="truncate text-[11px] text-text-secondary">
                  {loading
                    ? "Thinking sweetly…"
                    : latestMood === "angry"
                      ? "HEY! Off-topic alert!!"
                      : latestMood === "excited"
                        ? "Super happy you're studying!"
                        : latestMood === "sassy"
                          ? "Slightly judging you · Study mode"
                          : "Sweet, sharp & calm study mentor"}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex h-9 items-center border border-border bg-surface px-2 text-[11px] font-semibold text-text-secondary transition-colors hover:border-primary hover:text-primary"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Inaya AI"
                className="inline-flex h-9 w-9 items-center justify-center border border-border bg-surface text-text-primary transition-colors hover:border-primary hover:text-primary"
              >
                <CloseIcon width={16} height={16} />
              </button>
            </div>
          </div>

          {/* Message area */}
          <div
            aria-live="polite"
            className="flex-1 space-y-3.5 overflow-y-auto overscroll-contain p-3.5 sm:p-4"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser && (
                    <CardioAvatar
                      size={30}
                      mood={msg.mood ?? "happy"}
                      className="mt-0.5"
                    />
                  )}

                  <div
                    className={`min-w-0 max-w-[85%] border p-3 text-[13px] sm:text-sm ${
                      isUser
                        ? "border-primary-bg bg-primary-bg text-text-on-primary"
                        : msg.mood === "angry"
                          ? "border-error bg-error-tint text-text-primary"
                          : "border-border bg-background text-text-primary"
                    }`}
                  >
                    <RichMessageText text={msg.text} isUser={isUser} />

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2.5 border-t border-border pt-2">
                        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-text-secondary">
                          Jump to resource
                        </p>
                        <ul className="space-y-1">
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
                                  className="prose-link inline-block text-xs font-semibold"
                                >
                                  {src.title} ·{" "}
                                  <span className="font-normal text-text-secondary">
                                    {src.category}
                                  </span>
                                </Link>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {!isUser && msg.id !== "welcome" && (
                      <div className="mt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.05em] text-text-secondary transition-colors hover:text-primary"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <CheckSquareIcon width={11} height={11} />
                              <span>Copied</span>
                            </>
                          ) : (
                            <span>Copy</span>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2" role="status">
                <CardioAvatar size={30} mood="thinking" pulse />
                <div className="flex items-center gap-1 border border-border bg-background px-3 py-2.5">
                  <span className="assistant-dot h-1.5 w-1.5 rounded-full bg-primary" />
                  <span
                    className="assistant-dot h-1.5 w-1.5 rounded-full bg-primary"
                    style={{ animationDelay: "0.15s" }}
                  />
                  <span
                    className="assistant-dot h-1.5 w-1.5 rounded-full bg-primary"
                    style={{ animationDelay: "0.3s" }}
                  />
                  <span className="sr-only">Searching study library…</span>
                </div>
              </div>
            )}

            {messages.length === 1 && !loading && (
              <div className="pl-9 pt-1">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.06em] text-text-secondary">
                  Quick questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="min-h-[34px] border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary active:scale-[0.98]"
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
            className="flex items-center gap-2 border-t border-border bg-surface p-2.5 sm:p-3"
          >
            <label htmlFor={inputId} className="sr-only">
              Ask Inaya AI a cardiology study question
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Say hi or ask anything in cardiology…"
              maxLength={400}
              className="h-11 min-w-0 flex-1 border border-border bg-background px-3 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-border-strong"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send question"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center border-2 border-primary-bg bg-primary-bg text-text-on-primary transition-colors duration-150 ease-out hover:border-primary-bg-hover hover:bg-primary-bg-hover disabled:cursor-not-allowed disabled:border-border disabled:bg-border disabled:text-text-secondary"
            >
              <SendIcon width={17} height={17} />
            </button>
          </form>
        </section>
      )}

      {/* Launcher button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Close Inaya AI" : "Ask Inaya AI"}
        className="group inline-flex h-12 items-center gap-2 border-2 border-primary-bg bg-primary-bg pl-1.5 pr-3.5 text-sm font-semibold text-text-on-primary transition-transform duration-150 ease-out hover:bg-primary-bg-hover active:scale-[0.97] sm:h-13 sm:pl-2 sm:pr-4"
      >
        {open ? (
          <span className="inline-flex h-9 w-9 items-center justify-center">
            <CloseIcon width={18} height={18} />
          </span>
        ) : (
          <CardioAvatar size={36} mood={latestMood} pulse />
        )}
        <span className="whitespace-nowrap">
          {open ? "Close" : "Ask Inaya AI"}
        </span>
      </button>
    </div>
  );
}
