"use client";

import { useState, useEffect, useRef } from "react";
import NextImage from "next/image";
import { authClient } from "@/lib/auth-client";
import {
  Plus,
  Trash2,
  MessageSquare,
  Send,
  Paperclip,
  X,
  AlignJustify,
  AlertCircle,
  Copy,
  Check,
  ChevronDown,
  Square,
  Image as ImageIcon,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Session = {
  id: string;
  userId: string;
  title: string;
  createdAt: number;
  updatedAt: number;
};

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  hasImage?: boolean;
  createdAt: number;
  localImageUrl?: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function groupSessions(sessions: Session[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const week = new Date(today);
  week.setDate(week.getDate() - 7);

  const groups: { label: string; items: Session[] }[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "Last 7 days", items: [] },
    { label: "Older", items: [] },
  ];

  for (const s of sessions) {
    const d = new Date(s.updatedAt);
    if (d >= today) groups[0].items.push(s);
    else if (d >= yesterday) groups[1].items.push(s);
    else if (d >= week) groups[2].items.push(s);
    else groups[3].items.push(s);
  }

  return groups.filter((g) => g.items.length > 0);
}

// ─── Markdown components ──────────────────────────────────────────────────────

function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className={className}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-white/[0.08] bg-black/70">
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.03] px-4 py-1.5">
        <span className="font-mono text-[10px] text-white/30">
          {lang || "code"}
        </span>
        <CopyButton
          text={code}
          className="text-white/25 transition-colors hover:text-white/60"
        />
      </div>
      <pre className="overflow-x-auto p-4 text-xs leading-relaxed">
        <code className="font-mono text-emerald-300/80">{code}</code>
      </pre>
    </div>
  );
}

