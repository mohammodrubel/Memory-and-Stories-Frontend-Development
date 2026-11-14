"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLoginMutation, useRegisterMutation } from "@/app/redux/fetchers/auth/authApi";
import { toast } from "sonner";
import { JwtDecode } from "@/app/utils/jwtDecoder";
import { useDispatch } from "react-redux";
import { setUser } from "@/app/redux/fetchers/auth/authSlice";
import { useRouter } from "next/navigation";

type LoginForm = {
  email: string;
  password: string;
};

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  phone: string;
  whatsapp: boolean;
};

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [registerData]=useRegisterMutation()
  const [loginData]=useLoginMutation()
  const dispatch = useDispatch()
  const router = useRouter()

  const [loginForm, setLoginForm] = useState<LoginForm>({
    email: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState<RegisterForm>({
    name: "",
    email: "",
    password: "",
    phone: "",
    whatsapp: true,
  });

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginForm({ ...loginForm, [e.target.name]: e.target.value });
  };

  const handleRegisterChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = e.target;
    const value = t.type === "checkbox" ? t.checked : t.value;
    setRegisterForm({ ...registerForm, [t.name]: value });
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginForm.email || !loginForm.password) {
      toast.error("Email and password are required");
      return;
    }
    setIsLoading(true);
    try {
      const response = await loginData(loginForm).unwrap();
      if (response?.success) {
        const token = response?.data?.access_token;
        const user = JwtDecode(token);
        dispatch(setUser({ user, token }));
        toast.success("Welcome back!");
        router.push("/");
      } else {
        toast.error(response?.message || "Login failed");
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registerForm.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (!/^\+?[0-9\s\-()]{7,20}$/.test(registerForm.phone.trim())) {
      toast.error("Enter a valid phone number");
      return;
    }
    setIsLoading(true);
    try {
      const response = await registerData(registerForm).unwrap();
      if (response?.success || response?.message) {
        toast.success(response?.message || "Account created. Please sign in.");
        setIsLogin(true);
        setLoginForm({ email: registerForm.email, password: "" });
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Could not create account");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 pt-24 pb-20">
      <div className="max-w-md w-full glass-card p-8 space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold gradient-text mb-2">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isLogin
              ? "Enter your credentials to login"
              : "Sign up to get started"}
          </p>
        </div>

        {/* Login Form */}
        {isLogin ? (
          <form onSubmit={handleLoginSubmit} className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="login-email" className="text-sm font-medium">
                Email Address
              </Label>
              <Input
                id="login-email"
                type="email"
                name="email"
                value={loginForm.email}
                onChange={handleLoginChange}
                placeholder="you@example.com"
                className="bg-secondary/30 border-border text-foreground"
                required
                disabled={isLoading}
              />
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password" className="text-sm font-medium">
                  Password
                </Label>
                <button
                  type="button"
                  className="text-xs text-primary hover:underline"
                  onClick={() => console.log("Forgot password")}
                >
                  Forgot password?
                </button>
              </div>
              <Input
                id="login-password"
                type="password"
                name="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                placeholder="Enter your password"
                className="bg-secondary/30 border-border text-foreground"
                required
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground glow-primary"
              disabled={isLoading}
            >
              {isLoading ? "Logging in..." : "Login"}
            </Button>
          </form>
        ) : (
          /* Register Form */
          <form onSubmit={handleRegisterSubmit} className="grid gap-5">
            <div className="grid gap-2">
              <Label htmlFor="register-name" className="text-sm font-medium">
                Full Name
              </Label>
              <Input
                id="register-name"
                type="text"
                name="name"
                value={registerForm.name}
                onChange={handleRegisterChange}
                placeholder="John Doe"
                className="bg-secondary/30 border-border text-foreground"
                required
                disabled={isLoading}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="register-email" className="text-sm font-medium">
                Email Address
              </Label>
              <Input
                id="register-email"
                type="email"
                name="email"
                value={registerForm.email}
                onChange={handleRegisterChange}
                placeholder="you@example.com"
                className="bg-secondary/30 border-border text-foreground"
                required
                disabled={isLoading}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="register-phone" className="text-sm font-medium">
                Phone number
              </Label>
              <Input
                id="register-phone"
                type="tel"
                name="phone"
                value={registerForm.phone}
                onChange={handleRegisterChange}
                placeholder="+8801XXXXXXXXX"
                className="bg-secondary/30 border-border text-foreground"
                required
                disabled={isLoading}
              />
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  name="whatsapp"
                  checked={registerForm.whatsapp}
                  onChange={handleRegisterChange as any}
                  className="accent-green-500 w-4 h-4"
                  disabled={isLoading}
                />
                This number is on WhatsApp (we'll reach you faster)
              </label>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="register-password" className="text-sm font-medium">
                Password
              </Label>
              <Input
                id="register-password"
                type="password"
                name="password"
                value={registerForm.password}
                onChange={handleRegisterChange}
                placeholder="Create a strong password"
                className="bg-secondary/30 border-border text-foreground"
                required
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground">
                Password must be at least 8 characters
              </p>
            </div>

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground glow-primary"
              disabled={isLoading}
            >
              {isLoading ? "Creating account..." : "Register"}
            </Button>
          </form>
        )}

        {/* Toggle between login and register */}
        <div className="text-center pt-2">
          <p className="text-sm text-muted-foreground">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary font-semibold hover:underline transition-colors"
              disabled={isLoading}
            >
              {isLogin ? "Create account" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}