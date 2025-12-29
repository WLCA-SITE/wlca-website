import { useCallback, useEffect, useState } from "react";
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
  Image as ImageIcon,
  Loader2,
  CheckCircle,
  XCircle,
  Trash2,
  Plus,
} from "lucide-react";
import { Database } from "@/integrations/supabase/types";

type AgentProfile = Database["public"]["Tables"]["agent_profiles"]["Row"];
type AgentMedia = Database["public"]["Tables"]["agent_media"]["Row"];
type AgentSocial = Database["public"]["Tables"]["agent_socials"]["Row"];
type AgentSection = Database["public"]["Tables"]["agent_sections"]["Row"];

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

  // Form state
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

      const { data: profileData, error: profileError } = await supabase
        .from("agent_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profileData) {
        navigate("/portal/onboarding");
        return;
      }

      setProfile(profileData);

      // Set form values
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
      const [mediaRes, socialsRes, sectionsRes] = await Promise.all([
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
      ]);

      if (mediaRes.data) setMedia(mediaRes.data);
      if (socialsRes.data) setSocials(socialsRes.data);
      if (sectionsRes.data) setSections(sectionsRes.data);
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
    const totalFields = 13;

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

    return Math.round((filledFields / totalFields) * 100);
  };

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

      fetchProfileData();
    } catch (error: unknown) {
      toast({
        title: "Error saving",
        description: error instanceof Error ? error.message : "Failed to save basic info",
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
        description: error instanceof Error ? error.message : "Failed to save bio",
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
        description: error instanceof Error ? error.message : "Failed to save contact info",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async () => {
    if (!profile) return;

    const newPublishState = !profile.is_published;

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
          profile_completeness: calculateCompleteness(),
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
        description: error instanceof Error ? error.message : "Failed to update publish state",
        variant: "destructive",
      });
    }
  };

  const handleImageUpload = async (url: string, imageType: 'banner' | 'portrait' | 'achievement' | 'expertise' = 'portrait') => {
    if (!profile) return;

    let uploadedFilePath: string | null = null;

    try {
      // Extract file path for potential cleanup
      const urlParts = url.split('/agent-images/');
      if (urlParts.length > 1) {
        uploadedFilePath = urlParts[1].split('?')[0];
      }

      // Determine sort order based on type
      const sortOrderMap = {
        'banner': -1,
        'portrait': 0,
        'achievement': 1,
        'expertise': 2
      };

      // Check if this type already exists
      const existingImage = media.find(m => m.type === imageType);
      const isPrimary = imageType === 'banner';

      if (existingImage) {
        // Update existing image
        const { error } = await supabase
          .from("agent_media")
          .update({ url, is_primary: isPrimary })
          .eq("id", existingImage.id);

        if (error) throw error;

        toast({
          title: `${imageType.charAt(0).toUpperCase() + imageType.slice(1)} updated`,
          description: "Your image has been updated.",
        });
      } else {
        // Insert new image
        const { error } = await supabase.from("agent_media").insert({
          agent_id: profile.id,
          url,
          type: imageType,
          is_primary: isPrimary,
          sort_order: sortOrderMap[imageType],
        });

        if (error) throw error;

        toast({
          title: `${imageType.charAt(0).toUpperCase() + imageType.slice(1)} uploaded`,
          description: "Your image has been added to your profile.",
        });
      }

      await fetchProfileData();
      await updateCompleteness();
    } catch (error: unknown) {
      // Rollback: Delete uploaded file if database operation failed
      if (uploadedFilePath && profile?.user_id) {
        try {
          await supabase.storage
            .from('agent-images')
            .remove([uploadedFilePath]);
          console.log("Rolled back uploaded file due to database error");
        } catch (cleanupError) {
          console.error("Cleanup failed:", cleanupError);
        }
      }

      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save image",
        variant: "destructive",
      });
    }
  };

  const setAsPrimaryImage = async (imageId: string) => {
    if (!profile) return;

    try {
      await supabase
        .from("agent_media")
        .update({ is_primary: false })
        .eq("agent_id", profile.id);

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
        description: error instanceof Error ? error.message : "Failed to update primary image",
        variant: "destructive",
      });
    }
  };

  const deleteImage = async (imageId: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return;

    try {
      // Get image URL before deleting
      const imageToDelete = media.find(m => m.id === imageId);

      // Delete from database
      const { error } = await supabase
        .from("agent_media")
        .delete()
        .eq("id", imageId);

      if (error) throw error;

      // Clean up storage file if URL exists
      if (imageToDelete?.url && profile?.user_id) {
        try {
          // Extract path from public URL
          const urlParts = imageToDelete.url.split('/agent-images/');
          if (urlParts.length > 1) {
            const filePath = urlParts[1].split('?')[0]; // Remove query params

            await supabase.storage
              .from('agent-images')
              .remove([filePath]);
          }
        } catch (storageError) {
          console.warn("Storage cleanup warning:", storageError);
          // Don't fail the operation if storage cleanup fails
        }
      }

      toast({
        title: "Image deleted",
      });

      await fetchProfileData();
      await updateCompleteness();
    } catch (error: unknown) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete image",
        variant: "destructive",
      });
    }
  };

  const removeSpecialty = (index: number) => {
    setSpecialties(specialties.filter((_, i) => i !== index));
  };

  const addBioParagraph = () => {
    if (fullBio.length < 10) {
      setFullBio([...fullBio, ""]);
    } else {
      toast({
        title: "Maximum paragraphs reached",
        description: "You can have up to 10 bio paragraphs.",
        variant: "destructive",
      });
    }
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
                <Button asChild variant="outline">
                  <Link to={`/team/${profile.slug}`} target="_blank">
                    View Profile
                  </Link>
                </Button>
              )}
              <Button asChild variant="outline">
                <Link to="/portal">Back to Portal</Link>
              </Button>
            </div>
          </div>

          {/* Progress */}
          <div className="mt-6 max-w-md">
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

      {/* Content */}
      <section className="section-padding bg-background">
        <div className="container-custom">
          <Tabs defaultValue="basic" className="space-y-8">
            <TabsList className="bg-card border border-border">
              <TabsTrigger value="basic" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <User className="w-4 h-4 mr-2" />
                Basic Info
              </TabsTrigger>
              <TabsTrigger value="bio" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <FileText className="w-4 h-4 mr-2" />
                Bio
              </TabsTrigger>
              <TabsTrigger value="media" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <ImageIcon className="w-4 h-4 mr-2" />
                Media
              </TabsTrigger>
              <TabsTrigger value="contact" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Phone className="w-4 h-4 mr-2" />
                Contact
              </TabsTrigger>
            </TabsList>

            {/* Basic Info Tab */}
            <TabsContent value="basic">
              <div className="bg-card p-8 rounded-2xl border border-border max-w-2xl">
                <h2 className="font-heading text-xl font-semibold text-foreground mb-6">
                  Basic Information
                </h2>
                <div className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="mt-2"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="roleTitle">Role / Title</Label>
                    <Input
                      id="roleTitle"
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      placeholder="e.g. Creative Director"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label>Specialties</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {specialties.map((specialty, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-primary/10 text-primary text-sm rounded-full flex items-center gap-2"
                        >
                          {specialty}
                          <button
                            type="button"
                            onClick={() => removeSpecialty(index)}
                            className="hover:text-destructive"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      <Input
                        placeholder="Add specialty..."
                        className="w-40"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            const value = (e.target as HTMLInputElement).value.trim();
                            if (value && !specialties.includes(value)) {
                              setSpecialties([...specialties, value]);
                              (e.target as HTMLInputElement).value = "";
                            }
                          }
                        }}
                      />
                    </div>
                  </div>

                  <Button onClick={saveBasicInfo} disabled={saving} className="bg-primary">
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Bio Tab */}
            <TabsContent value="bio">
              <div className="bg-card p-8 rounded-2xl border border-border max-w-2xl">
                <h2 className="font-heading text-xl font-semibold text-foreground mb-6">
                  Biography
                </h2>
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="shortBio">Short Bio</Label>
                    <Textarea
                      id="shortBio"
                      value={shortBio}
                      onChange={(e) => setShortBio(e.target.value)}
                      placeholder="A brief introduction (1-2 sentences)"
                      className="mt-2"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>Full Bio (Paragraphs)</Label>
                    <div className="space-y-4 mt-2">
                      {fullBio.map((paragraph, index) => (
                        <div key={index} className="flex gap-2">
                          <Textarea
                            value={paragraph}
                            onChange={(e) => updateBioParagraph(index, e.target.value)}
                            placeholder={`Paragraph ${index + 1}`}
                            rows={4}
                            className="flex-1"
                          />
                          {fullBio.length > 1 && (
                            <Button
                              type="button"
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
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addBioParagraph}
                        className="w-full"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Paragraph
                      </Button>
                    </div>
                  </div>

                  <Button onClick={saveBio} disabled={saving} className="bg-primary">
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Media Tab */}
            <TabsContent value="media">
              <div className="bg-card p-8 rounded-2xl border border-border space-y-8">
                <div>
                  <h2 className="font-heading text-xl font-semibold text-foreground mb-2">
                    Profile Images
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Upload images for your agent profile. Each section uses a different aspect ratio for optimal display.
                  </p>
                </div>

                {/* Banner Image */}
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Hero Banner</h3>
                    <p className="text-xs text-muted-foreground">
                      Large background image for your profile page. Your name and role will be overlaid on this image.
                    </p>
                  </div>
                  {media.find(m => m.type === 'banner') && (
                    <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden border border-border mb-4">
                      <img
                        src={media.find(m => m.type === 'banner')?.url}
                        alt="Banner"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80 flex items-center justify-center">
                        <div className="text-center">
                          <p className="text-sm uppercase tracking-widest text-gray-300 mb-2">
                            {roleTitle || 'Your Role'}
                          </p>
                          <h1 className="text-4xl font-bold">
                            <span className="text-white">{firstName}</span>{' '}
                            <span className="text-[#4EC4BE]">{lastName}</span>
                          </h1>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="absolute top-2 right-2"
                        onClick={() => deleteImage(media.find(m => m.type === 'banner')!.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  <ImageUpload
                    userId={profile.user_id}
                    onUploadComplete={(url) => handleImageUpload(url, 'banner')}
                    defaultAspectRatio="16:9"
                  />
                </div>

                {/* Portrait Image */}
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Profile Portrait</h3>
                    <p className="text-xs text-muted-foreground">
                      Your main headshot used in the profile intro section.
                    </p>
                  </div>
                  {media.find(m => m.type === 'portrait') && (
                    <div className="relative w-64 aspect-[4/5] rounded-lg overflow-hidden border border-border mb-4">
                      <img
                        src={media.find(m => m.type === 'portrait')?.url}
                        alt="Portrait"
                        className="w-full h-full object-cover"
                      />
                      <Button
                        size="sm"
                        variant="destructive"
                        className="absolute top-2 right-2"
                        onClick={() => deleteImage(media.find(m => m.type === 'portrait')!.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  <ImageUpload
                    userId={profile.user_id}
                    onUploadComplete={(url) => handleImageUpload(url, 'portrait')}
                    defaultAspectRatio="4:5"
                  />
                </div>

                {/* Achievement Image */}
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Achievement Photo</h3>
                    <p className="text-xs text-muted-foreground">
                      Image for the achievements/bio section (optional).
                    </p>
                  </div>
                  {media.find(m => m.type === 'achievement') && (
                    <div className="relative w-64 aspect-[4/5] rounded-lg overflow-hidden border border-border mb-4">
                      <img
                        src={media.find(m => m.type === 'achievement')?.url}
                        alt="Achievement"
                        className="w-full h-full object-cover"
                      />
                      <Button
                        size="sm"
                        variant="destructive"
                        className="absolute top-2 right-2"
                        onClick={() => deleteImage(media.find(m => m.type === 'achievement')!.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  <ImageUpload
                    userId={profile.user_id}
                    onUploadComplete={(url) => handleImageUpload(url, 'achievement')}
                    defaultAspectRatio="4:5"
                  />
                </div>

                {/* Expertise Image */}
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Expertise Photo</h3>
                    <p className="text-xs text-muted-foreground">
                      Image for the "Where I Excel" section (optional).
                    </p>
                  </div>
                  {media.find(m => m.type === 'expertise') && (
                    <div className="relative w-64 aspect-[4/5] rounded-lg overflow-hidden border border-border mb-4">
                      <img
                        src={media.find(m => m.type === 'expertise')?.url}
                        alt="Expertise"
                        className="w-full h-full object-cover"
                      />
                      <Button
                        size="sm"
                        variant="destructive"
                        className="absolute top-2 right-2"
                        onClick={() => deleteImage(media.find(m => m.type === 'expertise')!.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  <ImageUpload
                    userId={profile.user_id}
                    onUploadComplete={(url) => handleImageUpload(url, 'expertise')}
                    defaultAspectRatio="4:5"
                  />
                </div>
              </div>
            </TabsContent>

            {/* Contact Tab */}
            <TabsContent value="contact">
              <div className="bg-card p-8 rounded-2xl border border-border max-w-2xl">
                <h2 className="font-heading text-xl font-semibold text-foreground mb-6">
                  Contact Information
                </h2>
                <div className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email (Public)</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="public@example.com"
                        className="mt-2"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourwebsite.com"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="contactEmail">Contact Form Destination</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="Where should form submissions go?"
                      className="mt-2"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      This email receives contact form submissions. Not shown publicly.
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="calendlyUrl">Calendly URL</Label>
                    <Input
                      id="calendlyUrl"
                      value={calendlyUrl}
                      onChange={(e) => setCalendlyUrl(e.target.value)}
                      placeholder="https://calendly.com/yourname"
                      className="mt-2"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="portfolioUrl">Portfolio URL</Label>
                      <Input
                        id="portfolioUrl"
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                        placeholder="https://portfolio.com"
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="portfolioLabel">Portfolio Link Label</Label>
                      <Input
                        id="portfolioLabel"
                        value={portfolioLabel}
                        onChange={(e) => setPortfolioLabel(e.target.value)}
                        placeholder="View Portfolio"
                        className="mt-2"
                      />
                    </div>
                  </div>

                  <Button onClick={saveContact} disabled={saving} className="bg-primary">
                    {saving ? "Saving..." : "Save Changes"}
                  </Button>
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
