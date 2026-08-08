"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold tracking-widest text-blue-400 uppercase mb-4">
        500
      </p>
      <h1 className="bg-[linear-gradient(90deg,#ffffff_0%,#93c5fd_40%,#3b82f6_100%)] bg-clip-text text-transparent text-6xl font-black tracking-tighter mb-4">
        Something went wrong
      </h1>
      <p className="text-white/50 text-lg max-w-md mb-10">
        An unexpected error occurred. You can try again or return to the home
        page.
      </p>
      <div className="flex items-center gap-4">
        <button
          onClick={unstable_retry}
          className="group relative inline-flex items-center gap-2 overflow-hidden rounded-md bg-blue-500 px-5 py-2.5 text-sm font-semibold tracking-tighter text-white ring-offset-current transition-all duration-300 ease-out hover:ring-2 hover:ring-blue-500 hover:ring-offset-2"
        >
          <span className="absolute right-0 -mt-12 h-32 w-8 translate-x-12 rotate-12 bg-white/10 transition-all duration-1000 ease-out group-hover:-translate-x-44" />
          Try again
        </button>
        <Link
          href="/"
          className="text-sm text-white/50 transition-colors hover:text-white"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
