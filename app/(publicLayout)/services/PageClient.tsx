"use client";

import { useGetAllServiceQuery } from "@/app/redux/fetchers/service/serviceApi";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight } from "lucide-react";
import Image from "next/image";
import frame1 from "@/assets/frame-1.jpg";
import frame2 from "@/assets/frame-2.jpg";
import frame3 from "@/assets/frame-3.jpg";
import p1 from "@/assets/portfolio-1.jpg";
import p2 from "@/assets/portfolio-2.jpg";
import p3 from "@/assets/portfolio-3.jpg";

const IMAGES = [frame1, frame2, frame3, p1, p2, p3];
import Link from "next/link";
import { Button } from "@/components/ui/button";
import PageHero from "@/components/PageHero";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

type Service = {
  id: string;
  title: string;
  description?: string;
  amount?: number;
};

export default function ServicesPage() {
  const { data, isLoading, isError, refetch } = useGetAllServiceQuery(undefined);
  const services: Service[] = data?.data || [];

  return (
    <div className="pt-28 pb-24">
      <PageHero
        eyebrow="What We Offer"
        title="Photography & Cinematic Services"
        subtitle="Memory and Story brings 10 years of experience to every wedding, event and portrait session in Dhaka."
        bullets={["10 years of experience", "Photography & cinematography", "Based in Bashabo, Dhaka"]}
      />

      <section className="mx-auto max-w-6xl px-6">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-[360px] rounded-2xl border border-border bg-muted/30 animate-pulse"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="mx-auto max-w-md rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center">
            <AlertCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
            <p className="text-sm text-destructive">Could not load services.</p>
            <Button onClick={() => refetch()} variant="outline" className="mt-3">
              Retry
            </Button>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
            No services yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <motion.article
                key={s.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                variants={fadeUp}
                custom={i}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-1 hover:shadow-2xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <Image
                    src={IMAGES[i % IMAGES.length]}
                    alt={`${s.title} — Memory and Story photography service in Dhaka`}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-display text-2xl font-bold leading-tight">
                    {s.title}
                  </h2>
                  {s.description && (
                    <p className="mt-2 mb-6 text-sm text-muted-foreground">
                      {s.description}
                    </p>
                  )}

                  <Link
                    href={`/contact?service=${encodeURIComponent(s.title)}`}
                    className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 py-3 text-sm font-semibold transition hover:border-primary/60 hover:bg-primary/10"
                  >
                    Inquire about this service
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
