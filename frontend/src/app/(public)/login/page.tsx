"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Eye, EyeOff, AlertCircle, Loader2, ArrowLeft } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";

import { loginSchema, LoginFormValues } from "@/_validators/auth.validators";
import { authService } from "@/_lib/services/auth.service";
import { loginAccount } from "@/_lib/auth/apiClient";
import { useAuth } from "@/_providers/AuthProvider";

import { Button } from "@/_components/ui/button";
import { Input } from "@/_components/ui/input";
import { Label } from "@/_components/ui/label";
import { Checkbox } from "@/_components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/_components/ui/card";

import { getDashboardPath } from "@/_lib/helpers/dashboard-redirect";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const rememberMe = watch("rememberMe");

  const onSubmit = async (data: LoginFormValues) => {
    setAuthError(null);
    try {
      const v1Res = await loginAccount({
        email: data.email,
        password: data.password,
      });
      if (v1Res.success) {
        toast.success("Welcome back!", { duration: 3000 });
        const role = v1Res.data.role;
        if (role === "agency_owner" || role === "admin") {
          router.push("/owner/dashboard");
        } else if (role === "developer") {
          router.push("/developer/dashboard");
        } else {
          router.push("/client/dashboard");
        }
        return;
      }

      const res = await authService.login(data);
      login(res.accessToken, res.user);

      toast.success("Welcome back!", { duration: 3000 });

      router.push(getDashboardPath(res.user.Role));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred";
      setAuthError(message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory-200 dark:bg-charcoal-950 p-4 sm:p-6 selection:bg-forest-600/20">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-medium text-charcoal-600 hover:text-forest-600 dark:text-charcoal-300 dark:hover:text-forest-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <span className="text-lg font-extrabold tracking-tight text-charcoal-900 dark:text-ivory-100">
            Sevior<span className="text-forest-600">.</span>
          </span>
        </div>

        <Card className="rounded-sm bg-ivory-50 dark:bg-charcoal-900 border border-ivory-400 dark:border-charcoal-700 shadow-none">
          <CardHeader className="text-center pb-5 border-b border-ivory-300 dark:border-charcoal-800">
            <CardTitle className="text-2xl font-bold tracking-tight text-charcoal-900 dark:text-ivory-100">
              Sign in to Sevior
            </CardTitle>
            <CardDescription className="text-charcoal-500 dark:text-charcoal-400">
              Access your isolated agency workspace
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Email */}
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-charcoal-800 dark:text-ivory-200">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@agency.com"
                  disabled={isSubmitting}
                  className={`rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700 text-charcoal-900 dark:text-ivory-100 ${
                    errors.email
                      ? "border-destructive focus-visible:ring-destructive"
                      : "focus-visible:ring-forest-600"
                  }`}
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-xs text-destructive font-medium">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-charcoal-800 dark:text-ivory-200">
                    Password
                  </Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-forest-700 hover:text-forest-600 dark:text-forest-400 dark:hover:text-forest-300 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    disabled={isSubmitting}
                    className={`pr-10 rounded-sm bg-ivory-100 dark:bg-charcoal-950 border-ivory-400 dark:border-charcoal-700 text-charcoal-900 dark:text-ivory-100 ${
                      errors.password
                        ? "border-destructive focus-visible:ring-destructive"
                        : "focus-visible:ring-forest-600"
                    }`}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-500 hover:text-charcoal-800 dark:hover:text-ivory-200 focus:outline-none transition-colors"
                    disabled={isSubmitting}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive font-medium">{errors.password.message}</p>
                )}
              </div>

              {/* Remember Me */}
              <div className="flex items-center gap-2 pt-1">
                <Checkbox
                  id="rememberMe"
                  disabled={isSubmitting}
                  checked={rememberMe}
                  onCheckedChange={(checked) => setValue("rememberMe", !!checked)}
                  className="rounded-xs border-ivory-500 data-[state=checked]:bg-forest-600 data-[state=checked]:border-forest-600"
                />
                <Label
                  htmlFor="rememberMe"
                  className="text-sm font-medium text-charcoal-600 dark:text-charcoal-300 cursor-pointer"
                >
                  Keep me signed in
                </Label>
              </div>

              {/* Global Auth Error */}
              {authError && (
                <div className="p-3 rounded-sm border border-destructive/40 bg-destructive/10 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
                  <p className="text-sm font-medium text-destructive">{authError}</p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 rounded-sm text-sm font-semibold bg-forest-600 border border-forest-700 hover:bg-forest-700 text-ivory-50 transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-ivory-300 dark:border-charcoal-800 text-center text-sm text-charcoal-600 dark:text-charcoal-400">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-forest-700 dark:text-forest-400 hover:underline"
              >
                Register
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
