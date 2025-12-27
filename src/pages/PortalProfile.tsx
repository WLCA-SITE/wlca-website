import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ImageUpload } from "@/components/portal/ImageUpload";
import {
  User,
  FileText,
  Phone,
  Briefcase,
  Layout as LayoutIcon,
  Share2,
  Image as ImageIcon,
  Loader2,
  Eye,
  CheckCircle,
  XCircle,
  Trash2,
  Plus,
  GripVertical,
} from "lucide-react";
import { Database } from "@/integrations/supabase/types";

type AgentProfile = Database["public"]["Tables"]["agent_profiles"]["Row"];
type AgentMedia = Database["public"]["Tables"]["agent_media"]["Row"];
type AgentSocial = Database["public"]["Tables"]["agent_socials"]["Row"];
type AgentSection = Database["public"]["Tables"]["agent_sections"]["Row"];
type PortfolioItem = Database["public"]["Tables"]["portfolio_items"]["Row"];

const PortalProfile = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // State for profile data
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<AgentProfile | null>(null);
  const [media, setMedia] = useState<AgentMedia[]>([]);
  const [socials, setSocials] = useState<AgentSocial[]>([]);
  const [sections, setSections] = useState<AgentSection[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);

  // Form state
  const [honorific, setHonorific] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [shortBio, setShortBio] = useState("");
  const [fullBio, setFullBio] = useState<string[]>([""]);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [calendlyUrl, setCalendlyUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [portfolioLabel, setPortfolioLabel] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/auth");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const fetchProfileData = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch agent profile
      const { data: profileData, error: profileError } = await supabase
        .from("agent_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profileData) {
        // No profile yet, redirect to onboarding
        navigate("/portal/onboarding");
        return;
      }

      setProfile(profileData);

      // Set form values
      setHonorific(profileData.honorific || "");
      setFirstName(profileData.first_name);
      setLastName(profileData.last_name);
      setRoleTitle(profileData.role_title || "");
      setSpecialties(profileData.specialties || []);
      setShortBio(profileData.short_bio || "");
      setFullBio(profileData.full_bio || [""]);
      setPhone(profileData.phone || "");
      setEmail(profileData.email || "");
      setWebsite(profileData.website || "");
      setContactEmail(profileData.contact_email || "");
      setCalendlyUrl(profileData.calendly_url || "");
      setPortfolioUrl(profileData.portfolio_url || "");
      setPortfolioLabel(profileData.portfolio_label || "");

      // Fetch related data
      const [mediaRes, socialsRes, sectionsRes, portfolioRes] = await Promise.all([
        supabase
          .from("agent_media")
          .select("*")
          .eq("agent_id", profileData.id)
          .order("sort_order", { ascending: true }),
        supabase
          .from("agent_socials")
          .select("*")
          .eq("agent_id", profileData.id),
        supabase
          .from("agent_sections")
          .select("*")
          .eq("agent_id", profileData.id)
          .order("sort_order", { ascending: true }),
        supabase
          .from("portfolio_items")
          .select("*")
          .eq("agent_id", profileData.id)
          .order("sort_order", { ascending: true }),
      ]);

      if (mediaRes.data) setMedia(mediaRes.data);
      if (socialsRes.data) setSocials(socialsRes.data);
      if (sectionsRes.data) setSections(sectionsRes.data);
      if (portfolioRes.data) setPortfolio(portfolioRes.data);
    } catch (error: unknown) {
      console.error("Error fetching profile:", error);
      toast({
        title: "Error loading profile",
        description: error instanceof Error ? error.message : "Failed to load profile",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast, navigate]);

  useEffect(() => {
    if (user) {
      fetchProfileData();
    }
  }, [user, fetchProfileData]);

  const calculateCompleteness = () => {
    let filledFields = 0;
    const totalFields = 15;

    if (firstName) filledFields++;
    if (lastName) filledFields++;
    if (roleTitle) filledFields++;
    if (specialties.length > 0) filledFields++;
    if (shortBio) filledFields++;
    if (fullBio.some((p) => p.trim())) filledFields++;
    if (phone) filledFields++;
    if (email) filledFields++;
    if (website) filledFields++;
    if (contactEmail) filledFields++;
    if (calendlyUrl) filledFields++;
    if (media.length > 0) filledFields++;
    if (socials.length > 0) filledFields++;
    if (sections.length > 0) filledFields++;
    if (portfolio.length > 0) filledFields++;

    return Math.round((filledFields / totalFields) * 100);
  };

  // Update profile completeness in database (call after media/publish operations)
  const updateCompleteness = async () => {
    if (!profile) return;

    try {
      const completeness = calculateCompleteness();
      await supabase
        .from("agent_profiles")
        .update({ profile_completeness: completeness })
        .eq("id", profile.id);
    } catch (error) {
      console.error("Failed to update completeness:", error);
    }
  };

  const saveBasicInfo = async () => {
    if (!profile) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("agent_profiles")
        .update({
          honorific: honorific || null,
          first_name: firstName,
          last_name: lastName,
          role_title: roleTitle,
          specialties: specialties,
          profile_completeness: calculateCompleteness(),
        })
        .eq("id", profile.id);

      if (error) throw error;

      toast({
        title: "Saved",
        description: "Basic info updated successfully.",
      });

      fetchProfileData(); // Refresh
    } catch (error: unknown) {
      toast({
        title: "Error saving",
        description: error instanceof Error ? error.message : "Failed to save",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const saveBio = async () => {
    if (!profile) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("agent_profiles")
        .update({
          short_bio: shortBio,
          full_bio: fullBio.filter((p) => p.trim()),
          profile_completeness: calculateCompleteness(),
        })
        .eq("id", profile.id);

      if (error) throw error;

      toast({
        title: "Saved",
        description: "Bio updated successfully.",
      });
    } catch (error: unknown) {
      toast({
        title: "Error saving",
        description: error instanceof Error ? error.message : "Failed to save",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const saveContact = async () => {
    if (!profile) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("agent_profiles")
        .update({
          phone,
          email,
          website,
          contact_email: contactEmail,
          calendly_url: calendlyUrl,
          portfolio_url: portfolioUrl,
          portfolio_label: portfolioLabel,
          profile_completeness: calculateCompleteness(),
        })
        .eq("id", profile.id);

      if (error) throw error;

      toast({
        title: "Saved",
        description: "Contact info updated successfully.",
      });
    } catch (error: unknown) {
      toast({
        title: "Error saving",
        description: error instanceof Error ? error.message : "Failed to save",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async () => {
    if (!profile) return;

    const newPublishState = !profile.is_published;

    // Warn if publishing with low completeness
    if (newPublishState && profile.profile_completeness < 50) {
      if (
        !confirm(
          "Your profile is less than 50% complete. Are you sure you want to publish?"
        )
      ) {
        return;
      }
    }

    try {
      const { error } = await supabase
        .from("agent_profiles")
        .update({
          is_published: newPublishState,
          profile_completeness: calculateCompleteness() // Update completeness on publish
        })
        .eq("id", profile.id);

      if (error) throw error;

      toast({
        title: newPublishState ? "Published" : "Unpublished",
        description: newPublishState
          ? "Your profile is now live and visible to the public."
          : "Your profile has been unpublished.",
      });

      await fetchProfileData();
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  };

  const handleImageUpload = async (url: string) => {
    if (!profile) return;

    try {
      // Determine if this should be primary (if no other images exist)
      const isPrimary = media.length === 0;

      const { error } = await supabase.from("agent_media").insert({
        agent_id: profile.id,
        url,
        type: "image",
        is_primary: isPrimary,
        sort_order: media.length,
      });

      if (error) throw error;

      toast({
        title: "Image uploaded",
        description: "Your image has been added to your profile.",
      });

      await fetchProfileData();
      // Update completeness after media state is refreshed
      await updateCompleteness();
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  };

  const setAsPrimaryImage = async (imageId: string) => {
    if (!profile) return;

    try {
      // Set all images to non-primary
      await supabase
        .from("agent_media")
        .update({ is_primary: false })
        .eq("agent_id", profile.id);

      // Set selected image as primary
      const { error } = await supabase
        .from("agent_media")
        .update({ is_primary: true })
        .eq("id", imageId);

      if (error) throw error;

      toast({
        title: "Primary image updated",
      });

      fetchProfileData();
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  };

  const deleteImage = async (imageId: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return;

    try {
      const { error } = await supabase
        .from("agent_media")
        .delete()
        .eq("id", imageId);

      if (error) throw error;

      toast({
        title: "Image deleted",
      });

      await fetchProfileData();
      // Update completeness after media state is refreshed
      await updateCompleteness();
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  };

  const removeSpecialty = (index: number) => {
    setSpecialties(specialties.filter((_, i) => i !== index));
  };

  const addBioParagraph = () => {
    setFullBio([...fullBio, ""]);
  };

  const updateBioParagraph = (index: number, value: string) => {
    const updated = [...fullBio];
    updated[index] = value;
    setFullBio(updated);
  };

  const removeBioParagraph = (index: number) => {
    if (fullBio.length > 1) {
      setFullBio(fullBio.filter((_, i) => i !== index));
    }
  };

  if (authLoading || loading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <Layout>
      {/* Header */}
      <section className="py-12 bg-card border-b border-border">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-muted-foreground text-sm">Profile Editor</p>
              <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
                {firstName} {lastName}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                onClick={togglePublish}
                className={
                  profile.is_published
                    ? "border-green-500 text-green-500"
                    : "border-yellow-500 text-yellow-500"
                }
              >
                {profile.is_published ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Published
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 mr-2" />
                    Draft
                  </>
                )}
              </Button>
              {profile.is_published && (
                <Button variant="outline" asChild>
                  <Link to={`/team/${profile.slug}`} target="_blank">
                    <Eye className="w-4 h-4 mr-2" />
                    Preview
                  </Link>
                </Button>
              )}
              <Button variant="outline" asChild>
                <Link to="/portal">Back to Portal</Link>
              </Button>
            </div>
          </div>

          {/* Profile Completeness */}
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Profile completeness</span>
              <span className="text-primary font-medium">{profile.profile_completeness}%</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${profile.profile_completeness}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <Tabs defaultValue="basic" className="space-y-6">
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="basic">
                <User className="w-4 h-4 mr-2" />
                Basic
              </TabsTrigger>
              <TabsTrigger value="bio">
                <FileText className="w-4 h-4 mr-2" />
                Bio
              </TabsTrigger>
              <TabsTrigger value="contact">
                <Phone className="w-4 h-4 mr-2" />
                Contact
              </TabsTrigger>
              <TabsTrigger value="media">
                <ImageIcon className="w-4 h-4 mr-2" />
                Media
              </TabsTrigger>
            </TabsList>

            {/* Basic Info Tab */}
            <TabsContent value="basic" className="space-y-6">
              <div className="bg-card p-8 rounded-2xl border border-border">
                <h2 className="font-heading text-xl font-semibold mb-6">Basic Information</h2>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="honorific">Honorific (Optional)</Label>
                    <Input
                      id="honorific"
                      value={honorific}
                      onChange={(e) => setHonorific(e.target.value)}
                      placeholder="e.g., Dr., Professor, Rev."
                      className="max-w-xs"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Professional title or honorific (e.g., Dr., Professor, Rev., etc.)
                    </p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="roleTitle">Role / Title</Label>
                    <Input
                      id="roleTitle"
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      placeholder="e.g., Senior Publicist, Creative Director"
                    />
                  </div>
                  <div>
                    <Label htmlFor="specialtyInput">Specialties (max 10)</Label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {specialties.map((specialty, index) => (
                        <div
                          key={index}
                          className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm flex items-center gap-2"
                        >
                          {specialty}
                          <button
                            onClick={() => removeSpecialty(index)}
                            className="hover:text-destructive"
                          >
                            <XCircle className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <Input
                      id="specialtyInput"
                      placeholder="Type a specialty and press Enter..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const value = e.currentTarget.value.trim();
                          if (value && !specialties.includes(value) && specialties.length < 10) {
                            setSpecialties([...specialties, value]);
                            e.currentTarget.value = '';
                          } else if (specialties.length >= 10) {
                            toast({
                              title: "Maximum reached",
                              description: "You can add up to 10 specialties.",
                              variant: "destructive",
                            });
                          }
                        }
                      }}
                      disabled={specialties.length >= 10}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {specialties.length}/10 specialties added
                    </p>
                  </div>
                  <Button onClick={saveBasicInfo} disabled={saving} className="bg-primary">
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Basic Info"
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Bio Tab */}
            <TabsContent value="bio" className="space-y-6">
              <div className="bg-card p-8 rounded-2xl border border-border">
                <h2 className="font-heading text-xl font-semibold mb-6">Biography</h2>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="shortBio">Short Bio (200 characters)</Label>
                    <Textarea
                      id="shortBio"
                      value={shortBio}
                      onChange={(e) => setShortBio(e.target.value)}
                      maxLength={200}
                      rows={3}
                      placeholder="A brief introduction..."
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {shortBio.length}/200 characters
                    </p>
                  </div>
                  <div>
                    <Label>Full Bio Paragraphs</Label>
                    <div className="space-y-3">
                      {fullBio.map((paragraph, index) => (
                        <div key={index} className="flex gap-2">
                          <Textarea
                            value={paragraph}
                            onChange={(e) => updateBioParagraph(index, e.target.value)}
                            rows={4}
                            placeholder={`Paragraph ${index + 1}...`}
                            className="flex-1"
                          />
                          {fullBio.length > 1 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeBioParagraph(index)}
                              className="text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={addBioParagraph}
                      className="mt-2 border-dashed"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Paragraph
                    </Button>
                  </div>
                  <Button onClick={saveBio} disabled={saving} className="bg-primary">
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Bio"
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Contact Tab */}
            <TabsContent value="contact" className="space-y-6">
              <div className="bg-card p-8 rounded-2xl border border-border">
                <h2 className="font-heading text-xl font-semibold mb-6">Contact Information</h2>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Public Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourwebsite.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="contactEmail">Contact Email (for inquiries)</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="inquiries@email.com"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Where form submissions will be sent
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="calendlyUrl">Calendly URL</Label>
                    <Input
                      id="calendlyUrl"
                      type="url"
                      value={calendlyUrl}
                      onChange={(e) => setCalendlyUrl(e.target.value)}
                      placeholder="https://calendly.com/yourusername"
                    />
                  </div>
                  <div>
                    <Label htmlFor="portfolioUrl">Portfolio/Download URL</Label>
                    <Input
                      id="portfolioUrl"
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://yourportfolio.com/download"
                    />
                  </div>
                  <div>
                    <Label htmlFor="portfolioLabel">Portfolio Link Label</Label>
                    <Input
                      id="portfolioLabel"
                      value={portfolioLabel}
                      onChange={(e) => setPortfolioLabel(e.target.value)}
                      placeholder="Download Portfolio"
                    />
                  </div>
                  <Button onClick={saveContact} disabled={saving} className="bg-primary">
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Contact Info"
                    )}
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Media Tab */}
            <TabsContent value="media" className="space-y-6">
              <div className="bg-card p-8 rounded-2xl border border-border">
                <h2 className="font-heading text-xl font-semibold mb-6">Profile Images</h2>

                {/* Existing Images */}
                {media.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-medium mb-4">Your Images</h3>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {media.map((img) => (
                        <div key={img.id} className="relative group">
                          <img
                            src={img.url}
                            alt="Profile"
                            className="w-full h-48 object-cover rounded-lg border border-border"
                          />
                          {img.is_primary && (
                            <div className="absolute top-2 left-2 bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-medium">
                              Primary
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                            {!img.is_primary && (
                              <Button
                                size="sm"
                                onClick={() => setAsPrimaryImage(img.id)}
                                className="bg-white text-black"
                              >
                                Set Primary
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteImage(img.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Upload New Image */}
                <div>
                  <h3 className="font-medium mb-4">Upload New Image</h3>
                  {user && <ImageUpload onUploadComplete={handleImageUpload} userId={user.id} />}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </Layout>
  );
};

export default PortalProfile;
