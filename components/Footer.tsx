"use client";

import { FaInstagram, FaFacebook, FaWhatsapp, FaEnvelope, FaPhone } from "react-icons/fa";
import Link from "next/link";
import logo from "@/assets/logo.png";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { BUSINESS } from "@/lib/seo";
import { useGetSiteSettingsQuery } from "@/app/redux/fetchers/siteSettings/siteSettingsApi";

const stripAt = (s: string) => s.replace(/^@/, "");

export default function Footer() {
  const { data } = useGetSiteSettingsQuery();
  const s = data?.data;

  const email = s?.email || "";
  const phone = s?.phone || "";
  const location = BUSINESS.location;
  const igHandle = s?.instagram || "";
  const igHref = !igHandle
    ? ""
    : igHandle.startsWith("http")
    ? igHandle
    : `https://instagram.com/${stripAt(igHandle)}`;
  const fbHref = s?.facebook || "";
  const waRaw = s?.whatsapp || "";
  const waHref = waRaw
    ? waRaw.startsWith("http")
      ? waRaw
      : `https://wa.me/${waRaw.replace(/[^0-9]/g, "")}`
    : "";

  const socials: { Icon: any; href: string; label: string }[] = [
    ...(igHref ? [{ Icon: FaInstagram, href: igHref, label: "Instagram" }] : []),
    ...(fbHref ? [{ Icon: FaFacebook, href: fbHref, label: "Facebook" }] : []),
    ...(waHref ? [{ Icon: FaWhatsapp, href: waHref, label: "WhatsApp" }] : []),
    ...(email ? [{ Icon: FaEnvelope, href: `mailto:${email}`, label: "Email" }] : []),
  ];

  return (
    <footer className="border-t border-border bg-background">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          <div className="md:col-span-5">
            <div className="inline-flex items-center justify-center rounded-2xl bg-card border border-border p-3">
              <Image
                src={logo}
                width={140}
                height={140}
                sizes="140px"
                alt="Memory and Story logo"
                className="h-auto w-[140px] rounded-xl"
              />
            </div>
            <p className="mt-6 text-sm text-muted-foreground max-w-sm leading-relaxed">
              Memory and Story — 10 years of professional photography and cinematic
              storytelling, capturing meaningful moments from Bashabo, Dhaka.
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              {socials.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer noopener" : undefined}
                  className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center text-muted-foreground hover:border-primary/60 hover:text-primary transition-colors"
                  aria-label={label}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-semibold text-xs tracking-[0.25em] uppercase text-muted-foreground mb-4">
              Navigate
            </h4>
            <ul className="space-y-3">
              {[
                { label: "Home", href: "/" },
                { label: "Portfolio", href: "/portfolio" },
                { label: "Services", href: "/services" },
                { label: "Packages", href: "/packages" },
                { label: "Shop", href: "/shop" },
                { label: "About Us", href: "/about-us" },
                { label: "Contact", href: "/contact" },
              ].map((t) => (
                <li key={t.label}>
                  <Link
                    href={t.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-semibold text-xs tracking-[0.25em] uppercase text-muted-foreground mb-4">
              Legal
            </h4>
            <ul className="space-y-3">
              {[
                { label: "Privacy Policy", href: "#" },
                { label: "Terms & Conditions", href: "/terms-and-conditions" },
              ].map((t) => (
                <li key={t.label}>
                  <Link
                    href={t.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-semibold text-xs tracking-[0.25em] uppercase text-muted-foreground mb-4">
              Contact
            </h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {email && (
              <li className="flex items-start gap-2">
                <FaEnvelope className="mt-1 h-3 w-3 text-primary shrink-0" />
                <a href={`mailto:${email}`} className="hover:text-foreground break-all">
                  {email}
                </a>
              </li>
              )}
              {phone && (
                <li className="flex items-start gap-2">
                  <FaPhone className="mt-1 h-3 w-3 text-primary shrink-0" />
                  <a href={`tel:${phone.replace(/\s+/g, "")}`} className="hover:text-foreground">
                    {phone}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-2">
                <MapPin className="mt-1 h-3 w-3 text-primary shrink-0" />
                <span>{location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Memory and Story. All rights reserved.</p>
          <p>
            Developed by{" "}
            <a href="https://md-rubel-me-bice.vercel.app/" target="_blank" rel="noreferrer noopener" className="hover:text-primary">
              md.rubel
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
