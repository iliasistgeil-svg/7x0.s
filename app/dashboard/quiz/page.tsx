"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  Zap,
  RotateCcw,
  ShieldAlert,
  Eye,
  FileSearch,
  Monitor,
  BookOpen,
  ArrowLeft,
} from "lucide-react";
import {
  getQuestionsForCategory,
  QuizQuestion,
  QuizCategory,
  QuizCategoryMeta,
  CATEGORIES,
  XP_PER_CORRECT,
  QUESTIONS_PER_SESSION,
} from "@/lib/quiz-questions";
import { QUESTIONS_DE, CATEGORIES_DE } from "@/lib/quiz-questions-de";
import { useLanguage } from "@/lib/language-context";
import { ui } from "@/lib/i18n";

const CATEGORY_ICONS: Record<QuizCategory, React.ReactNode> = {
  "cheat-tools": <ShieldAlert className="h-5 w-5" />,
  detection: <Eye className="h-5 w-5" />,
  "file-analysis": <FileSearch className="h-5 w-5" />,
  system: <Monitor className="h-5 w-5" />,
  basics: <BookOpen className="h-5 w-5" />,
};

type Phase = "select" | "playing" | "feedback" | "done";

function getCatLabel(cat: QuizCategoryMeta, lang: "en" | "de"): string {
  return lang === "de" ? CATEGORIES_DE[cat.id].label : cat.label;
}

function getCatDesc(cat: QuizCategoryMeta, lang: "en" | "de"): string {
  return lang === "de" ? CATEGORIES_DE[cat.id].description : cat.description;
}

function getQ(q: QuizQuestion, lang: "en" | "de") {
  const de = QUESTIONS_DE[q.id];
  if (lang === "de" && de) {
    return { question: de.question, options: de.options, explanation: de.explanation };
  }
  return { question: q.question, options: q.options as string[], explanation: q.explanation };
}