function InlineText({ text }: { text: string }) {
  const regex = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;
  const parts: React.ReactNode[] = [];
  let last = 0;
  let key = 0;

  for (const match of text.matchAll(regex)) {
    const idx = match.index!;
    if (idx > last) parts.push(text.slice(last, idx));
    const token = match[0];
    if (token.startsWith("**"))
      parts.push(
        <strong key={key++} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>,
      );
    else if (token.startsWith("*"))
      parts.push(
        <em key={key++} className="italic opacity-90">
          {token.slice(1, -1)}
        </em>,
      );
    else
      parts.push(
        <code
          key={key++}
          className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.8em] text-blue-300/90"
        >
          {token.slice(1, -1)}
        </code>,
      );
    last = idx + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function MessageBody({ content }: { content: string }) {
  const segments = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-1">
      {segments.map((seg, si) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const inner = seg.slice(3, -3);
          const nl = inner.indexOf("\n");
          const lang = nl >= 0 ? inner.slice(0, nl).trim() : "";
          const code = nl >= 0 ? inner.slice(nl + 1) : inner;
          return <CodeBlock key={si} lang={lang} code={code.trim()} />;
        }

        const lines = seg.split("\n");
        const nodes: React.ReactNode[] = [];
        let listItems: string[] = [];
        let listType: "ul" | "ol" = "ul";

        const flushList = (k: string) => {
          if (!listItems.length) return;
          if (listType === "ul") {
            nodes.push(
              <ul key={k} className="my-2 ml-5 list-disc space-y-0.5">
                {listItems.map((item, j) => (
                  <li key={j} className="leading-relaxed">
                    <InlineText text={item} />
                  </li>
                ))}
              </ul>,
            );
          } else {
            nodes.push(
              <ol key={k} className="my-2 ml-5 list-decimal space-y-0.5">
                {listItems.map((item, j) => (
                  <li key={j} className="leading-relaxed">
                    <InlineText text={item} />
                  </li>
                ))}
              </ol>,
            );
          }
          listItems = [];
        };

        lines.forEach((line, li) => {
          const h3 = line.match(/^### (.+)/);
          const h2 = line.match(/^## (.+)/);
          const h1 = line.match(/^# (.+)/);
          if (h1 || h2 || h3) {
            flushList(`list-${li}`);
            const text = (h1 || h2 || h3)![1];
            const cls = h1
              ? "mt-4 mb-1 text-base font-bold text-white"
              : h2
                ? "mt-3 mb-1 text-sm font-bold text-white"
                : "mt-2 mb-0.5 text-sm font-semibold text-white/90";
            nodes.push(
              <p key={li} className={cls}>
                <InlineText text={text} />
              </p>,
            );
            return;
          }

          const ul = line.match(/^[-*•] (.+)/);
          const ol = line.match(/^(\d+)\. (.+)/);
          if (ul) {
            if (listType !== "ul" && listItems.length) flushList(`list-${li}`);
            listType = "ul";
            listItems.push(ul[1]);
            return;
          }
          if (ol) {
            if (listType !== "ol" && listItems.length) flushList(`list-${li}`);
            listType = "ol";
            listItems.push(ol[2]);
            return;
          }

          flushList(`list-${li}`);

          if (line.match(/^-{3,}$/)) {
            nodes.push(<hr key={li} className="my-3 border-white/10" />);
            return;
          }
          if (!line.trim()) {
            nodes.push(<div key={li} className="h-2" />);
            return;
          }
          nodes.push(
            <p key={li} className="leading-relaxed">
              <InlineText text={line} />
            </p>,
          );
        });

        flushList("list-end");
        return <div key={si}>{nodes}</div>;
      })}
    </div>
  );
}

// ─── Message row ──────────────────────────────────────────────────────────────

function MessageRow({
  msg,
  userImage,
}: {
  msg: Message;
  userImage?: string | null;
}) {
  const isUser = msg.role === "user";
  return (
    <div className={`group flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className="mt-0.5 shrink-0">
        {isUser ? (
          userImage ? (
            <NextImage
              src={userImage}
              alt="Avatar"
              width={28}
              height={28}
              className="h-7 w-7 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500/20 text-[10px] font-bold text-blue-400">
              U
            </div>
          )
        ) : (
          <div className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[10px] font-bold text-white/40">
            AI
          </div>
        )}
      </div>

      <div
        className={`flex max-w-[85%] flex-col gap-1.5 ${isUser ? "items-end" : "items-start"}`}
      >
        {msg.localImageUrl && (
          <img
            src={msg.localImageUrl}
            alt="Attached"
            className="max-h-64 rounded-xl border border-white/10 object-contain"
          />
        )}
        {!msg.localImageUrl && msg.hasImage && (
          <div className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-white/40">
            <ImageIcon className="h-3.5 w-3.5" /> Image attached
          </div>
        )}

        {msg.content && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm ${
              isUser
                ? "rounded-tr-sm bg-blue-600 text-white"
                : "rounded-tl-sm border border-white/[0.08] bg-white/[0.04] text-white/90"
            }`}
          >
            {isUser ? (
              <p className="whitespace-pre-wrap leading-relaxed">
                {msg.content}
              </p>
            ) : (
              <MessageBody content={msg.content} />
            )}
          </div>
        )}

        <div
          className={`flex items-center gap-2 px-0.5 ${isUser ? "flex-row-reverse" : ""}`}
        >
          <span className="text-[10px] text-white/20">
            {formatTime(msg.createdAt)}
          </span>
          {msg.content && (
            <CopyButton
              text={msg.content}
              className="opacity-0 text-white/25 transition-all group-hover:opacity-100 hover:text-white/60"
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Suggestions ──────────────────────────────────────────────────────────────

const MODELS: { id: string; label: string; provider: string }[] = [
  {
    id: "google/gemini-2.0-flash-exp:free",
    label: "Gemini 2.0 Flash",
    provider: "Google",
  },
  {
    id: "google/gemma-4-31b-it:free",
    label: "Gemma 4 31B",
    provider: "Google",
  },
  {
    id: "google/gemma-4-26b-a4b-it:free",
    label: "Gemma 4 26B (MoE)",
    provider: "Google",
  },
  {
    id: "nvidia/nemotron-3-super-120b-a12b:free",
    label: "Nemotron 3 Super 120B",
    provider: "NVIDIA",
  },
  {
    id: "nvidia/nemotron-3-nano-30b-a3b:free",
    label: "Nemotron 3 Nano 30B",
    provider: "NVIDIA",
  },
  {
    id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
    label: "Nemotron Nano Omni 30B",
    provider: "NVIDIA",
  },
  {
    id: "nvidia/nemotron-nano-12b-v2-vl:free",
    label: "Nemotron Nano 12B VL",
    provider: "NVIDIA",
  },
  {
    id: "nvidia/nemotron-nano-9b-v2:free",
    label: "Nemotron Nano 9B",
    provider: "NVIDIA",
  },
  { id: "openai/gpt-oss-120b:free", label: "GPT OSS 120B", provider: "OpenAI" },
  { id: "openai/gpt-oss-20b:free", label: "GPT OSS 20B", provider: "OpenAI" },
  { id: "poolside/laguna-m.1:free", label: "Laguna M.1", provider: "Poolside" },
  {
    id: "poolside/laguna-xs.2:free",
    label: "Laguna XS.2",
    provider: "Poolside",
  },
  { id: "qwen/qwen3-coder:free", label: "Qwen3 Coder", provider: "Qwen" },
  {
    id: "minimax/minimax-m2.5:free",
    label: "MiniMax M2.5",
    provider: "MiniMax",
  },
  { id: "z-ai/glm-4.5-air:free", label: "GLM 4.5 Air", provider: "Z-AI" },
  {
    id: "inclusionai/ring-2.6-1t:free",
    label: "Ring 2.6 1T",
    provider: "InclusionAI",
  },
  { id: "baidu/cobuddy:free", label: "CoBuddy", provider: "Baidu" },
];

function ModelSelect({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = MODELS.find((m) => m.id === value) ?? MODELS[0];

  useEffect(() => {
    if (!open) return;
    const onMouse = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onMouse);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onMouse);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const groups = Array.from(
    MODELS.reduce((map, m) => {
      map.set(m.provider, [...(map.get(m.provider) ?? []), m]);
      return map;
    }, new Map<string, typeof MODELS>()),
  );

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className="flex max-w-[160px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-white/40 transition-colors hover:bg-white/[0.05] hover:text-white/70 disabled:opacity-30"
      >
        <span className="truncate">{current.label}</span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 z-50 mb-2 w-60 overflow-hidden rounded-xl border border-white/[0.1] bg-black shadow-2xl shadow-black/80">
          <div className="max-h-80 overflow-y-auto [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-black [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/10">
            {groups.map(([provider, items], gi) => (
              <div key={provider}>
                {gi > 0 && (
                  <div className="mx-3 border-t border-white/[0.06]" />
                )}
                <p className="px-3 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-widest text-white/20">
                  {provider}
                </p>
                {items.map((m) => {
                  const active = m.id === value;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onChange(m.id);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition-colors hover:bg-white/[0.05] ${
                        active ? "text-blue-400" : "text-white/55"
                      }`}
                    >
                      <div className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                        {active && <Check className="h-3.5 w-3.5" />}
                      </div>
                      {m.label}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const SUGGESTIONS = [
  "What artifacts does HX leave behind?",
  "How to detect Susano bypass in process list?",
  "Explain TZ vs TZX detection differences",
  "What does a RedEngine install look like?",
  "Walk me through a full PC check procedure",
  "How do color bots evade detection?",
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AiChatPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [input, setInput] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [model, setModel] = useState("openai/gpt-oss-120b:free");

  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const atBottomRef = useRef(true);
  const accumulatedRef = useRef("");

  useEffect(() => {
    fetch("/api/chat/sessions")
      .then((r) => r.json())
      .then(setSessions)
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    setLoadingMsgs(true);
    fetch(`/api/chat/sessions/${activeId}`)
      .then((r) => r.json())
      .then((data) => {
        setMessages(Array.isArray(data) ? data : []);
        setLoadingMsgs(false);
      })
      .catch(() => setLoadingMsgs(false));
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    if (atBottomRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: "instant" });
    }
  }, [streamText]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  function handleScroll() {
    const el = messagesRef.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    atBottomRef.current = near;
    setShowScrollBtn(!near);
  }

  function selectSession(id: string) {
    setActiveId(id);
    setSidebarOpen(false);
    setError(null);
  }

  async function deleteSession(id: string) {
    await fetch(`/api/chat/sessions/${id}`, { method: "DELETE" });
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
  }

  function processImageFile(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
      setImageName(file.name);
    };
    reader.readAsDataURL(file);
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) processImageFile(file);
    e.target.value = "";
  }

  function handleDragOver(e: React.DragEvent) {
    if (
      [...e.dataTransfer.items].some(
        (i) => i.kind === "file" && i.type.startsWith("image/"),
      )
    ) {
      e.preventDefault();
      setDragOver(true);
    }
  }

  function handleDragLeave(e: React.DragEvent) {
    if (
      !e.relatedTarget ||
      !e.currentTarget.contains(e.relatedTarget as Node)
    ) {
      setDragOver(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = [...e.dataTransfer.files].find((f) =>
      f.type.startsWith("image/"),
    );
    if (file) processImageFile(file);
  }

  function handlePaste(e: React.ClipboardEvent) {
    for (const item of Array.from(e.clipboardData.items)) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          processImageFile(file);
          e.preventDefault();
          break;
        }
      }
    }
  }

  function stopStreaming() {
    abortRef.current?.abort();
  }

  async function send() {
    if ((!input.trim() && !image) || sending) return;

    const msgText = input.trim();
    const msgImage = image;

    setInput("");
    setImage(null);
    setImageName(null);
    setSending(true);
    setStreamText("");
    setError(null);
    accumulatedRef.current = "";

    setMessages((prev) => [
      ...prev,
      {
        id: `opt-${Date.now()}`,
        role: "user",
        content: msgText,
        hasImage: !!msgImage,
        localImageUrl: msgImage ?? undefined,
        createdAt: Date.now(),
      },
    ]);

    abortRef.current = new AbortController();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          sessionId: activeId ?? undefined,
          message: msgText,
          imageBase64: msgImage ?? undefined,
          model,
        }),
      });

      if (!res.ok || !res.body) throw new Error("Request failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let firstEvent = true;
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6).trim();
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            if (firstEvent && "sessionId" in parsed) {
              firstEvent = false;
              const { sessionId, isNewSession } = parsed as {
                sessionId: string;
                isNewSession: boolean;
              };
              if (sessionId !== activeId) {
                setActiveId(sessionId);
                if (isNewSession) {
                  setSessions((prev) => [
                    {
                      id: sessionId,
                      userId: "",
                      title: msgText.slice(0, 60) || "New Chat",
                      createdAt: Date.now(),
                      updatedAt: Date.now(),
                    },
                    ...prev,
                  ]);
                }
              }
            } else if (parsed.text) {
              accumulatedRef.current += parsed.text;
              setStreamText(accumulatedRef.current);
            }
          } catch {
            /* ignore malformed chunks */
          }
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          content: accumulatedRef.current,
          createdAt: Date.now(),
        },
      ]);
      fetch("/api/chat/sessions")
        .then((r) => r.json())
        .then(setSessions)
        .catch(console.error);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        if (accumulatedRef.current) {
          setMessages((prev) => [
            ...prev,
            {
              id: `ai-${Date.now()}`,
              role: "assistant",
              content: accumulatedRef.current,
              createdAt: Date.now(),
            },
          ]);
        }
      } else {
        setError("Failed to send. Please try again.");
        setMessages((prev) => prev.filter((m) => !m.id.startsWith("opt-")));
      }
    } finally {
      setSending(false);
      setStreamText("");
      abortRef.current = null;
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const { data: authSession } = authClient.useSession();
  const userImage = authSession?.user?.image ?? null;

  const activeTitle =
    sessions.find((s) => s.id === activeId)?.title ?? "AI Chat";
  const sessionGroups = groupSessions(sessions);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden lg:h-screen">
      {/* Sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sessions sidebar ──────────────────────────────── */}
      <aside
        className={`fixed bottom-0 left-0 top-14 z-30 flex w-64 flex-col border-r border-white/[0.07] bg-black transition-transform duration-200 lg:relative lg:top-auto lg:z-auto lg:h-full lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-3">
          <button
            onClick={() => {
              setActiveId(null);
              setMessages([]);
              setSidebarOpen(false);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-sm text-white/50 transition-all hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-white/80"
          >
            <Plus className="h-4 w-4 text-blue-400" />
            New chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {sessions.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <p className="text-xs text-white/25">No chats yet</p>
              <p className="mt-1 text-[10px] text-white/15">Start one above</p>
            </div>
          ) : (
            sessionGroups.map((group) => (
              <div key={group.label} className="mb-4">
                <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-widest text-white/20">
                  {group.label}
                </p>
                {group.items.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => selectSession(s.id)}
                    className={`group flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 transition-colors hover:bg-white/[0.04] ${
                      activeId === s.id
                        ? "bg-blue-500/10 text-blue-400"
                        : "text-white/45"
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    <span className="flex-1 truncate text-xs leading-snug">
                      {s.title}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSession(s.id);
                      }}
                      className="invisible shrink-0 rounded p-0.5 text-white/20 transition-colors hover:text-red-400 group-hover:visible"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </aside>

      {/* ── Main area ─────────────────────────────────────── */}
      <div
        className="relative flex min-w-0 flex-1 flex-col overflow-hidden"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Drag overlay */}
        {dragOver && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 border-2 border-dashed border-blue-500/40 bg-blue-500/[0.06] backdrop-blur-[2px]">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-500/10">
              <ImageIcon className="h-8 w-8 text-blue-400/70" />
            </div>
            <p className="text-sm font-medium text-blue-400/80">
              Drop image to attach
            </p>
          </div>
        )}

        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((o) => !o)}
              className="text-white/35 transition-colors hover:text-white lg:hidden"
            >
              <AlignJustify className="h-4 w-4" />
            </button>
            <span className="max-w-xs truncate text-sm font-semibold text-white/70">
              {activeTitle}
            </span>
          </div>
        </div>

        {/* Messages */}
        <div
          ref={messagesRef}
          onScroll={handleScroll}
          className="relative flex-1 overflow-y-auto"
        >
          {!activeId && messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-6 px-6 py-10 text-center">
              <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-500/15 to-blue-600/5">
                  <MessageSquare className="h-8 w-8 text-blue-400" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                </span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  FiveM Detection AI
                </h2>
                <p className="mt-2 max-w-sm text-sm text-white/40">
                  Ask about cheats, detection methods, PC check procedures, or
                  drag in a screenshot for analysis.
                </p>
              </div>
              <div className="grid w-full max-w-lg grid-cols-1 gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => {
                      setInput(q);
                      textareaRef.current?.focus();
                    }}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-left text-xs text-white/45 transition-all hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-white/75"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
              {loadingMsgs ? (
                <div className="space-y-6">
                  {[0.7, 0.5, 0.8].map((w, i) => (
                    <div
                      key={i}
                      className={`flex gap-3 ${i % 2 === 1 ? "flex-row-reverse" : ""}`}
                    >
                      <div className="h-7 w-7 shrink-0 animate-pulse rounded-full bg-white/5" />
                      <div
                        className="flex flex-col gap-2"
                        style={{ width: `${w * 100}%` }}
                      >
                        <div className="h-4 w-full animate-pulse rounded-lg bg-white/5" />
                        <div className="h-4 w-4/5 animate-pulse rounded-lg bg-white/5" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <MessageRow key={msg.id} msg={msg} userImage={userImage} />
                  ))}

                  {sending && (
                    <div className="group flex gap-3">
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[10px] font-bold text-white/40">
                        AI
                      </div>
                      <div className="max-w-[85%]">
                        <div className="rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm text-white/90">
                          {streamText ? (
                            <MessageBody content={streamText} />
                          ) : (
                            <div className="flex gap-1 py-0.5">
                              {[0, 180, 360].map((d) => (
                                <span
                                  key={d}
                                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-white/40"
                                  style={{ animationDelay: `${d}ms` }}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
              <div ref={bottomRef} />
            </div>
          )}

          {/* Scroll to bottom */}
          {showScrollBtn && (
            <button
              onClick={() => {
                atBottomRef.current = true;
                setShowScrollBtn(false);
                bottomRef.current?.scrollIntoView({ behavior: "smooth" });
              }}
              className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/10 bg-black px-3 py-1.5 text-xs text-white/50 shadow-xl transition-all hover:border-white/20 hover:text-white"
            >
              <ChevronDown className="h-3.5 w-3.5" />
              Latest
            </button>
          )}
        </div>

        {/* ── Input area ───────────────────────────────────── */}
        <div className="shrink-0 border-t border-white/[0.07] px-4 py-4">
          <div className="mx-auto max-w-3xl space-y-2.5">
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.07] px-3 py-2 text-xs text-red-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span className="flex-1">{error}</span>
                <button
                  onClick={() => setError(null)}
                  className="text-red-400/50 hover:text-red-400"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Image preview */}
            {image && (
              <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
                <div className="relative shrink-0">
                  <img
                    src={image}
                    alt="Preview"
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                  <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-white/10" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-white/60">
                    {imageName}
                  </p>
                  <p className="text-[10px] text-white/25">
                    Attached · analyzed with vision AI
                  </p>
                </div>
                <button
                  onClick={() => {
                    setImage(null);
                    setImageName(null);
                  }}
                  className="shrink-0 rounded-lg p-1.5 text-white/25 transition-colors hover:bg-white/5 hover:text-white/60"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Input box */}
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] transition-colors focus-within:border-white/[0.15]">
              <div className="px-4 pt-3">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onPaste={handlePaste}
                  placeholder="Ask anything about FiveM cheat detection…"
                  disabled={sending}
                  rows={1}
                  className="w-full resize-none bg-transparent text-sm leading-relaxed text-white placeholder:text-white/20 focus:outline-none disabled:opacity-50 max-h-40 overflow-y-auto"
                />
              </div>

              {/* Toolbar */}
              <div className="flex items-center justify-between px-3 pb-2.5 pt-2">
                <div className="flex items-center gap-1">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <ModelSelect
                    value={model}
                    onChange={setModel}
                    disabled={sending}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={sending}
                    title="Attach image — or drag & drop / paste"
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-white/30 transition-colors hover:bg-white/[0.05] hover:text-white/60 disabled:opacity-30"
                  >
                    <Paperclip className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden text-[10px] text-white/15 sm:block">
                    {input.length > 0
                      ? `${input.length} chars`
                      : "⏎ send · ⇧⏎ newline"}
                  </span>
                  {sending ? (
                    <button
                      type="button"
                      onClick={stopStreaming}
                      className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/55 transition-all hover:border-white/20 hover:text-white"
                    >
                      <Square className="h-3 w-3 fill-current" />
                      Stop
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={send}
                      disabled={!input.trim() && !image}
                      className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Send className="h-3 w-3" />
                      Send
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
