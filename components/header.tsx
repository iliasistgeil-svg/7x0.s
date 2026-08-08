"use client";

import { useState } from "react";
import Link from "next/link";
import { AlignJustify, X } from "lucide-react";

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="fixed left-0 top-0 z-50 w-full animate-fade-in border-b border-white/10 backdrop-blur-[12px] [--animation-delay:600ms]">
        <div className="mx-auto flex h-[3.5rem] max-w-screen-xl items-center justify-between px-6">
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold">
              <span className="bg-[linear-gradient(90deg,#ffffff_0%,#93c5fd_40%,#3b82f6_100%)] bg-clip-text text-transparent font-black italic pr-1">
                7x0
              </span>
            </Link>
          </div>
          <div className="ml-auto flex h-full items-center">
            <Link
              href="/tos"
              className="mr-6 hidden text-sm text-white/80 transition-colors hover:text-white md:block"
            >
              Terms of Service
            </Link>
            <Link
              href="/privacy"
              className="mr-6 hidden text-sm text-white/80 transition-colors hover:text-white md:block"
            >
              Privacy Policy
            </Link>
            <Link
              href="/dashboard"
              className="group relative flex h-8 items-center cursor-pointer overflow-hidden rounded-md bg-blue-500 px-4 text-sm font-semibold tracking-tighter text-white ring-offset-current transition-all duration-300 ease-out hover:ring-2 hover:ring-blue-500 hover:ring-offset-2"
            >
              <span className="absolute right-0 -mt-12 h-32 w-8 translate-x-12 rotate-12 bg-white/10 transition-all duration-1000 ease-out group-hover:-translate-x-36" />
              <p>Dashboard</p>
            </Link>
          </div>
          <button
            className="ml-6 md:hidden cursor-pointer"
            onClick={() => setOpen(true)}
          >
            <span className="sr-only">Toggle menu</span>
            <AlignJustify className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile nav overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-200 md:hidden ${
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setOpen(false)}
      />

      <nav
        className={`fixed left-0 top-0 z-50 h-screen w-72 border-r border-white/10 bg-black transition-transform duration-200 md:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Nav header */}
        <div className="flex h-[3.5rem] items-center justify-between border-b border-white/10 px-6">
          <Link
            href="/"
            className="text-xl font-bold"
            onClick={() => setOpen(false)}
          >
            <span className="bg-[linear-gradient(90deg,#ffffff_0%,#93c5fd_40%,#3b82f6_100%)] bg-clip-text text-transparent font-black italic pr-1">
              7x0
            </span>
          </Link>
          <button
            className="cursor-pointer text-white/50 hover:text-white"
            onClick={() => setOpen(false)}
          >
            <span className="sr-only">Close menu</span>
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Links */}
        <ul className="flex flex-col px-4 pt-2">
          <li>
            <Link
              href="/tos"
              onClick={() => setOpen(false)}
              className="flex items-center rounded-lg px-3 py-3 text-base font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
            >
              Terms of Service
            </Link>
          </li>
          <li>
            <Link
              href="/privacy"
              onClick={() => setOpen(false)}
              className="flex items-center rounded-lg px-3 py-3 text-base font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
            >
              Privacy Policy
            </Link>
          </li>
        </ul>

        <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-4">
          <Link
            href="/dashboard"
            onClick={() => setOpen(false)}
            className="flex w-full items-center justify-center rounded-md bg-blue-500 py-2.5 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
          >
            Dashboard
          </Link>
        </div>
      </nav>
    </>
  );
}