export default function QuizPage() {
  const { lang } = useLanguage();
  const t = ui[lang].quiz;

  const [phase, setPhase] = useState<Phase>("select");
  const [activeCat, setActiveCat] = useState<QuizCategoryMeta | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [sessionCorrect, setSessionCorrect] = useState(0);

  // All-time totals
  const [totalXp, setTotalXp] = useState<number | null>(null);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);

  useEffect(() => {
    fetch("/api/quiz/score")
      .then((r) => r.json())
      .then((d) => {
        setTotalXp(d.xp ?? 0);
        setTotalCorrect(d.correct ?? 0);
        setTotalAnswered(d.total ?? 0);
      });
  }, []);

  function startCategory(cat: QuizCategoryMeta) {
    setActiveCat(cat);
    setQuestions(getQuestionsForCategory(cat.id));
    setCurrent(0);
    setSelected(null);
    setSessionCorrect(0);
    setPhase("playing");
  }

  function handleAnswer(idx: number) {
    if (phase !== "playing") return;
    setSelected(idx);
    setPhase("feedback");
    const isCorrect = idx === questions[current].correct;
    if (isCorrect) setSessionCorrect((c) => c + 1);

    setTimeout(() => {
      if (current + 1 >= questions.length) {
        finishQuiz(isCorrect ? sessionCorrect + 1 : sessionCorrect);
      } else {
        setCurrent((c) => c + 1);
        setSelected(null);
        setPhase("playing");
      }
    }, 1400);
  }

  async function finishQuiz(finalCorrect: number) {
    setPhase("done");
    const xpEarned = finalCorrect * XP_PER_CORRECT;
    const res = await fetch("/api/quiz/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ xpEarned, correct: finalCorrect, total: questions.length }),
    });
    const data = await res.json();
    setTotalXp(data.xp ?? 0);
    setTotalCorrect(data.correct ?? 0);
    setTotalAnswered(data.total ?? 0);
  }

  // ── SELECT SCREEN ──────────────────────────────────────────────
  if (phase === "select") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10">
            <Zap className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t.title}</h1>
            <p className="text-sm text-white/40">{t.subtitle}</p>
          </div>
        </div>

        {/* Category cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => startCategory(cat)}
              className="group flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-6 text-left transition-all hover:border-white/[0.12] hover:bg-white/[0.05] active:scale-[0.98]"
            >
              {/* Icon */}
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${cat.iconBg} ${cat.iconColor}`}>
                {CATEGORY_ICONS[cat.id]}
              </div>

              {/* Label + title + desc */}
              <div className="flex-1">
                <p className={`mb-1 text-[11px] font-semibold uppercase tracking-widest ${cat.color}`}>
                  {cat.id.replace("-", " ")}
                </p>
                <p className="text-lg font-bold text-white">{getCatLabel(cat, lang)}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/40">{getCatDesc(cat, lang)}</p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-white/20">
                  {t.questionsXp(QUESTIONS_PER_SESSION, QUESTIONS_PER_SESSION * XP_PER_CORRECT)}
                </span>
                <span className={`text-sm font-semibold transition-all group-hover:translate-x-0.5 ${cat.color}`}>
                  {t.start}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Stats row */}
        {totalAnswered > 0 && (
          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
              <p className="text-xl font-black text-yellow-400">{totalXp}</p>
              <p className="text-[11px] text-white/30 uppercase tracking-wide mt-1">{t.totalXp}</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
              <p className="text-xl font-black text-green-400">{totalCorrect}</p>
              <p className="text-[11px] text-white/30 uppercase tracking-wide mt-1">{t.correct}</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
              <p className="text-xl font-black text-white/50">{totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0}%</p>
              <p className="text-[11px] text-white/30 uppercase tracking-wide mt-1">{t.accuracy}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── DONE SCREEN ────────────────────────────────────────────────
  if (phase === "done" && activeCat) {
    const xpEarned = sessionCorrect * XP_PER_CORRECT;
    const pct = Math.round((sessionCorrect / questions.length) * 100);
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className={`rounded-2xl border p-8 text-center ${activeCat.border} ${activeCat.bg}`}>
          <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${activeCat.iconBg} ${activeCat.iconColor}`}>
            {CATEGORY_ICONS[activeCat.id]}
          </div>
          <p className={`text-sm font-semibold uppercase tracking-widest ${activeCat.color} mb-2`}>{getCatLabel(activeCat, lang)}</p>
          <p className="text-5xl font-black text-white mb-1">{sessionCorrect}/{questions.length}</p>
          <p className="text-white/40 text-sm mb-6">{t.percentCorrect(pct)}</p>
          <div className="inline-flex items-center gap-2 rounded-full bg-yellow-500/15 border border-yellow-500/20 px-5 py-2 mb-6">
            <Zap className="h-4 w-4 text-yellow-400" />
            <span className="font-bold text-yellow-300">{t.xpEarned(xpEarned)}</span>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="rounded-xl border border-white/[0.06] bg-black/20 p-3 text-center">
              <p className="text-lg font-black text-yellow-400">{totalXp}</p>
              <p className="text-[10px] text-white/25 uppercase mt-0.5">{t.totalXp}</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-black/20 p-3 text-center">
              <p className="text-lg font-black text-green-400">{totalCorrect}</p>
              <p className="text-[10px] text-white/25 uppercase mt-0.5">{t.allTimeCorrect}</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-black/20 p-3 text-center">
              <p className="text-lg font-black text-white/50">{totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0}%</p>
              <p className="text-[10px] text-white/25 uppercase mt-0.5">{t.accuracy}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => startCategory(activeCat)}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-white/[0.06] border border-white/[0.08] py-3 text-sm font-semibold text-white transition hover:bg-white/[0.09]"
            >
              <RotateCcw className="h-4 w-4" /> {t.retry}
            </button>
            <button
              onClick={() => setPhase("select")}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              <Zap className="h-4 w-4" /> {t.newTopic}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── PLAYING / FEEDBACK ─────────────────────────────────────────
  const q = questions[current];
  const qLocalized = getQ(q, lang);
  const progress = (current / questions.length) * 100;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      {/* Top bar */}
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => setPhase("select")}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-white/40 hover:text-white transition"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1">
          <div className="flex justify-between text-xs text-white/30 mb-1.5">
            <span className={activeCat?.color}>{activeCat ? getCatLabel(activeCat, lang) : ""}</span>
            <span className="flex items-center gap-1">
              <Zap className="h-3 w-3 text-yellow-400" />
              {sessionCorrect * XP_PER_CORRECT} XP · {current + 1}/{questions.length}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${activeCat?.barColor ?? "bg-blue-500"}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question */}
      <div className={`mb-6 rounded-xl border p-6 ${activeCat?.border ?? "border-white/[0.07]"} ${activeCat?.bg ?? "bg-white/[0.02]"}`}>
        <p className="text-lg font-semibold leading-snug text-white">{qLocalized.question}</p>
      </div>

      {/* Options */}
      <div className="space-y-3">
        {qLocalized.options.map((option, idx) => {
          const isCorrect = idx === q.correct;
          const isSelected = idx === selected;
          let cls = "border-white/[0.08] bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05] cursor-pointer";
          if (phase === "feedback") {
            if (isCorrect) cls = "border-green-500/50 bg-green-500/[0.08] cursor-default";
            else if (isSelected) cls = "border-red-500/50 bg-red-500/[0.08] cursor-default";
            else cls = "border-white/[0.04] bg-white/[0.01] opacity-40 cursor-default";
          }
          return (
            <button
              key={idx}
              onClick={() => handleAnswer(idx)}
              disabled={phase === "feedback"}
              className={`w-full flex items-center gap-4 rounded-xl border px-5 py-3.5 text-left transition-all ${cls}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 text-xs font-bold text-white/40 bg-white/[0.04]">
                {String.fromCharCode(65 + idx)}
              </span>
              <span className="flex-1 text-sm font-medium text-white">{option}</span>
              {phase === "feedback" && isCorrect && <CheckCircle className="h-5 w-5 shrink-0 text-green-400" />}
              {phase === "feedback" && isSelected && !isCorrect && <XCircle className="h-5 w-5 shrink-0 text-red-400" />}
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {phase === "feedback" && (
        <div className={`mt-5 rounded-xl border px-5 py-3.5 text-sm ${
          selected === q.correct
            ? "border-green-500/20 bg-green-500/[0.05] text-green-300"
            : "border-red-500/20 bg-red-500/[0.05] text-red-300"
        }`}>
          <span className="font-semibold">{selected === q.correct ? t.correctLabel : t.wrongLabel}</span>
          <span className="text-white/50">{qLocalized.explanation}</span>
        </div>
      )}
    </div>
  );
}
