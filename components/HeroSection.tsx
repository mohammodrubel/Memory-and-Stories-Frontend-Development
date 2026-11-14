"use client";

import { useGetAllBannerQuery } from "@/app/redux/fetchers/banner/bannerApi";
import { useGetSiteSettingsQuery } from "@/app/redux/fetchers/siteSettings/siteSettingsApi";
import { motion } from "framer-motion";
import { ArrowRight, Award } from "lucide-react";
import Link from "next/link";
import { BUSINESS } from "@/lib/seo";

function HeroSection() {
  const { data, isLoading } = useGetAllBannerQuery(undefined);
  const { data: ss } = useGetSiteSettingsQuery();

  // Safe data access
  const banner = data?.data?.[0];
  const settings = ss?.data;

  const projectsStat = settings?.heroProjects || (banner?.project ? `${banner.project}+` : "");
  // Brand facts are fixed: Memory and Story has 10 years of experience. Awards are not shown.
  const awardsStat = "";
  const yearsStat = `${BUSINESS.experienceYears}+ yrs`;

  // Extract YouTube video ID safely
  const getYouTubeId = (url?: string) => {
    if (!url) return null;

    if (url.includes("youtu.be")) {
      return url.split("youtu.be/")[1]?.split(/[?&#]/)[0] || null;
    }

    if (url.includes("watch?v=")) {
      return url.split("v=")[1]?.split(/[&#]/)[0] || null;
    }

    if (url.includes("/embed/")) {
      return url.split("/embed/")[1]?.split(/[?&#]/)[0] || null;
    }

    if (url.includes("/shorts/")) {
      return url.split("/shorts/")[1]?.split(/[?&#]/)[0] || null;
    }

    return null;
  };

  const videoId = getYouTubeId(banner?.youtube);

  // Do NOT branch to a different section during isLoading — a DOM
  // swap between two <section> roots creates a huge CLS. Always
  // render the same section shell; below-fold banner data hydrates
  // in place without moving layout.

  return (
    <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
      {/* Background: prefer MP4 <video>, fall back to YouTube iframe */}
      {banner?.video ? (
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <video
            src={banner.video}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            tabIndex={-1}
            className="absolute top-1/2 left-1/2 w-full h-full object-cover -translate-x-1/2 -translate-y-1/2"
          />
        </div>
      ) : videoId ? (
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&modestbranding=1&rel=0&iv_load_policy=3&playsinline=1&disablekb=1&fs=0&cc_load_policy=0`}
            className="absolute top-1/2 left-1/2 w-[177.77vh] h-[56.25vw] min-w-full min-h-full -translate-x-1/2 -translate-y-1/2"
            title="YouTube video background"
            frameBorder="0"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : null}

      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/60 to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        {/* Top Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/15 px-4 py-1.5 mb-8 shadow-sm shadow-primary/10"
        >
          <Award size={14} className="text-primary" />
          <span className="text-xs font-semibold tracking-[0.25em] uppercase text-primary">
            10 Years · Photography &amp; Cinematography
          </span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-5xl md:text-7xl font-bold leading-[1.05] tracking-tight mb-6"
        >
          <span className="gradient-text">Memory and Story</span>
          <br />
          <span className="text-foreground">Cinematic Photography</span>
        </motion.h1>

        {/* Description */}
        <motion.p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10">
          For 10 years, Memory and Story has turned weddings, celebrations and
          meaningful moments into timeless visual stories — crafted with care in
          Bashabo, Dhaka.
        </motion.p>

        {/* Buttons */}
        <motion.div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href="/packages"
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-xl shadow-primary/30 transition hover:bg-primary/90 hover:shadow-primary/50"
          >
            Book a Session
            <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/portfolio"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            View Portfolio
            <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        {/* Stats */}
        {(projectsStat || awardsStat || yearsStat) && (
          <motion.div className="flex justify-center gap-8 mt-12">
            {projectsStat && (
              <div className="text-center">
                <div className="text-2xl font-bold">{projectsStat}</div>
                <div className="text-xs text-muted-foreground">Projects</div>
              </div>
            )}
            {awardsStat && (
              <div className="text-center">
                <div className="text-2xl font-bold">{awardsStat}</div>
                <div className="text-xs text-muted-foreground">Awards</div>
              </div>
            )}
            {yearsStat && (
              <div className="text-center">
                <div className="text-2xl font-bold">{yearsStat}</div>
                <div className="text-xs text-muted-foreground">Experience</div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default HeroSection;