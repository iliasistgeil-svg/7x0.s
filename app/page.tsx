import {
  ArrowRight,
  Shield,
  Search,
  Lock,
  Terminal,
  Eye,
  Key,
  Zap,
  Filter,
  Crosshair,
  Cpu,
  ShieldAlert,
  Flame,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import Header from "@/components/header";
import Footer from "@/components/footer";
import LineWaves from "@/components/LineWaves";
import FAQ from "@/components/faq";
import AnimateIn from "@/components/animate-in";

const heroMarqueeIcons: { Icon: LucideIcon; gradient: string }[] = [
  { Icon: Shield,    gradient: "from-blue-500 via-blue-400 to-cyan-500" },
  { Icon: Search,    gradient: "from-sky-400 via-blue-500 to-indigo-600" },
  { Icon: Lock,      gradient: "from-indigo-500 via-blue-500 to-blue-600" },
  { Icon: Terminal,  gradient: "from-cyan-400 via-sky-500 to-blue-500" },
  { Icon: Eye,       gradient: "from-blue-400 via-sky-500 to-blue-600" },
];

const cardMarqueeIcons: { Icon: LucideIcon; gradient: string }[] = [
  { Icon: Zap,        gradient: "from-blue-500 via-sky-400 to-cyan-500" },
  { Icon: Filter,     gradient: "from-indigo-500 via-blue-500 to-sky-400" },
  { Icon: Crosshair,  gradient: "from-sky-400 via-blue-400 to-indigo-500" },
  { Icon: Cpu,        gradient: "from-blue-400 via-sky-500 to-blue-600" },
  { Icon: ShieldAlert,gradient: "from-cyan-400 via-blue-500 to-indigo-600" },
];

type Feature = {
  title: string;
  description: string;
  Icon: LucideIcon;
  imageSrc?: string;
  href?: string;
};

const features: Feature[] = [
  {
    title: "HX",
    description:
      "Detection tips and insights for identifying HX usage during FiveM PC checks.",
    Icon: Terminal,
    imageSrc: "/assets/HXFiveMSoftware.png",
  },
  {
    title: "Susano",
    description:
      "Learn Susano's detection signatures and what to look for during player checks.",
    Icon: ShieldAlert,
    imageSrc: "/assets/SusanoFiveMSoftware.png",
  },
  {
    title: "Ambani",
    description:
      "Understanding how Ambani works and how PC checkers can identify it.",
    Icon: Filter,
    imageSrc: "/assets/AmbaniFiveMSoftware.png",
  },
  {
    title: "KaZo",
    description:
      "Comprehensive breakdown of KaZo's behavior and detection methods.",
    Icon: Eye,
    imageSrc: "/assets/KazoFiveMSoftware.png",
  },
  {
    title: "Keyser",
    description:
      "How Keyser operates and what PC checkers look for to flag it during checks.",
    Icon: Key,
    imageSrc: "/assets/KeyserFiveMSoftware.png",
  },
  {
    title: "TZ / TZX",
    description:
      "Guide on TZ and TZX variants — their behavior patterns and detection strategies.",
    Icon: Zap,
    imageSrc: "/assets/TZFiveMSoftware.png",
  },
  {
    title: "Seryx",
    description:
      "Deep dive into Seryx's architecture and effective detection methodology.",
    Icon: Flame,
    imageSrc: "/assets/SeryxFiveMSoftware.png",
  },
  {
    title: "Color & Trigger Bots",
    description:
      "Tips on identifying color-based aim assistance and trigger bot behavior.",
    Icon: Crosshair,
    imageSrc: "/assets/StradaAnticheat-ezgif.com-video-to-gif-converter.gif",
  },
];

function MarqueeRow({
  icons,
  reverse = false,
}: {
  icons: typeof heroMarqueeIcons;
  reverse?: boolean;
}) {
  return (
    <div
      className={`flex shrink-0 justify-around [gap:var(--gap)] animate-marquee flex-row ${reverse ? "[animation-direction:reverse]" : ""}`}
    >
      {icons.map(({ Icon, gradient }, i) => (
        <div
          key={i}
          className="relative size-20 cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-4 transform-gpu"
        >
          <Icon className="size-full" aria-hidden="true" />
          <div
            className={`pointer-events-none absolute left-1/2 top-1/2 h-1/2 w-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible rounded-full bg-gradient-to-r ${gradient} opacity-70 blur-[20px]`}
          />
        </div>
      ))}
    </div>
  );
}

function FeatureCard({
  title,
  description,
  Icon,
  imageSrc,
  href = "#",
}: Feature) {
  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl bg-background [box-shadow:0_0_0_1px_rgba(0,0,0,.03),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)] transform-gpu dark:bg-background dark:[border:1px_solid_rgba(255,255,255,.1)] dark:[box-shadow:0_-20px_80px_-20px_#ffffff1f_inset] col-span-3 lg:col-span-1">
      {imageSrc && (
        <div className="absolute inset-0">
          <Image
            src={imageSrc}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center transition-all duration-300 ease-out [mask-image:linear-gradient(to_top,transparent_15%,#000_60%)] group-hover:scale-105"
          />
        </div>
      )}
      <div className="pointer-events-none z-10 flex transform-gpu flex-col gap-1 p-6 transition-all duration-300 group-hover:-translate-y-10 mt-auto">
        <Icon
          className="h-12 w-12 origin-left transform-gpu text-neutral-700 transition-all duration-300 ease-in-out group-hover:scale-75"
          aria-hidden="true"
        />
        <h3 className="text-xl font-semibold text-neutral-700 dark:text-neutral-300">
          {title}
        </h3>
        <p className="max-w-lg text-neutral-400">{description}</p>
      </div>
      <div className="pointer-events-none absolute bottom-0 flex w-full translate-y-10 transform-gpu flex-row items-center p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <a
          href={href}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-accent hover:text-accent-foreground h-8 rounded-md px-3 text-xs pointer-events-auto"
        >
          Learn more
          <ArrowRight
            className="ms-2 h-4 w-4 rtl:rotate-180"
            aria-hidden="true"
          />
        </a>
      </div>
      <div className="pointer-events-none absolute inset-0 transform-gpu transition-all duration-300 group-hover:bg-black/[.03] group-hover:dark:bg-neutral-800/10" />
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">

        {/* ── Hero ──────────────────────────────────────────────────── */}
        <div className="relative w-full overflow-hidden">
          {/* Background effects */}
          <div
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
          >
            <LineWaves
              color1="#1e3a8a"
              color2="#1d4ed8"
              color3="#075985"
              brightness={0.09}
              enableMouseInteraction={false}
            />
          </div>

          <div
            className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none bg-gradient-to-b from-transparent to-black"
            aria-hidden="true"
          />

          <section
            id="hero"
            className="relative mx-auto mt-32 max-w-[80rem] px-6 text-center md:px-8"
          >
            <div className="h-7" />

            <h1 className="animate-fade-in [--animation-delay:200ms] bg-[linear-gradient(90deg,#ffffff_0%,#93c5fd_40%,#3b82f6_100%)] bg-clip-text py-6 text-5xl font-medium leading-none tracking-tighter text-transparent text-balance sm:text-6xl md:text-7xl lg:text-8xl">
              Your FiveM Detection Hub
            </h1>
            <p className="mb-12 text-lg tracking-tight text-gray-400 md:text-xl text-balance animate-fade-in [--animation-delay:400ms]">
              The ultimate learning tool for FiveM PC checkers. Get tips on
              common cheats,
              <br className="hidden md:block" />
              color bots, trigger bots, and detection bypasses.
            </p>

            <div className="animate-fade-in [--animation-delay:600ms] flex justify-center">
              <a
                href="/login"
                className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:border-white/30 hover:bg-white/[0.1]"
              >
                Start Learning
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
            </div>

            {/* Hero image with float */}
            <div className="relative mt-24 md:mt-48 animate-fade-up [--animation-delay:400ms] [perspective:2000px] after:absolute after:inset-0 after:z-50 after:[background:linear-gradient(to_top,#000_10%,transparent)]">
              <div className="animate-float" style={{ animationDelay: "1.4s" }}>
                <div className="relative rounded-xl border border-white/10 bg-white/[0.01]">
                  <div
                    style={
                      {
                        "--size": "200",
                        "--duration": "12",
                        "--anchor": "90",
                        "--border-width": "1.5",
                        "--color-from": "var(--color-two)",
                        "--color-to": "var(--color-one)",
                        "--delay": "-11s",
                      } as React.CSSProperties
                    }
                    className="absolute inset-0 rounded-[inherit] [border:calc(var(--border-width,1.5)*1px)_solid_transparent] ![mask-clip:padding-box,border-box] ![mask-composite:intersect] [mask:linear-gradient(transparent,transparent),linear-gradient(white,white)] after:absolute after:aspect-square after:w-[calc(var(--size,200)*1px)] after:animate-border-beam after:[animation-delay:var(--delay,0s)] after:[background:linear-gradient(to_left,var(--color-from),var(--color-to),transparent)] after:[offset-anchor:calc(var(--anchor,90)*1%)_50%] after:[offset-path:rect(0_auto_auto_0_round_calc(var(--size,200)*1px))]"
                  />
                  <div className="relative w-full rounded-[inherit] overflow-hidden">
                    <Image
                      src="/assets/Homepage.png"
                      alt="7x0 Dashboard Preview"
                      width={1280}
                      height={720}
                      className="w-full h-auto rounded-[inherit]"
                      priority
                    />
                    <div className="absolute inset-0 rounded-[inherit] pointer-events-none [background:radial-gradient(ellipse_at_50%_50%,transparent_50%,rgba(30,58,138,0.45)_100%)] [box-shadow:inset_0_0_60px_rgba(59,130,246,0.15)]" />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ── Coverage ──────────────────────────────────────────────── */}
        <section id="coverage">
          <div className="mx-auto flex max-w-screen-xl flex-col gap-8 px-4 py-32 md:px-8 mb-16">

            <AnimateIn className="mx-auto max-w-5xl text-center">
              <h4 className="text-xl font-bold tracking-tight text-white">
                What We Cover
              </h4>
              <h2 className="text-5xl font-bold tracking-tight text-white sm:text-6xl">
                FiveM Tools &amp; Bypasses
              </h2>
              <p className="mt-6 text-xl leading-8 text-white/80">
                Comprehensive guides on the most common{" "}
                <strong>FiveM cheating tools</strong>, color bots, trigger bots,
                and bypass detection techniques.
              </p>
            </AnimateIn>

            <AnimateIn delay={100} className="py-14">
              <div className="relative w-full overflow-hidden">
                <div className="flex flex-row p-2 [--gap:1rem] [gap:var(--gap)] [--duration:20s]">
                  <MarqueeRow icons={heroMarqueeIcons} reverse />
                  <MarqueeRow icons={heroMarqueeIcons} reverse />
                  <MarqueeRow icons={heroMarqueeIcons} reverse />
                  <MarqueeRow icons={heroMarqueeIcons} reverse />
                  <MarqueeRow icons={heroMarqueeIcons} reverse />
                  <MarqueeRow icons={heroMarqueeIcons} reverse />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#000_0%,transparent_15%,transparent_85%,#000_100%)] pointer-events-none" />
              </div>
            </AnimateIn>

            <AnimateIn delay={150}>
              <div className="grid w-full auto-rows-[22rem] grid-cols-3 gap-4">
                {features.map((feature) => (
                  <FeatureCard key={feature.title} {...feature} />
                ))}
                <div className="group relative flex flex-col justify-between overflow-hidden rounded-xl bg-background dark:[border:1px_solid_rgba(255,255,255,.1)] dark:[box-shadow:0_-20px_80px_-20px_#ffffff1f_inset] col-span-3 lg:col-span-1">
                  <div className="flex flex-row p-2 [--gap:1rem] [gap:var(--gap)] absolute top-10 w-full [--duration:20s] [mask-image:linear-gradient(to_top,transparent_10%,#000_100%)]">
                    <MarqueeRow icons={cardMarqueeIcons} />
                    <MarqueeRow icons={cardMarqueeIcons} />
                    <MarqueeRow icons={cardMarqueeIcons} />
                    <MarqueeRow icons={cardMarqueeIcons} />
                    <MarqueeRow icons={cardMarqueeIcons} />
                    <MarqueeRow icons={cardMarqueeIcons} />
                  </div>
                  <div className="pointer-events-none z-10 flex transform-gpu flex-col gap-1 p-6 mt-52 transition-all duration-300 group-hover:-translate-y-10">
                    <h3 className="text-xl font-semibold text-neutral-700 dark:text-neutral-300">
                      General Bypasses
                    </h3>
                    <p className="max-w-lg text-neutral-400">
                      Overview of common bypass techniques and how to spot them
                      during FiveM PC checks.
                    </p>
                  </div>
                  <div className="pointer-events-none absolute bottom-0 flex w-full translate-y-10 transform-gpu flex-row items-center p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <a
                      href="#"
                      className="pointer-events-auto cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors hover:bg-white/10 h-8 rounded-md px-3 text-xs"
                    >
                      Learn more{" "}
                      <ArrowRight className="ms-2 h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                  <div className="pointer-events-none absolute inset-0 transform-gpu transition-all duration-300 group-hover:dark:bg-neutral-800/10" />
                </div>
              </div>
            </AnimateIn>
          </div>
        </section>

        <AnimateIn delay={0} y={20}>
          <FAQ />
        </AnimateIn>
      </main>
      <Footer />
    </div>
  );
}
