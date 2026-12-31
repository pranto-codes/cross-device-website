import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Cpu,
  HeartPulse,
  Leaf,
  Palette,
  Pause,
  Play,
  School,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import boat from "@/assets/boat.webp";
import boatVideo from "@/assets/river-library.mp4.asset.json";
import face1 from "@/assets/face-1.webp";
import face2 from "@/assets/face-2.webp";
import face3 from "@/assets/face-3.webp";
import face4 from "@/assets/face-4.webp";
import { StitchBar } from "@/components/site/bits";
import { exploreDefaults } from "@/components/site/explore";
import { SiteLayout } from "@/components/site/layout";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { num } from "@/lib/platform/format";
import { coverUrl } from "@/lib/platform/images";
import { isOpen } from "@/lib/platform/logic";
import { usePlatform } from "@/lib/platform/store";
import { CATEGORIES, type Category } from "@/lib/platform/types";
import { pageHead } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "EDGORA",
      "Pledge credits to community projects, or raise them for your own. Every pledge is reviewed by the creator and tracked in one place.",
    ),
  component: Home,
});

function Home() {
  return (
    <SiteLayout>
      <Hero />
      <TopFunded />
      <HowItWorks />
      <Categories />
      <Impact />
      <Testimonials />
    </SiteLayout>
  );
}

