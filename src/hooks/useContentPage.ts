import { useState, useEffect } from "react";
import { Json } from "@/integrations/supabase/types";

export interface ContentPage {
  slug: string;
  title: string;
  body_json: Json;
}

// Placeholder hook - content_pages table not yet created
export function useContentPage(slug: string) {
  const [content, setContent] = useState<ContentPage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Content pages table not yet created - return null content
    setContent(null);
    setLoading(false);
  }, [slug]);

  return { content, loading, error };
}
