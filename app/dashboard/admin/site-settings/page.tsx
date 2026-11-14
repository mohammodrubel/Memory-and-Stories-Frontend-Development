"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Loader2,
  Save,
  Mail,
  Phone,
  MessageCircle,
  Camera,
  Link2,
  MapPin,
  TrendingUp,
  Award,
  Calendar,
} from "lucide-react";
import {
  useGetSiteSettingsQuery,
  useUpdateSiteSettingsMutation,
} from "@/app/redux/fetchers/siteSettings/siteSettingsApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FormState = {
  email: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  location: string;
  heroProjects: string;
  heroAwards: string;
  heroYears: string;
};

const emptyForm: FormState = {
  email: "",
  phone: "",
  whatsapp: "",
  instagram: "",
  facebook: "",
  location: "",
  heroProjects: "",
  heroAwards: "",
  heroYears: "",
};

export default function AdminSiteSettingsPage() {
  const { data, isLoading } = useGetSiteSettingsQuery();
  const [save, { isLoading: saving }] = useUpdateSiteSettingsMutation();
  const [form, setForm] = useState<FormState>(emptyForm);

  useEffect(() => {
    if (!data?.data) return;
    const s = data.data;
    setForm({
      email: s.email ?? "",
      phone: s.phone ?? "",
      whatsapp: s.whatsapp ?? "",
      instagram: s.instagram ?? "",
      facebook: s.facebook ?? "",
      location: s.location ?? "",
      heroProjects: s.heroProjects ?? "",
      heroAwards: s.heroAwards ?? "",
      heroYears: s.heroYears ?? "",
    });
  }, [data]);

  const setField =
    (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await save(form).unwrap();
      toast.success("Site settings saved");
    } catch (err: any) {
      toast.error(err?.data?.message || "Save failed");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Site Settings</h1>
        <p className="text-sm text-muted-foreground">
          Contact info shown on the public site (Contact section + Footer) and
          hero stat overrides. Leave a field blank to fall back to the default.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <Section title="Contact" icon={Mail}>
          <Field
            label="Email"
            icon={Mail}
            id="ss-email"
            value={form.email}
            onChange={setField("email")}
            placeholder="hello@yourdomain.com"
            type="email"
          />
          <Field
            label="Phone"
            icon={Phone}
            id="ss-phone"
            value={form.phone}
            onChange={setField("phone")}
            placeholder="+8801XXXXXXXXX"
          />
          <Field
            label="WhatsApp"
            icon={MessageCircle}
            id="ss-wa"
            value={form.whatsapp}
            onChange={setField("whatsapp")}
            placeholder="8801XXXXXXXXX or full https://wa.me/... link"
          />
          <Field
            label="Location"
            icon={MapPin}
            id="ss-loc"
            value={form.location}
            onChange={setField("location")}
            placeholder="Dhaka, Bangladesh"
          />
        </Section>

        <Section title="Social" icon={Camera}>
          <Field
            label="Instagram handle or URL"
            icon={Camera}
            id="ss-ig"
            value={form.instagram}
            onChange={setField("instagram")}
            placeholder="your_instagram_handle"
          />
          <Field
            label="Link2 URL"
            icon={Link2}
            id="ss-fb"
            value={form.facebook}
            onChange={setField("facebook")}
            placeholder="https://facebook.com/..."
          />
        </Section>

        <Section title="Hero Stats (optional overrides)" icon={TrendingUp}>
          <Field
            label="Projects"
            icon={TrendingUp}
            id="ss-hp"
            value={form.heroProjects}
            onChange={setField("heroProjects")}
            placeholder="600+"
          />
          <Field
            label="Awards"
            icon={Award}
            id="ss-ha"
            value={form.heroAwards}
            onChange={setField("heroAwards")}
            placeholder="10"
          />
          <Field
            label="Years"
            icon={Calendar}
            id="ss-hy"
            value={form.heroYears}
            onChange={setField("heroYears")}
            placeholder="8yr"
          />
        </Section>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving} className="gap-2">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: any;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border bg-gradient-to-br from-primary/10 via-primary/5 to-transparent px-6 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <h3 className="font-display text-lg font-bold">{title}</h3>
      </div>
      <div className="grid gap-4 p-6 sm:grid-cols-2">{children}</div>
    </div>
  );
}

function Field({
  label,
  id,
  value,
  onChange,
  type = "text",
  placeholder,
  icon: Icon,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
  icon?: any;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block text-sm font-medium text-muted-foreground">
        {label}
      </Label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        )}
        <Input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={Icon ? "pl-9" : undefined}
        />
      </div>
    </div>
  );
}
