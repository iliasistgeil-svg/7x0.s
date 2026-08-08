import { getChangelogs } from "@/lib/changelogs";
import { Timeline } from "@/components/ui/timeline";
import { ScrollText } from "lucide-react";

export default async function ChangelogsPage() {
  const changelogs = await getChangelogs();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Changelogs</h1>
        <p className="mt-1 text-sm text-white/40">
          All updates and changes to 7x0.
        </p>
      </div>

      {changelogs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-white/[0.02] py-20 text-center">
          <ScrollText className="mb-3 h-8 w-8 text-white/20" />
          <p className="text-sm text-white/40">No changelogs yet.</p>
        </div>
      ) : (
        <div className="relative w-full overflow-clip">
          <Timeline
            data={changelogs.map((log) => ({
              title: log.date,
              content: (
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-blue-500/15 px-2 py-0.5 font-mono text-xs font-medium text-blue-400">
                      {log.version}
                    </span>
                  </div>
                  <h3 className="font-semibold text-white">{log.title}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-white/60">
                    {log.content}
                  </p>
                </div>
              ),
            }))}
          />
        </div>
      )}
    </div>
  );
}