function Hero() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      void video.current?.play().catch(() => undefined);
  }, []);
  const toggle = () => (playing ? video.current?.pause() : void video.current?.play());
  return (
    <section className="relative isolate flex flex-col overflow-hidden bg-deep md:min-h-[min(46rem,calc(100dvh-4rem))] md:justify-end">
      <div className="relative aspect-[4/3] md:absolute md:inset-0 md:-z-10 md:aspect-auto">
        <video
          ref={video}
          poster={boat}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="size-full object-cover object-right"
        >
          <source src={boatVideo.url} type="video/mp4" />
        </video>
        <button
          type="button"
          onClick={toggle}
          className="absolute bottom-3 right-3 grid size-11 cursor-pointer place-items-center rounded-md bg-deep text-deep-foreground md:bottom-6 md:right-6"
          aria-label={playing ? "Pause background video" : "Play background video"}
        >
          {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
        </button>
      </div>
      <div className="md:page md:pb-14">
        <div className="arrive bg-deep px-4 py-9 text-deep-foreground md:max-w-xl md:rounded-md md:p-10">
          <h1 className="text-[clamp(2.4rem,5vw,3.75rem)] font-extrabold leading-[1.02]">
            Big things start with small pledges.
          </h1>
          <p className="mt-4 text-lg text-deep-muted">
            Back a floating library, a village pump or a wall of paintings. Pledge from 5 credits
            and see what each creator does with it.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/campaigns">Explore Campaigns</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-deep-muted bg-transparent text-deep-foreground"
            >
              <Link to="/register">Start a campaign</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function TopFunded() {
  const top = usePlatform()
    .campaigns.filter((c) => c.status === "approved")
    .sort((a, b) => b.raised - a.raised)
    .slice(0, 6);
  return (
    <section className="page py-16 md:py-24" aria-labelledby="top-title">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 id="top-title" className="text-3xl font-extrabold md:text-5xl">
          Top funded campaigns
        </h2>
        <Link
          to="/campaigns"
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
        >
          See all open campaigns <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {top.map((c) => (
          <Link
            key={c.id}
            to="/campaigns/$campaignId"
            params={{ campaignId: c.id }}
            className="reveal group block"
          >
            <div className="aspect-[4/3] overflow-hidden rounded-md bg-muted">
              <img
                src={coverUrl(c)}
                alt=""
                loading="lazy"
                className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
            <StitchBar value={c.raised} max={c.goal} className="mt-4" />
            <h3 className="mt-3 text-xl font-bold leading-snug group-hover:text-primary">
              {c.title}
            </h3>
            <p className="mt-1 tabular-nums text-muted-foreground">
              <strong className="text-foreground">{num(c.raised)} credits</strong> raised of{" "}
              {num(c.goal)}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

const steps = [
  { title: "Get credits", text: "New supporters start with 50. After that, 10 credits cost $1." },
  {
    title: "Pledge to a campaign",
    text: "Your credits are set aside and the creator is told right away.",
  },
  {
    title: "The creator reviews it",
    text: "Approved pledges count toward the goal. Declined ones come straight back to you.",
  },
  {
    title: "The work gets paid for",
    text: "Creators withdraw from 200 raised credits, at 20 credits to $1.",
  },
];
function HowItWorks() {
  return (
    <section className="bg-deep py-16 text-deep-foreground md:py-24" aria-labelledby="how-title">
      <div className="page">
        <h2 id="how-title" className="max-w-2xl text-3xl font-extrabold md:text-5xl">
          How a pledge travels
        </h2>
        <ol className="mt-10 grid gap-9 md:grid-cols-4 md:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="reveal">
              <div className="stitch-line text-marigold" aria-hidden="true" />
              <p
                className="mt-4 font-display text-4xl font-extrabold text-marigold"
                aria-hidden="true"
              >
                {i + 1}
              </p>
              <h3 className="mt-2 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-deep-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const categoryIcons: Record<Category, typeof Users> = {
  Community: Users,
  Technology: Cpu,
  Health: HeartPulse,
  Art: Palette,
  Education: School,
  Environment: Leaf,
};
function Categories() {
  const open = usePlatform().campaigns.filter(isOpen);
  return (
    <section className="page py-16 md:py-24" aria-labelledby="cat-title">
      <h2 id="cat-title" className="text-3xl font-extrabold md:text-5xl">
        What do you care about?
      </h2>
      <div className="mt-8 grid border-l border-t sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c) => {
          const Icon = categoryIcons[c];
          const n = open.filter((x) => x.category === c).length;
          return (
            <Link
              key={c}
              to="/campaigns"
              search={{ ...exploreDefaults, category: c }}
              className="group flex items-center gap-4 border-b border-r bg-card p-5 hover:bg-accent md:p-7"
            >
              <Icon className="size-8 shrink-0 text-primary" strokeWidth={1.6} aria-hidden="true" />
              <span className="flex-1">
                <span className="block font-display text-xl font-bold">{c}</span>
                <span className="text-muted-foreground">{n} open</span>
              </span>
              <ArrowRight
                className="size-5 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function Impact() {
  const s = usePlatform();
  const live = s.campaigns.filter((c) => c.status === "approved");
  const facts: [number, string][] = [
    [live.reduce((n, c) => n + c.raised, 0), "credits raised"],
    [live.filter(isOpen).length, "campaigns open now"],
    [s.contributions.filter((c) => c.status === "approved").length, "pledges approved"],
    [live.filter((c) => c.raised >= c.goal).length, "goal reached"],
  ];
  return (
    <section
      className="bg-marigold py-14 text-marigold-foreground md:py-20"
      aria-labelledby="impact-title"
    >
      <div className="page grid gap-8 lg:grid-cols-[1fr_2fr] lg:items-end">
        <div>
          <h2 id="impact-title" className="text-3xl font-extrabold md:text-4xl">
            EDGORA in numbers
          </h2>
          <p className="mt-2">Counted live from this demo's example campaigns.</p>
        </div>
        <dl className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {facts.map(([n, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="font-medium">{label}</dt>
              <dd className="font-display text-4xl font-extrabold tabular-nums md:text-5xl">
                {num(n)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const quotes = [
  {
    photo: face1,
    name: "Nadia Rahman",
    role: "Supporter",
    text: "I pledged 50 credits for reading lamps and heard back the same week. I always know where my credits are.",
  },
  {
    photo: face2,
    name: "Rafiq Hossain",
    role: "Creator",
    text: "People leave a note with their pledge. Reading those each morning kept our water committee going.",
  },
  {
    photo: face3,
    name: "Amara Osei",
    role: "Creator",
    text: "I can see what is raised, what is waiting and what I can withdraw without opening a spreadsheet.",
  },
  {
    photo: face4,
    name: "Kenji Mori",
    role: "Supporter",
    text: "One pledge was declined because the team had changed its plan. The credits were back before I noticed.",
  },
];
function Testimonials() {
  const [api, setApi] = useState<CarouselApi>();
  return (
    <section className="page py-16 md:py-24" aria-labelledby="voices-title">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 id="voices-title" className="text-3xl font-extrabold md:text-5xl">
            From both sides of a pledge
          </h2>
          <p className="mt-2 text-muted-foreground">
            Example quotes from the demo's invented members.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Previous quote"
            onClick={() => api?.scrollPrev()}
          >
            <ArrowLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next quote"
            onClick={() => api?.scrollNext()}
          >
            <ArrowRight />
          </Button>
        </div>
      </div>
      <Carousel setApi={setApi} opts={{ loop: true, align: "start" }} aria-label="Member quotes">
        <CarouselContent>
          {quotes.map((q) => (
            <CarouselItem key={q.name} className="md:basis-1/2">
              <figure className="flex h-full flex-col justify-between rounded-md border bg-card p-6 md:p-8">
                <blockquote className="font-display text-xl font-semibold leading-snug md:text-2xl">
                  {q.text}
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3">
                  <img
                    src={q.photo}
                    alt=""
                    loading="lazy"
                    width={320}
                    height={320}
                    className="size-14 rounded-full object-cover"
                  />
                  <span>
                    <strong className="block">{q.name}</strong>
                    <span className="text-muted-foreground">{q.role}</span>
                  </span>
                </figcaption>
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
}
