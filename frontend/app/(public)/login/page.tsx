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

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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
    <div className="min-h-screen flex items-center justify-center bg-snow-200 dark:bg-espresso-950 p-4 sm:p-6 selection:bg-brown-600/20">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center text-sm font-medium text-espresso-600 hover:text-brown-600 dark:text-espresso-300 dark:hover:text-brown-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <span className="text-lg font-extrabold tracking-tight text-espresso-900 dark:text-snow-100">
            Sevior<span className="text-brown-600">.</span>
          </span>
        </div>

        <Card className="rounded-sm bg-snow-50 dark:bg-espresso-900 border border-snow-400 dark:border-espresso-700 shadow-none">
          <CardHeader className="text-center pb-5 border-b border-snow-300 dark:border-espresso-800">
            <CardTitle className="text-2xl font-bold tracking-tight text-espresso-900 dark:text-snow-100">
              Sign in to Sevior
            </CardTitle>
            <CardDescription className="text-espresso-500 dark:text-espresso-400">
              Access your isolated agency workspace
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Email */}
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-espresso-800 dark:text-snow-200">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@agency.com"
                  disabled={isSubmitting}
                  className={`rounded-sm bg-snow-100 dark:bg-espresso-950 border-snow-400 dark:border-espresso-700 text-espresso-900 dark:text-snow-100 ${
                    errors.email
                      ? "border-destructive focus-visible:ring-destructive"
                      : "focus-visible:ring-brown-600"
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
                  <Label htmlFor="password" className="text-espresso-800 dark:text-snow-200">
                    Password
                  </Label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-brown-700 hover:text-brown-600 dark:text-brown-400 dark:hover:text-brown-300 transition-colors"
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
                    className={`pr-10 rounded-sm bg-snow-100 dark:bg-espresso-950 border-snow-400 dark:border-espresso-700 text-espresso-900 dark:text-snow-100 ${
                      errors.password
                        ? "border-destructive focus-visible:ring-destructive"
                        : "focus-visible:ring-brown-600"
                    }`}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-espresso-500 hover:text-espresso-800 dark:hover:text-snow-200 focus:outline-none transition-colors"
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
                  className="rounded-xs border-snow-500 data-[state=checked]:bg-brown-600 data-[state=checked]:border-brown-600"
                />
                <Label
                  htmlFor="rememberMe"
                  className="text-sm font-medium text-espresso-600 dark:text-espresso-300 cursor-pointer"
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
                className="w-full h-11 rounded-sm text-sm font-semibold bg-brown-600 border border-brown-700 hover:bg-brown-700 text-snow-50 transition-colors"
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

            <div className="mt-6 pt-5 border-t border-snow-300 dark:border-espresso-800 text-center text-sm text-espresso-600 dark:text-espresso-400">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-brown-700 dark:text-brown-400 hover:underline"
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
