"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Camera,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { BUSINESS } from "@/lib/seo";
import { useGetSiteSettingsQuery } from "@/app/redux/fetchers/siteSettings/siteSettingsApi";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5 },
  }),
};

const stripAt = (s: string) => s.replace(/^@/, "");

export default function ContactSection() {
  const { data } = useGetSiteSettingsQuery();
  const s = data?.data;

  const email = s?.email || "";
  const phone = s?.phone || "";
  const location = BUSINESS.location;
  const igHandle = s?.instagram || "";
  const instagramHref = !igHandle
    ? ""
    : igHandle.startsWith("http")
    ? igHandle
    : `https://instagram.com/${stripAt(igHandle)}`;
  const waRaw = s?.whatsapp || "";
  const whatsappHref = !waRaw
    ? ""
    : waRaw.startsWith("http")
    ? waRaw
    : `https://wa.me/${waRaw.replace(/[^0-9]/g, "")}`;
  const igLabel = igHandle.startsWith("http")
    ? "Instagram"
    : `@${stripAt(igHandle)}`;

  return (
    <section id="contact" className="section-padding bg-secondary/20">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="text-center mb-12"
        >
          <motion.p
            variants={fadeUp}
            custom={0}
            className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-primary"
          >
            Get in touch
          </motion.p>
          <motion.h2
            variants={fadeUp}
            custom={1}
            className="font-display text-4xl md:text-6xl font-bold gradient-text"
          >
            Let's Create Your Story
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={2}
            className="mx-auto mt-4 max-w-xl text-base text-muted-foreground"
          >
            Planning a wedding, an event or a cinematic film? Tell Memory and Story about your day and we will get back to you.
          </motion.p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {email && <ContactCard icon={Mail} label="Email" value={email} href={`mailto:${email}`} i={0} />}
          {phone && (
            <ContactCard icon={Phone} label="Phone" value={phone} href={`tel:${phone.replace(/\s+/g, "")}`} i={1} />
          )}
          {whatsappHref && (
            <ContactCard icon={MessageCircle} label="WhatsApp" value="Chat now" href={whatsappHref} i={2} external />
          )}
          {instagramHref && (
            <ContactCard icon={Camera} label="Instagram" value={igLabel} href={instagramHref} i={3} external />
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="mt-10 overflow-hidden rounded-2xl border border-primary/40 bg-card ring-1 ring-primary/30"
        >
          <div className="relative overflow-hidden bg-gradient-to-br from-primary/30 via-primary/10 to-transparent p-8 md:p-10">
            <div
              className="absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                backgroundSize: "20px 20px",
              }}
            />
            <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  Ready when you are
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold md:text-3xl">
                  Book Memory and Story for your next occasion.
                </h3>
                <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {location}
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
              >
                Contact us
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ContactCard({
  icon: Icon,
  label,
  value,
  href,
  external,
  i,
}: {
  icon: any;
  label: string;
  value: string;
  href: string;
  external?: boolean;
  i: number;
}) {
  return (
    <motion.a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer noopener" : undefined}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={fadeUp}
      custom={i}
      className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-primary/60 hover:shadow-2xl"
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 via-primary/10 to-transparent">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-lg font-bold leading-tight break-words">
        {value}
      </p>
      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs text-primary opacity-70 transition group-hover:opacity-100">
        Open
        <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
      </span>
    </motion.a>
  );
}
