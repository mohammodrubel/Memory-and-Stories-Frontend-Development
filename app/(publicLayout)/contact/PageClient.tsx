"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, MessageCircle, Loader2, CheckCircle2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import PageHero from "@/components/PageHero";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BUSINESS } from "@/lib/seo";
import { useGetSiteSettingsQuery } from "@/app/redux/fetchers/siteSettings/siteSettingsApi";
import { useGetAllServiceQuery } from "@/app/redux/fetchers/service/serviceApi";
import { useCreateInquiryMutation } from "@/app/redux/fetchers/inquiry/inquiryApi";

type Errors = Partial<Record<"name" | "email" | "phone" | "message", string>>;

const selectCls =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/50";

export default function ContactPage() {
  const params = useSearchParams();
  const { data: ss } = useGetSiteSettingsQuery();
  const { data: sv } = useGetAllServiceQuery(undefined);
  const [createInquiry, { isLoading }] = useCreateInquiryMutation();

  const s = ss?.data;
  const services: { id: string; title: string }[] = sv?.data || [];
  const waRaw = s?.whatsapp || "";
  const waHref = !waRaw ? "" : waRaw.startsWith("http") ? waRaw : `https://wa.me/${waRaw.replace(/[^0-9]/g, "")}`;

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: params.get("service") || "",
    eventDate: "",
    message: "",
    website: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<any>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = (): Errors => {
    const e: Errors = {};
    if (form.name.trim().length < 2) e.name = "Please enter your full name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email address";
    if (!/^[0-9+()\-\s]{6,30}$/.test(form.phone.trim())) e.phone = "Enter a valid phone number";
    if (form.message.trim().length < 10) e.message = "Please write at least 10 characters";
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    try {
      await createInquiry({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        service: form.service || undefined,
        eventDate: form.eventDate || undefined,
        message: form.message.trim(),
        website: form.website,
      }).unwrap();
      setDone(true);
      toast.success("Message sent. We will contact you soon.");
    } catch (err: any) {
      toast.error(err?.data?.message || "Could not send your message. Please try again.");
    }
  };

  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Bashabo, Dhaka, Bangladesh")}`;

  const info = [
    { icon: MapPin, label: "Location", value: BUSINESS.location, href: "" },
    ...(s?.phone ? [{ icon: Phone, label: "Phone", value: s.phone, href: `tel:${s.phone.replace(/\s+/g, "")}` }] : []),
    ...(s?.email ? [{ icon: Mail, label: "Email", value: s.email, href: `mailto:${s.email}` }] : []),
    ...(waHref ? [{ icon: MessageCircle, label: "WhatsApp", value: "Chat on WhatsApp", href: waHref }] : []),
  ];

  return (
    <div className="pt-28 pb-24">
      <PageHero
        eyebrow="Get in Touch"
        title="Contact Memory and Story"
        subtitle="Planning a wedding, an event or a cinematic film? Tell us about your day and let's create something unforgettable."
      />

      <div className="mx-auto grid max-w-6xl gap-8 px-6 lg:grid-cols-5">
        <motion.aside
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-4 lg:col-span-2"
        >
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-bold">Memory and Story</h2>
            <p className="mt-1 text-sm text-muted-foreground">Photography &amp; Cinematic Photography</p>
            <ul className="mt-6 space-y-5">
              {info.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 via-primary/10 to-transparent">
                    <Icon className="h-4 w-4 text-primary" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith("http") ? "_blank" : undefined}
                        rel="noreferrer noopener"
                        className="break-words text-sm font-medium hover:text-primary"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="text-sm font-medium">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <a
              href={mapHref}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-6 inline-flex items-center gap-1.5 text-sm text-primary underline-offset-4 hover:underline"
            >
              View Bashabo, Dhaka on Google Maps <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </motion.aside>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-3"
        >
          <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
            {done ? (
              <div className="py-10 text-center" role="status">
                <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
                <h2 className="mt-4 font-display text-2xl font-bold">Thank you!</h2>
                <p className="mt-2 text-muted-foreground">
                  Your message has been received. Memory and Story will get back to you shortly.
                </p>
                <Button
                  variant="outline"
                  className="mt-6"
                  onClick={() => {
                    setDone(false);
                    setForm((f) => ({ ...f, message: "", eventDate: "" }));
                  }}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-5">
                <h2 className="font-display text-xl font-bold">Send an inquiry</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="name" label="Full Name *" error={errors.name}>
                    <Input id="name" value={form.name} onChange={set("name")} autoComplete="name" maxLength={100} aria-invalid={!!errors.name} />
                  </Field>
                  <Field id="email" label="Email Address *" error={errors.email}>
                    <Input id="email" type="email" value={form.email} onChange={set("email")} autoComplete="email" aria-invalid={!!errors.email} />
                  </Field>
                  <Field id="phone" label="Phone Number *" error={errors.phone}>
                    <Input id="phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" aria-invalid={!!errors.phone} />
                  </Field>
                  <Field id="service" label="Service Interested In">
                    <select id="service" value={form.service} onChange={set("service")} className={selectCls}>
                      <option value="">Select a service</option>
                      {services.map((x) => (
                        <option key={x.id} value={x.title}>
                          {x.title}
                        </option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  </Field>
                  <Field id="eventDate" label="Event Date (optional)">
                    <Input id="eventDate" type="date" value={form.eventDate} onChange={set("eventDate")} />
                  </Field>
                </div>
                <Field id="message" label="Message *" error={errors.message}>
                  <Textarea id="message" rows={5} value={form.message} onChange={set("message")} maxLength={3000} aria-invalid={!!errors.message} />
                </Field>
                {/* Honeypot — hidden from people */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={form.website}
                  onChange={set("website")}
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />
                <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isLoading ? "Sending..." : "Send message"}
                </Button>
              </form>
            )}
          </div>
        </motion.section>
      </div>
    </div>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
