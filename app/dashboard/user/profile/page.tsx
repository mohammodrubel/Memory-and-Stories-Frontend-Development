"use client";

import { useState, useEffect } from "react";
import {
  useGetProfileQuery,
  useUpdateProfileMutation,
} from "@/app/redux/fetchers/user/userApi";
import { User, Mail, Calendar, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type ProfileForm = { name: string; email: string };

const isValidEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export default function DashboardProfile() {
  const { data: profileData, isLoading, isError, refetch } = useGetProfileQuery(undefined);
  const [updateProfile, { isLoading: updating }] = useUpdateProfileMutation();

  const [form, setForm] = useState<ProfileForm>({ name: "", email: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string; global?: string }>({});

  useEffect(() => {
    if (profileData?.data) {
      setForm({
        name: profileData.data.name || "",
        email: profileData.data.email || "",
      });
    }
  }, [profileData]);

  const validate = () => {
    const next: typeof errors = {};
    if (!form.name.trim() || form.name.trim().length < 2) next.name = "Name must be at least 2 characters.";
    if (!isValidEmail(form.email)) next.email = "Enter a valid email address.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    setErrors({});
    if (!validate()) return;
    try {
      await updateProfile({ name: form.name.trim(), email: form.email.trim() }).unwrap();
      setIsEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setErrors({ global: err?.data?.message || "Failed to update profile." });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-6 text-center">
          <AlertCircle className="mx-auto mb-2 h-8 w-8 text-destructive" />
          <p className="text-sm text-destructive">Could not load your profile.</p>
          <Button onClick={() => refetch()} variant="outline" className="mt-3">Retry</Button>
        </div>
      </div>
    );
  }

  const user = profileData?.data;
  const initials = (form.name || user?.name || "U")
    .split(" ")
    .filter(Boolean)
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">Profile Settings</h1>

      {success && (
        <div role="status" className="flex items-center gap-2 rounded-lg bg-green-500/15 px-4 py-2 text-sm text-green-500">
          <CheckCircle2 className="h-4 w-4" /> Profile updated successfully.
        </div>
      )}
      {errors.global && (
        <div role="alert" className="flex items-center gap-2 rounded-lg bg-destructive/15 px-4 py-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" /> {errors.global}
        </div>
      )}

      <div className="glass-card space-y-6 p-6 sm:p-8">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 text-2xl font-bold text-primary">
            {initials}
          </div>
          <div className="text-center sm:text-left">
            <h3 className="text-lg font-semibold">{user?.name || "User"}</h3>
            <p className="text-sm text-muted-foreground">{user?.email || ""}</p>
            <span className="mt-2 inline-block rounded-full bg-primary/20 px-3 py-1 text-xs text-primary">
              {user?.role || "USER"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="mb-2 block text-sm font-medium">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input
                id="profile-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                disabled={!isEditing}
                aria-invalid={!!errors.name}
                className="w-full rounded-xl border border-border bg-secondary/30 px-4 py-3 pl-10 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-60"
              />
            </div>
            {errors.name && <p role="alert" className="mt-1 text-xs text-destructive">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="profile-email" className="mb-2 block text-sm font-medium">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input
                id="profile-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                disabled={!isEditing}
                aria-invalid={!!errors.email}
                className="w-full rounded-xl border border-border bg-secondary/30 px-4 py-3 pl-10 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-60"
              />
            </div>
            {errors.email && <p role="alert" className="mt-1 text-xs text-destructive">{errors.email}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Member Since</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input
                value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
                disabled
                className="w-full rounded-xl border border-border bg-secondary/30 px-4 py-3 pl-10 text-foreground opacity-60"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          {isEditing ? (
            <>
              <Button
                onClick={handleSave}
                disabled={updating}
                className="flex-1"
              >
                {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  setIsEditing(false);
                  setErrors({});
                  if (profileData?.data) {
                    setForm({
                      name: profileData.data.name || "",
                      email: profileData.data.email || "",
                    });
                  }
                }}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button onClick={() => setIsEditing(true)} className="flex-1 sm:flex-none">
              Edit Profile
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
