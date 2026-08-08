"use client";

import { useEffect } from "react";

export default function GlobalError({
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
    <html lang="en">
      <body className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-6 text-center">
        <p className="text-sm font-semibold tracking-widest text-blue-400 uppercase mb-4">
          500
        </p>
        <h1
          style={{
            background:
              "linear-gradient(90deg,#ffffff 0%,#93c5fd 40%,#3b82f6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
          className="text-6xl font-black tracking-tighter mb-4"
        >
          Something went wrong
        </h1>
        <p className="text-white/50 text-lg max-w-md mb-10">
          A critical error occurred. You can try reloading the page.
        </p>
        <button
          onClick={unstable_retry}
          className="inline-flex items-center gap-2 rounded-md bg-blue-500 px-5 py-2.5 text-sm font-semibold tracking-tighter text-white transition-all duration-300 hover:bg-blue-600"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
