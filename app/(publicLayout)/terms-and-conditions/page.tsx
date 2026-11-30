import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import JsonLd from "@/components/JsonLd";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions | Memory and Story",
  description:
    "Terms and conditions for Memory and Story photography and cinematography services: copyright, booking, payment, editing, delivery and additional charges.",
  path: "/terms-and-conditions",
});

const TERMS = [
  {
    title: "Photography Copyright",
    text: "The Memory and Story Team will have the copyrights of all the photographs taken and will have the rights to post their pages for promotion purpose.",
  },
  {
    title: "Advance Payment and Booking",
    text: "30%-40% Advance to block the dates for the events, the remaining 70%-60% to be presented on last day of the event, amount is not refundable.",
  },
  {
    title: "Editing Policy",
    text: "The editing will be started after full payment is Received and cleared.",
  },
  {
    title: "Delivery Timeline",
    text: "We will Deliver your whole things after 30-40 days from your last event.",
  },
  {
    title: "Coverage Outside Dhaka",
    text: "For coverage outside the dhaka you have to pay additional 5000-15000 bdt by package serial.",
  },
  {
    title: "Express Delivery",
    text: "For Delivery within 3 days after the program you need to add an amount of 5,000 bdt as additional cost.",
  },
  {
    title: "Travelling Charges",
    text: "Any Travelling charges & extra payment for shoots outside the city is to be covered along with the advance.",
  },
  {
    title: "Extra Time Charges",
    text: "For extension of time frame 2,000 bdt will be charged per hour for associate & 3,000 bdt for Senior Photographer and Cinematographer.",
  },
  {
    title: "Cinematography Package",
    text: "Our Cinematography Package features wedding Trailer (3-6 min) + Cinematic / Full Video (15-45 min) with video quality (FHD),(4K) depending on coverage, length of events and packages.",
  },
  {
    title: "Stage and Decoration Requirements",
    text: "For better Photographs, the stages and other place, where the bride and groom will be sitted must have adequate lighting and proper decorations.",
  },
];

export default function TermsAndConditionsPage() {
  return (
    <>
      <JsonLd
        id="ld-terms-breadcrumb"
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms & Conditions", path: "/terms-and-conditions" },
        ])}
      />
      <main className="pt-28 pb-24">
        <PageHero eyebrow="Memory and Story" title="Terms & Conditions" />

        <ol className="mx-auto max-w-4xl space-y-5 px-6">
          {TERMS.map(({ title, text }, i) => (
            <li
              key={title}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition hover:border-primary/50 sm:flex-row sm:gap-6 sm:p-8"
            >
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 via-primary/10 to-transparent font-display text-lg font-bold lining-nums text-primary"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="font-display text-xl font-bold md:text-2xl">
                  {title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
