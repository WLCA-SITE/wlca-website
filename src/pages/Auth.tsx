import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, CheckCircle2, ShieldCheck, AlertCircle } from "lucide-react";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const signupSchema = loginSchema.extend({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
});

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [signupEmail, setSignupEmail] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [signupToken, setSignupToken] = useState<string | null>(null);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [tokenChecking, setTokenChecking] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  const purchaseSuccess = useMemo(() => searchParams.get("purchase") === "success", [searchParams]);
  const tokenFromUrl = useMemo(() => searchParams.get("token"), [searchParams]);
  const emailFromUrl = useMemo(() => searchParams.get("email"), [searchParams]);

  // Check and validate signup token
  useEffect(() => {
    const validateToken = async () => {
      if (!tokenFromUrl || !emailFromUrl) {
        setTokenValid(null);
        return;
      }

      setTokenChecking(true);

      try {
        // Validate token using RPC function
        const { data: isValid, error } = await supabase
          .rpc('validate_signup_token', {
            _token: tokenFromUrl,
            _email: emailFromUrl
          });

        if (error) throw error;

        if (isValid) {
          setSignupToken(tokenFromUrl);
          setTokenValid(true);
          setFormData(prev => ({ ...prev, email: emailFromUrl }));
          setIsLogin(false); // Force signup mode
          toast({
            title: "Signup link verified!",
            description: "Complete your account creation below.",
          });
        } else {
          setTokenValid(false);
          toast({
            title: "Invalid or expired link",
            description: "This signup link is no longer valid. Please contact support.",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Token validation error:", error);
        setTokenValid(false);
      } finally {
        setTokenChecking(false);
      }
    };

    validateToken();
  }, [tokenFromUrl, emailFromUrl, toast]);

  useEffect(() => {
    if (purchaseSuccess) {
      toast({
        title: "Purchase successful",
        description: "Welcome! Please create your account to access your partnership dashboard.",
      });
    }
  }, [purchaseSuccess, toast]);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate("/client/dashboard");
      }
    };
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        navigate("/client/dashboard");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const validateForm = () => {
    try {
      if (isLogin) {
        loginSchema.parse(formData);
      } else {
        signupSchema.parse(formData);
      }
      setErrors({});
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        err.errors.forEach((e) => {
          if (e.path[0]) newErrors[e.path[0] as string] = e.message;
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });
        if (error) throw error;
        toast({
          title: "Welcome back!",
          description: "You're signed in. Redirecting to your dashboard.",
        });
      } else {
        const redirectTo = `${window.location.origin}/client/dashboard`;
        const { error, data } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            emailRedirectTo: redirectTo,
            data: {
              full_name: formData.fullName,
              signup_token: signupToken || undefined, // Pass token to user metadata
            },
          },
        });
        if (error) throw error;

        // If using a token, mark it as used and process the purchase
        if (signupToken && data.user) {
          await supabase.rpc('mark_token_used', {
            _token: signupToken,
            _user_id: data.user.id
          });

          // Process the pending purchase automatically
          try {
            const processResponse = await fetch(
              `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/process-token-signup`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                },
                body: JSON.stringify({
                  token: signupToken,
                  userId: data.user.id,
                }),
              }
            );

            if (!processResponse.ok) {
              console.error('Failed to process token signup:', await processResponse.text());
            } else {
              console.log('Purchase processed successfully');
            }
          } catch (processError) {
            console.error('Error processing purchase:', processError);
            // Don't block signup on processing error
          }
        }

        setSignupSuccess(true);
        setSignupEmail(formData.email);
        setFormData({ email: "", password: "", fullName: "" });
        toast({
          title: "Check your email",
          description: "We sent a verification link to finish creating your account.",
        });
      }
    } catch (error: unknown) {
      let message = error instanceof Error ? error.message : "An error occurred";
      if (message.includes("User already registered")) {
        message = "An account with this email already exists. Please sign in.";
      } else if (message.includes("Invalid login credentials")) {
        message = "Invalid email or password. Please try again.";
      }
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const backgroundImage =
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80";

  const hasValidToken = tokenValid === true;

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-800 shadow-2xl">
            <img
              src={backgroundImage}
              alt="Partnership welcome"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8 space-y-3">
              <p className="text-sm uppercase tracking-widest text-white/70">Welcome partner</p>
              <h2 className="text-3xl font-semibold leading-tight">Capturing your momentum</h2>
              <p className="text-white/80 text-sm">
                Create your account to access campaigns, billing, and concierge services.
              </p>
            </div>
          </div>

          <div className="relative rounded-3xl border border-white/10 bg-slate-900/80 shadow-2xl p-8 backdrop-blur">
            {purchaseSuccess && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-full max-w-sm">
                <div className="mx-auto flex items-center gap-3 rounded-full bg-emerald-500/10 border border-emerald-500/40 px-4 py-2 text-sm text-emerald-100 shadow-lg">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Purchase successful! Create your account to continue.</span>
                </div>
              </div>
            )}

            {hasValidToken && (
              <div className="mb-6">
                <Alert className="bg-blue-500/10 border-blue-500/40 text-blue-100">
                  <ShieldCheck className="h-4 w-4" />
                  <AlertDescription>
                    Complete your partnership signup using your verified purchase link.
                  </AlertDescription>
                </Alert>
              </div>
            )}

            {tokenValid === false && (
              <div className="mb-6">
                <Alert className="bg-red-500/10 border-red-500/40 text-red-100">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    This signup link is invalid or has expired. Please contact support for assistance.
                  </AlertDescription>
                </Alert>
              </div>
            )}

            <div className="space-y-2 mb-6">
              <p className="text-sm text-white/70">Partners</p>
              <h1 className="text-3xl font-heading font-semibold text-white">
                {isLogin ? "Sign in to your account" : "Create your account"}
              </h1>
            </div>

            {!hasValidToken && (
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => {
                    setIsLogin(true);
                    setSignupSuccess(false);
                  }}
                  className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                    isLogin
                      ? "bg-white text-slate-900"
                      : "bg-slate-800 text-white/70 hover:text-white"
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setIsLogin(false);
                    setSignupSuccess(false);
                  }}
                  disabled={tokenValid === false}
                  className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                    !isLogin
                      ? "bg-white text-slate-900"
                      : "bg-slate-800 text-white/70 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  }`}
                >
                  Sign Up
                </button>
              </div>
            )}

            {signupSuccess && !isLogin ? (
              <div className="space-y-4 text-center bg-slate-800/60 border border-white/10 rounded-xl p-6">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-primary font-semibold text-xl mx-auto">
                  ✓
                </div>
                <h2 className="text-xl font-semibold text-white">Verify your email</h2>
                <p className="text-white/70">
                  We sent a verification link to <span className="font-medium text-white">{signupEmail}</span>.
                  Open the email from West Levy Creative Agency to confirm your account.
                </p>
                <ul className="text-sm text-white/60 space-y-1 text-left">
                  <li>• Check spam or promotions if you don't see it.</li>
                  <li>• Click the link to be redirected to your dashboard.</li>
                  <li>• Need help? Contact hello@westlevy.com.</li>
                </ul>
                <div className="pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setSignupSuccess(false);
                      setIsLogin(true);
                    }}
                    className="w-full"
                  >
                    Back to Sign In
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {!isLogin && (
                  <div>
                    <Label htmlFor="fullName" className="text-white">
                      Full Name
                    </Label>
                    <div className="relative mt-2">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                      <Input
                        id="fullName"
                        placeholder="Your full name"
                        value={formData.fullName}
                        onChange={(e) =>
                          setFormData({ ...formData, fullName: e.target.value })
                        }
                        className="pl-10 bg-slate-800/70 border-white/10 text-white placeholder:text-white/40"
                      />
                    </div>
                    {errors.fullName && (
                      <p className="text-sm text-destructive mt-1">{errors.fullName}</p>
                    )}
                  </div>
                )}

                <div>
                  <Label htmlFor="email" className="text-white">
                    Email Address
                  </Label>
                  <div className="relative mt-2">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      disabled={hasValidToken} // Lock email if using token
                      className="pl-10 bg-slate-800/70 border-white/10 text-white placeholder:text-white/40 disabled:opacity-60"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-sm text-destructive mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="password" className="text-white">
                    Password
                  </Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      className="pl-10 bg-slate-800/70 border-white/10 text-white placeholder:text-white/40"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-sm text-destructive mt-1">{errors.password}</p>
                  )}
                </div>

                <Button type="submit" disabled={isLoading || tokenChecking} className="w-full">
                  {isLoading ? "Please wait..." : isLogin ? "Sign In" : "Create Account"}
                  {!isLoading && <ArrowRight className="w-4 h-4 ml-2" />}
                </Button>
              </form>
            )}

            <div className="mt-6 text-sm text-white/60">
              Agents: use your private link to sign in.{" "}
              <Link to="/agent-login" className="text-primary font-medium">
                Go to agent login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Auth;
