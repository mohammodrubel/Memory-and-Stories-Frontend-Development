"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Camera, Clapperboard, Heart, CalendarCheck } from "lucide-react";

const PILLARS = [
  {
    icon: Camera,
    title: "Professional Photography",
    text: "Polished, honest photographs of weddings, portraits and celebrations.",
  },
  {
    icon: Clapperboard,
    title: "Cinematic Films",
    text: "Cinematic photography and filmmaking that feel like scenes from your own story.",
  },
  {
    icon: CalendarCheck,
    title: "Event Coverage",
    text: "Attentive coverage from the first ritual to the final farewell.",
  },
  {
    icon: Heart,
    title: "Lasting Memories",
    text: "High-quality visual memories you can return to for years to come.",
  },
];

export default function BrandIntroSection() {
  const reduce = useReducedMotion();
  return (
    <section className="section-padding">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Memory and Story
          </p>
          <h2 className="font-display text-3xl font-bold md:text-5xl gradient-text">
            10 Years of Photography &amp; Cinematic Storytelling
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">
            Every celebration is a story worth keeping. For ten years, Memory and Story has
            been a professional photography and cinematic production company in Bashabo, Dhaka,
            turning fleeting emotions into photographs and films that last.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: reduce ? 0 : 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="rounded-2xl border border-border bg-card p-6 transition hover:border-primary/50"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 via-primary/10 to-transparent">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/about-us"
            className="inline-flex items-center gap-2 text-sm text-primary underline-offset-4 hover:underline"
          >
            Our story <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
