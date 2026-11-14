"use client";

import { motion, useReducedMotion, Variants } from "framer-motion";
import PortfolioGallery from "@/components/PortfolioGallery";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useGetAllPortfoliosQuery } from "@/app/redux/fetchers/portfolio/portfolioApi";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (custom: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: custom * 0.08, duration: 0.6, ease: [0.43, 0.13, 0.23, 0.96] },
  }),
};

const fadeUpReduced: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
};

function PortfolioSection() {
  const { data, isLoading, isError } = useGetAllPortfoliosQuery(
    { limit: 12, sortBy: "sortOrder", sortOrder: "asc" },
    { refetchOnMountOrArgChange: true }
  );
  const count = (data?.data || []).length;
  const prefersReducedMotion = useReducedMotion();
  const cardVariants = prefersReducedMotion ? fadeUpReduced : fadeUp;

  // Hide entirely when loaded + empty — empty grid kills first impression.
  if (!isLoading && !isError && count === 0) return null;

  return (
    <section className="section-padding">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="text-center mb-12"
        >
          <motion.p variants={cardVariants} custom={0} className="text-xs font-semibold tracking-[0.3em] uppercase text-primary mb-3">
            Selected Work
          </motion.p>
          <motion.h2 variants={cardVariants} custom={1} className="font-display text-4xl md:text-6xl font-bold gradient-text">
            Portfolio
          </motion.h2>
          <motion.p variants={cardVariants} custom={2} className="mt-4 text-muted-foreground text-sm md:text-base">
            A selection of my recent work.
          </motion.p>
        </motion.div>

        <PortfolioGallery limit={12} hideEmptyCategories />

        <div className="text-center mt-12">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline underline-offset-4 transition-all"
          >
            View Full Portfolio <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default PortfolioSection;
