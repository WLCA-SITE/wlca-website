import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  ArrowRight,
  User,
  FileText,
  Image,
  Calendar,
  Mail,
  CheckCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  { id: 1, name: "Basic Info", icon: User },
  { id: 2, name: "Bio & Details", icon: FileText },
  { id: 3, name: "Images", icon: Image },
  { id: 4, name: "Calendly", icon: Calendar },
  { id: 5, name: "Contact", icon: Mail },
];

const specialtyOptions = [
  "PR Strategy",
  "Media Relations",
  "Crisis Management",
  "Brand Development",
  "Content Strategy",
  "Influencer Marketing",
  "Social Media",
  "Event Marketing",
  "Podcast Production",
  "Video Production",
];

const STORAGE_KEY = "westlevy_onboarding_draft";

const PortalOnboarding = () => {
  const { user, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasRestoredData, setHasRestoredData] = useState(false);
  const [formData, setFormData] = useState({
    honorific: "",
    firstName: "",
    lastName: "",
    roleTitle: "",
    shortBio: "",
    fullBio: "",
    specialties: [] as string[],
    phone: "",
    email: "",
    website: "",
    calendlyUrl: "",
    contactEmail: "",
    portfolioUrl: "",
    portfolioLabel: "",
  });

  // Restore form data from localStorage on mount (only once)
  useEffect(() => {
    if (hasRestoredData) return; // Prevent multiple restorations

    try {
      const savedData = localStorage.getItem(STORAGE_KEY);
      if (savedData) {
        const parsed = JSON.parse(savedData);

        // Check if data is recent (within last 7 days)
        const timestamp = parsed.timestamp ? new Date(parsed.timestamp) : null;
        const isRecent = timestamp && (Date.now() - timestamp.getTime()) < 7 * 24 * 60 * 60 * 1000;

        if (isRecent && parsed.formData) {
          setFormData(parsed.formData);

          if (parsed.currentStep) {
            setCurrentStep(parsed.currentStep);
          }

          // Show notification that progress was restored
          toast({
            title: "Progress restored",
            description: "Your onboarding progress has been restored from your last session.",
          });

          setHasRestoredData(true);
        } else if (!isRecent) {
          // Clear old data
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch (error) {
      console.error("Failed to restore onboarding data:", error);
      // Clear corrupted data
      localStorage.removeItem(STORAGE_KEY);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  // Save form data to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          formData,
          currentStep,
          timestamp: new Date().toISOString(),
        })
      );
    } catch (error) {
      console.error("Failed to save onboarding data:", error);
    }
  }, [formData, currentStep]);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </Layout>
    );
  }

  if (!isAuthenticated) {
    navigate("/auth");
    return null;
  }

  const generateSlug = (firstName: string, lastName: string) => {
    return `${firstName}-${lastName}`.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-");
  };

  const calculateCompleteness = () => {
    let score = 0;
    if (formData.firstName && formData.lastName) score += 20;
    if (formData.roleTitle) score += 10;
    if (formData.shortBio) score += 10;
    if (formData.fullBio) score += 15;
    if (formData.specialties.length > 0) score += 10;
    if (formData.calendlyUrl) score += 15;
    if (formData.contactEmail) score += 10;
    if (formData.phone || formData.email || formData.website) score += 10;
    return Math.min(score, 100);
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const toggleSpecialty = (specialty: string) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.includes(specialty)
        ? prev.specialties.filter(s => s !== specialty)
        : [...prev.specialties, specialty],
    }));
  };

  const handleSubmit = async () => {
    if (!user) return;

    setIsSubmitting(true);

    try {
      // Check for existing profile first
      const { data: existingProfile } = await supabase
        .from("agent_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (existingProfile) {
        toast({
          title: "Profile already exists",
          description: "Redirecting to your profile editor.",
        });
        navigate("/portal/profile");
        return;
      }

      // Generate unique slug
      const baseSlug = generateSlug(formData.firstName, formData.lastName);
      let slug = baseSlug;
      let slugAttempt = 0;

      // Check for slug uniqueness and append number if needed
      while (slugAttempt < 10) {
        const { data: slugExists } = await supabase
          .from("agent_profiles")
          .select("slug")
          .eq("slug", slug)
          .maybeSingle();

        if (!slugExists) break;

        slugAttempt++;
        slug = `${baseSlug}-${slugAttempt}`;
      }

      if (slugAttempt >= 10) {
        throw new Error("Unable to generate unique profile URL. Please try a different name.");
      }

      // Create agent profile
      const { error: profileError } = await supabase
        .from("agent_profiles")
        .insert({
          user_id: user.id,
          slug: slug,
          honorific: formData.honorific || null,
          first_name: formData.firstName,
          last_name: formData.lastName,
          role_title: formData.roleTitle || null,
          short_bio: formData.shortBio || null,
          full_bio: formData.fullBio ? [formData.fullBio] : null,
          specialties: formData.specialties.length > 0 ? formData.specialties : null,
          phone: formData.phone || null,
          email: formData.email || null,
          website: formData.website || null,
          calendly_url: formData.calendlyUrl || null,
          contact_email: formData.contactEmail || user.email,
          portfolio_url: formData.portfolioUrl || null,
          portfolio_label: formData.portfolioLabel || null,
          profile_completeness: calculateCompleteness(),
        });

      if (profileError) throw profileError;

      // Add agent role to user (check first to avoid duplicates)
      const { data: existingRole } = await supabase
        .from("user_roles")
        .select("id")
        .eq("user_id", user.id)
        .eq("role", "agent")
        .maybeSingle();

      if (!existingRole) {
        const { error: roleError } = await supabase
          .from("user_roles")
          .insert({
            user_id: user.id,
            role: "agent",
          });

        if (roleError) {
          console.warn("Role assignment warning (non-critical):", roleError);
          // Don't fail the entire operation for role assignment
        }
      }

      toast({
        title: "Profile created!",
        description: "Your agent profile has been set up successfully.",
      });

      // Clear localStorage after successful profile creation
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        console.error("Failed to clear onboarding data:", error);
      }

      navigate("/portal");
    } catch (error: unknown) {
      console.error("Profile creation error (full details):", error);
      console.error("Error type:", typeof error);
      console.error("Error keys:", error ? Object.keys(error) : "null");

      let errorMessage = "Failed to create profile. Please try again.";

      // Handle different error types
      if (error && typeof error === 'object' && 'message' in error) {
        const errMsg = String(error.message);
        console.error("Error message:", errMsg);

        if (errMsg.includes("duplicate key") || errMsg.includes("unique")) {
          errorMessage = "A profile with this information already exists. Please try a different name or contact support.";
        } else if (errMsg.includes("violates")) {
          errorMessage = `Database constraint error: ${errMsg}`;
        } else if (errMsg.includes("permission") || errMsg.includes("policy")) {
          errorMessage = "Permission denied. Please try logging out and back in.";
        } else if (errMsg) {
          errorMessage = errMsg;
        }
      }

      toast({
        title: "Error creating profile",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      {/* Header */}
      <section className="py-12 bg-card border-b border-border">
        <div className="container-custom">
          <div className="text-center mb-8">
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
              Set Up Your Agent Profile
            </h1>
            <p className="text-muted-foreground mt-2">
              Complete these steps to start receiving bookings
            </p>
            <p className="text-xs text-green-600 dark:text-green-400 mt-1 flex items-center justify-center gap-1">
              <CheckCircle className="w-3 h-3" />
              Your progress is automatically saved
            </p>
          </div>

          {/* Progress Steps */}
          <div className="flex justify-center">
            <div className="flex items-center gap-2 md:gap-4 overflow-x-auto pb-2">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = step.id === currentStep;
                const isComplete = step.id < currentStep;

                return (
                  <div key={step.id} className="flex items-center">
                    <button
                      onClick={() => setCurrentStep(step.id)}
                      className={cn(
                        "flex items-center gap-2 px-4 py-2 rounded-lg transition-colors",
                        isActive && "bg-primary text-primary-foreground",
                        isComplete && "bg-green-500/10 text-green-500",
                        !isActive && !isComplete && "bg-muted text-muted-foreground"
                      )}
                    >
                      {isComplete ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                      <span className="hidden md:inline text-sm font-medium">
                        {step.name}
                      </span>
                    </button>
                    {index < steps.length - 1 && (
                      <div className="w-8 h-px bg-border mx-2" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Form Content */}
      <section className="section-padding bg-background">
        <div className="container-custom max-w-2xl">
          <div className="bg-card p-8 md:p-10 rounded-2xl border border-border">
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-heading text-xl font-semibold text-foreground mb-1">
                    Basic Information
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Tell us who you are
                  </p>
                </div>

                <div>
                  <Label htmlFor="honorific">Honorific (Optional)</Label>
                  <Input
                    id="honorific"
                    value={formData.honorific}
                    onChange={(e) => setFormData({ ...formData, honorific: e.target.value })}
                    placeholder="e.g., Dr., Professor, Rev."
                    className="mt-2 bg-background max-w-xs"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Professional title or honorific
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      placeholder="Your first name"
                      className="mt-2 bg-background"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      placeholder="Your last name"
                      className="mt-2 bg-background"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="roleTitle">Role / Title</Label>
                  <Input
                    id="roleTitle"
                    value={formData.roleTitle}
                    onChange={(e) => setFormData({ ...formData, roleTitle: e.target.value })}
                    placeholder="e.g., Senior Publicist, Creative Director"
                    className="mt-2 bg-background"
                  />
                </div>

                <div>
                  <Label>Specialties</Label>
                  <p className="text-sm text-muted-foreground mb-3">
                    Select your areas of expertise
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {specialtyOptions.map((specialty) => (
                      <button
                        key={specialty}
                        type="button"
                        onClick={() => toggleSpecialty(specialty)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-sm font-medium transition-colors",
                          formData.specialties.includes(specialty)
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {specialty}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Bio & Details */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-heading text-xl font-semibold text-foreground mb-1">
                    Bio & Details
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Share your story and expertise
                  </p>
                </div>

                <div>
                  <Label htmlFor="shortBio">Short Bio</Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    A brief one-liner for previews (max 160 characters)
                  </p>
                  <Input
                    id="shortBio"
                    value={formData.shortBio}
                    onChange={(e) => setFormData({ ...formData, shortBio: e.target.value })}
                    placeholder="A brief description of who you are..."
                    maxLength={160}
                    className="bg-background"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {formData.shortBio.length}/160
                  </p>
                </div>

                <div>
                  <Label htmlFor="fullBio">Full Bio</Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    Your complete professional story
                  </p>
                  <Textarea
                    id="fullBio"
                    value={formData.fullBio}
                    onChange={(e) => setFormData({ ...formData, fullBio: e.target.value })}
                    placeholder="Share your background, experience, and what drives you..."
                    rows={8}
                    className="bg-background resize-none"
                  />
                </div>
              </div>
            )}

            {/* Step 3: Images */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-heading text-xl font-semibold text-foreground mb-1">
                    Profile Images
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Upload your professional photos
                  </p>
                </div>

                <div className="bg-muted/50 rounded-xl p-8 text-center border-2 border-dashed border-border">
                  <Image className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium text-foreground mb-2">
                    Image Upload Coming Soon
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    For now, you can skip this step and add images later from your profile settings.
                  </p>
                </div>
              </div>
            )}

            {/* Step 4: Calendly */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-heading text-xl font-semibold text-foreground mb-1">
                    Booking Integration
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Connect your Calendly for bookings
                  </p>
                </div>

                <div>
                  <Label htmlFor="calendlyUrl">Calendly URL</Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    Paste your Calendly scheduling link
                  </p>
                  <Input
                    id="calendlyUrl"
                    value={formData.calendlyUrl}
                    onChange={(e) => setFormData({ ...formData, calendlyUrl: e.target.value })}
                    placeholder="https://calendly.com/your-link"
                    className="bg-background"
                  />
                </div>

                <div className="bg-primary/5 rounded-xl p-6 border border-primary/20">
                  <h4 className="font-medium text-foreground mb-2">
                    Don't have Calendly?
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Create a free account at{" "}
                    <a
                      href="https://calendly.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      calendly.com
                    </a>{" "}
                    to enable booking on your profile.
                  </p>
                </div>
              </div>
            )}

            {/* Step 5: Contact */}
            {currentStep === 5 && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-heading text-xl font-semibold text-foreground mb-1">
                    Contact Information
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    How people can reach you
                  </p>
                </div>

                <div>
                  <Label htmlFor="contactEmail">Inquiry Email *</Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    Where contact form submissions will be sent
                  </p>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    placeholder={user?.email || "your@email.com"}
                    className="bg-background"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone (optional)</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (555) 123-4567"
                      className="mt-2 bg-background"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Public Email (optional)</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="public@email.com"
                      className="mt-2 bg-background"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="website">Website (optional)</Label>
                  <Input
                    id="website"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="yourwebsite.com"
                    className="mt-2 bg-background"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="portfolioUrl">Portfolio URL (optional)</Label>
                    <Input
                      id="portfolioUrl"
                      value={formData.portfolioUrl}
                      onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                      placeholder="https://..."
                      className="mt-2 bg-background"
                    />
                  </div>
                  <div>
                    <Label htmlFor="portfolioLabel">Portfolio Button Label</Label>
                    <Input
                      id="portfolioLabel"
                      value={formData.portfolioLabel}
                      onChange={(e) => setFormData({ ...formData, portfolioLabel: e.target.value })}
                      placeholder="Download my Portfolio"
                      className="mt-2 bg-background"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-6 border-t border-border">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 1}
                className="border-border"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>

              {currentStep < steps.length ? (
                <Button
                  onClick={handleNext}
                  disabled={currentStep === 1 && (!formData.firstName || !formData.lastName)}
                  className="bg-primary text-primary-foreground"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !formData.firstName || !formData.lastName}
                  className="bg-primary text-primary-foreground"
                >
                  {isSubmitting ? "Creating Profile..." : "Complete Setup"}
                  <CheckCircle className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default PortalOnboarding;
