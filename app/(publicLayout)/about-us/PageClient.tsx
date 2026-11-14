"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Aperture,
  Clapperboard,
  Feather,
  Eye,
  Heart,
  ShieldCheck,
  Award,
  Camera,
  MapPin,
} from "lucide-react";
import PageHero from "@/components/PageHero";
import frame1 from "@/assets/frame-1.jpg";
import frame2 from "@/assets/frame-2.jpg";
import Image from "next/image";

const WHY = [
  { icon: Award, title: "10 Years of Experience", text: "A decade of real weddings and events behind every frame." },
  { icon: Camera, title: "Professional Photography", text: "Careful composition, light and timing, every time." },
  { icon: Clapperboard, title: "Cinematic Photography", text: "Photographs and films with a cinematic eye." },
  { icon: Feather, title: "Creative Storytelling", text: "We shape moments into a story with a beginning, middle and heart." },
  { icon: Eye, title: "Attention to Detail", text: "The small gestures and quiet moments are often the ones you treasure." },
  { icon: Heart, title: "Professional Service", text: "Clear communication and respect for you, your family and your guests." },
  { icon: ShieldCheck, title: "Commitment to Quality", text: "We care about the final result as much as the day itself." },
];

function Reveal({ children, i = 0 }: { children: React.ReactNode; i?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay: i * 0.06, duration: 0.5 }}
    >
      {children}
    </motion.div>
  );
}

const eyebrow = "text-xs font-semibold uppercase tracking-[0.3em] text-primary";
const h2 = "mt-3 font-display text-3xl font-bold md:text-4xl";
const p = "mt-4 text-base leading-relaxed text-muted-foreground";

export default function AboutPage() {
  return (
    <div className="pt-28 pb-24">
      <PageHero
        eyebrow="About Us"
        title="About Memory and Story"
        subtitle="Ten years of capturing meaningful moments through photography and cinematic storytelling."
        bullets={["10 years of experience", "Photography & cinematic photography", "Bashabo, Dhaka"]}
      />

      <div className="mx-auto max-w-6xl space-y-24 px-6">
        {/* Our Story */}
        <section className="grid items-center gap-10 md:grid-cols-2">
          <Reveal>
            <p className={eyebrow}>Our Story</p>
            <h2 className={h2}>Every moment deserves to be remembered</h2>
            <p className={p}>
              Memory and Story began with a simple belief: the moments that matter most pass the
              fastest. For 10 years we have been capturing those moments through photography and
              cinematic storytelling.
            </p>
            <p className={p}>
              What started as a passion for photography has grown into a company devoted to
              preserving emotions — the laughter, the nervous glances, the quiet in-between
              moments — so that families can return to them for years to come.
            </p>
          </Reveal>
          <Reveal i={1}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border">
              <Image
                src={frame1}
                alt="Memory and Story photography — a captured moment"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </section>

        {/* Who we are + experience */}
        <section className="grid items-center gap-10 md:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border md:order-first">
              <Image
                src={frame2}
                alt="Memory and Story cinematic photography in Dhaka"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal i={1}>
            <p className={eyebrow}>Who We Are</p>
            <h2 className={h2}>A photography &amp; cinematic company in Dhaka</h2>
            <p className={p}>
              Memory and Story is a professional photography and cinematic photography company
              based in Bashabo, Dhaka, Bangladesh. We cover weddings and events and tell each
              story with care.
            </p>
            <div className="mt-8 flex items-center gap-5 rounded-2xl border border-border bg-card p-5">
              <div className="font-display text-5xl font-bold text-primary">10</div>
              <div>
                <p className="font-semibold">Years of experience</p>
                <p className="text-sm text-muted-foreground">
                  In photography and cinematic photography.
                </p>
              </div>
            </div>
            <p className="mt-5 inline-flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 text-primary" /> Bashabo, Dhaka, Bangladesh
            </p>
          </Reveal>
        </section>

        {/* Mission / Vision */}
        <section className="grid gap-6 md:grid-cols-2">
          {[
            {
              icon: Aperture,
              label: "Our Mission",
              text: "To capture genuine emotions, meaningful moments and unforgettable stories through creative photography and cinematic storytelling.",
            },
            {
              icon: Eye,
              label: "Our Vision",
              text: "To become a trusted and recognized photography and cinematic production brand known for creativity, quality and professionalism.",
            },
          ].map(({ icon: Icon, label, text }, i) => (
            <Reveal key={label} i={i}>
              <div className="h-full rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-card to-card p-8">
                <Icon className="h-7 w-7 text-primary" />
                <h2 className="mt-4 font-display text-2xl font-bold">{label}</h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </Reveal>
          ))}
        </section>

        {/* Why choose us */}
        <section>
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className={eyebrow}>Why Choose Us</p>
              <h2 className={h2}>Why choose Memory and Story</h2>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} i={i}>
                <div className="h-full rounded-2xl border border-border bg-card p-6 transition hover:border-primary/50">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 via-primary/10 to-transparent">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-display text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CTA */}
        <Reveal>
          <section className="rounded-2xl border border-primary/40 bg-gradient-to-br from-primary/25 via-primary/10 to-transparent p-10 text-center ring-1 ring-primary/30">
            <h2 className="font-display text-3xl font-bold md:text-4xl">
              Let&apos;s tell your story
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Explore our portfolio, discover our services, and contact Memory and Story for your
              photography requirements.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                View portfolio <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm font-semibold transition hover:border-primary/60"
              >
                Our services
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm font-semibold transition hover:border-primary/60"
              >
                Contact us
              </Link>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
