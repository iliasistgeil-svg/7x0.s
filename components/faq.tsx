"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "What is 7x0?",
    a: "7x0 is the ultimate learning hub for FiveM PC checkers. It provides guides, tools, and AI-powered assistance to help you identify cheat software, bypasses, and detection techniques used in FiveM servers.",
  },
  {
    q: "How do I get access to the platform?",
    a: "Sign in with your Discord account on the 7x0 dashboard. You do not need to join the 7x0 Discord server to access the platform.",
  },
  {
    q: "What tools are available on the dashboard?",
    a: "The dashboard includes AI Chat for detection questions, How To guides covering 17+ cheat tools, File Analysis for inspecting EXE/DLL/PE files, a PC Check Quiz, Leaderboard, Strings extractor, and more.",
  },
  {
    q: "How does the AI Chat work?",
    a: "The AI Chat is powered by a large language model fine-tuned on FiveM cheat detection knowledge. You can ask it anything about specific cheat tools, detection methods, bypass techniques, or how to interpret results during a PC check.",
  },
  {
    q: "What is the PC Check Quiz?",
    a: "The PC Check Quiz tests your knowledge on cheat tools, detection signatures, and PC check methodology. You earn XP for correct answers and appear on the global leaderboard.",
  },
  {
    q: "What file types does File Analysis support?",
    a: "File Analysis supports EXE, DLL, PNG, and various other file types. It extracts hashes, PE headers, entropy values, metadata, and can run an AI verdict on suspicious files.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-3xl px-6 py-32 md:px-8">
      {/* Header */}
      <div className="mb-16 text-center">
        <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Frequently asked questions
        </h2>
        <p className="mt-4 text-base text-white/50">
          We are here to help you with any questions you may have. If you
          don&apos;t find what you need, join our{" "}
          <a
            href="https://discord.gg/jsEB4BVa4"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 underline underline-offset-2 hover:text-blue-300 transition-colors"
          >
            Discord server
          </a>
          .
        </p>
      </div>

      {/* Items */}
      <div className="space-y-3">
        {faqs.map((faq, i) => {
          const isOpen = open === i;
          return (
            <div
              key={i}
              className={`rounded-2xl border transition-colors duration-200 ${
                isOpen
                  ? "border-white/[0.1] bg-white/[0.04]"
                  : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.03]"
              }`}
            >
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <span className="text-sm font-semibold text-white pr-4">
                  {faq.q}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-white/40 transition-transform duration-300 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Answer with smooth height animation */}
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isOpen ? "max-h-48 opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <p className="px-5 pb-5 text-sm leading-relaxed text-white/50">
                  {faq.a}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
