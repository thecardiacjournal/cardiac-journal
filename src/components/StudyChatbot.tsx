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
  hideAvatar?: boolean;
  time: string;
}

const DEFAULT_QUICK_REPLIES = [
  "Hi 👋",
  "LVH criteria",
  "RBBB vs LBBB",
  "Normal intervals",
  "Echo views",
];

function nowTime(): string {
  try {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  mood: "happy",
  text: "Hey! Need help with ECG, Echo, or exam prep? 😊",
  time: "",
};

/** Safe inline formatting (**bold**, *italic*, `code` — zero HTML injection). */
function renderFormattedLine(line: string, lineKey: string): ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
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
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={key}
          className="rounded bg-surface px-1 py-0.5 font-mono text-[11.5px] text-primary"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

function RichMessageText({ text, isUser }: { text: string; isUser: boolean }) {
  if (isUser) {
    return <p className="whitespace-pre-line leading-relaxed">{text}</p>;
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
  const [quickReplies, setQuickReplies] = useState<string[]>(DEFAULT_QUICK_REPLIES);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const seqRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useLayoutEffect(() => {
    return () => {
      clearTimers();
      setOpen(false);
    };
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

    clearTimers();
    seqRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${seqRef.current}`,
      role: "user",
      text: trimmed,
      time: nowTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setQuickReplies([]);
    setLoading(true);

    try {
      const historyPayload = messages
        .filter((m) => m.id !== "welcome")
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history: historyPayload }),
      });

      const data = (await res.json()) as {
        answer?: string;
        messages?: string[];
        error?: string;
        mood?: InayaMood;
        quickReplies?: string[];
        sources?: ChatSource[];
      };

      const bubbles =
        Array.isArray(data.messages) && data.messages.length > 0
          ? data.messages
          : [
              data.answer ??
                data.error ??
                "Oops, try asking that again in a second! 😅",
            ];
      const mood: InayaMood = data.mood ?? "happy";
      const sources = data.sources ?? [];
      const nextReplies = data.quickReplies ?? [];

      // Deliver Telegram-style short consecutive bubbles smoothly
      bubbles.forEach((bubbleText, idx) => {
        const isLast = idx === bubbles.length - 1;
        const delay = idx === 0 ? 180 : idx * 360 + 180;
        const timerId = window.setTimeout(() => {
          seqRef.current += 1;
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${seqRef.current}`,
              role: "assistant",
              text: bubbleText,
              mood,
              hideAvatar: idx > 0,
              sources: isLast ? sources : [],
              time: isLast ? nowTime() : "",
            },
          ]);
          if (isLast) {
            setLoading(false);
            setQuickReplies(nextReplies);
          }
        }, delay);
        timersRef.current.push(timerId);
      });
    } catch {
      seqRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${seqRef.current}`,
          role: "assistant",
          mood: "angry",
          text: "Connection dropped — try again in a second! 😤",
          time: nowTime(),
        },
      ]);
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
        text.replace(/\*\*/g, "").replace(/\*/g, "").replace(/`/g, "")
      );
      setCopiedId(id);
      window.setTimeout(
        () => setCopiedId((prev) => (prev === id ? null : prev)),
        1500
      );
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleClear = () => {
    clearTimers();
    setLoading(false);
    setMessages([INITIAL_MESSAGE]);
    setQuickReplies(DEFAULT_QUICK_REPLIES);
    setCopiedId(null);
  };

  const latestMood: InayaMood = loading
    ? "thinking"
    : [...messages].reverse().find((m) => m.role === "assistant")?.mood ?? "happy";

  return (
    <div className="no-print fixed bottom-3 right-3 z-50 flex flex-col items-end sm:bottom-5 sm:right-5">
      {open && (
        <section
          role="dialog"
          aria-label="Inaya AI"
          className="chat-slide-up mb-3 flex h-[min(78dvh,560px)] w-[calc(100vw-1.5rem)] max-w-[390px] flex-col overflow-hidden border border-border bg-surface shadow-xl"
        >
          {/* Clean, classy Telegram-style Header */}
          <div className="flex items-center justify-between gap-2 border-b border-border bg-background px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="relative shrink-0">
                <CardioAvatar size={40} mood={latestMood} pulse={loading} />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-success"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-serif text-sm font-bold text-text-primary">
                  Inaya AI
                </p>
                <p className="truncate text-[11px] text-text-secondary">
                  {loading ? "typing…" : "Cardiology Tutor · Online"}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex h-8 items-center border border-border bg-surface px-2 text-[11px] font-semibold text-text-secondary transition-colors hover:border-primary hover:text-primary"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Inaya AI"
                className="inline-flex h-8 w-8 items-center justify-center border border-border bg-surface text-text-primary transition-colors hover:border-primary hover:text-primary"
              >
                <CloseIcon width={15} height={15} />
              </button>
            </div>
          </div>

          {/* Continuous message thread */}
          <div
            aria-live="polite"
            className="flex-1 space-y-2 overflow-y-auto overscroll-contain p-3.5"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}
                >
                  {!isUser &&
                    (msg.hideAvatar ? (
                      <span className="w-[28px] shrink-0" aria-hidden="true" />
                    ) : (
                      <CardioAvatar size={28} mood={msg.mood ?? "happy"} />
                    ))}

                  <div
                    className={`min-w-0 max-w-[82%] border px-3 py-2 text-[13px] ${
                      isUser
                        ? "border-primary-bg bg-primary-bg text-text-on-primary"
                        : msg.mood === "angry"
                          ? "border-error/70 bg-error-tint text-text-primary"
                          : msg.mood === "caring"
                            ? "border-info/60 bg-info-tint text-text-primary"
                            : "border-border bg-background text-text-primary"
                    }`}
                  >
                    <RichMessageText text={msg.text} isUser={isUser} />

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 border-t border-border/80 pt-1.5">
                        <ul className="flex flex-wrap gap-1.5">
                          {msg.sources.map((src) =>
                            src.external ? (
                              <li key={`${src.href}-${src.title}`}>
                                <a
                                  href={src.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-primary hover:border-primary"
                                >
                                  <span>{src.title}</span>
                                  <ArrowUpRightIcon width={11} height={11} />
                                </a>
                              </li>
                            ) : (
                              <li key={`${src.href}-${src.title}`}>
                                <Link
                                  href={src.href}
                                  onNavigate={() => setOpen(false)}
                                  className="inline-flex items-center border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-primary hover:border-primary"
                                >
                                  {src.title}
                                </Link>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}

                    {(msg.time || (!isUser && msg.id !== "welcome" && msg.text.length > 70)) && (
                      <div
                        className={`mt-1 flex items-center gap-2 text-[10px] ${
                          isUser ? "justify-end text-text-on-primary/75" : "justify-between text-text-secondary"
                        }`}
                      >
                        {!isUser && msg.id !== "welcome" && msg.text.length > 70 ? (
                          <button
                            type="button"
                            onClick={() => void handleCopy(msg.id, msg.text)}
                            className="inline-flex items-center gap-1 font-medium hover:text-primary"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <CheckSquareIcon width={10} height={10} />
                                <span>Copied</span>
                              </>
                            ) : (
                              <span>Copy</span>
                            )}
                          </button>
                        ) : (
                          <span />
                        )}
                        {msg.time && <span className="tabular-nums">{msg.time}</span>}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-end gap-2" role="status">
                <CardioAvatar size={28} mood="thinking" pulse />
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
                  <span className="sr-only">Inaya AI is typing…</span>
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Inline quick-reply chips (Telegram bot style) */}
          {!loading && quickReplies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-border bg-background/70 px-3 py-2">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => void sendMessage(reply)}
                  className="min-h-[30px] border border-border bg-surface px-2.5 text-[11px] font-medium text-text-primary transition-colors hover:border-primary hover:text-primary active:scale-[0.98]"
                >
                  {reply}
                </button>
              ))}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border bg-surface p-2.5"
          >
            <label htmlFor={inputId} className="sr-only">
              Message Inaya AI
            </label>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message Inaya AI…"
              maxLength={400}
              className="h-10 min-w-0 flex-1 border border-border bg-background px-3 text-sm text-text-primary placeholder:text-text-secondary/70 focus:border-border-strong"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center border-2 border-primary-bg bg-primary-bg text-text-on-primary transition-colors hover:bg-primary-bg-hover disabled:cursor-not-allowed disabled:border-border disabled:bg-border disabled:text-text-secondary"
            >
              <SendIcon width={16} height={16} />
            </button>
          </form>
        </section>
      )}

      {/* Floating launcher button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Close Inaya AI" : "Chat with Inaya AI"}
        className="group inline-flex h-12 items-center gap-2 border-2 border-primary-bg bg-primary-bg pl-1.5 pr-3.5 text-sm font-semibold text-text-on-primary transition-transform duration-150 ease-out hover:bg-primary-bg-hover active:scale-[0.97]"
      >
        {open ? (
          <span className="inline-flex h-8 w-8 items-center justify-center">
            <CloseIcon width={18} height={18} />
          </span>
        ) : (
          <CardioAvatar size={34} mood="happy" />
        )}
        <span className="whitespace-nowrap">
          {open ? "Close" : "Inaya AI"}
        </span>
      </button>
    </div>
  );
}
