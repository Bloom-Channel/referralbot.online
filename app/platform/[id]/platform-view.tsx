"use client";

import { useCallback, useEffect, useState } from "react";
import PlatformClient from "./platform-client";
import { createClient } from "@/lib/supabase-browser";
import { getLocalUserId } from "@/lib/local-identity";

export default function PlatformView({
  platformId,
  initialPlatform,
  initialLinks,
}: {
  platformId: number;
  initialPlatform: any;
  initialLinks: any[];
}) {
  const supabase = createClient();

  const [platform, setPlatform] = useState<any>(initialPlatform);
  const [links, setLinks] = useState<any[]>(initialLinks);
  const [comments, setComments] = useState<any[]>([]);
  // Read after mount so the server and browser render the same first pass.
  const [userId, setUserId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const { data: platformData } = await supabase
      .from("platforms")
      .select("id, name, category, value_per_referral, signup_url, referral_info_url, description")
      .eq("id", platformId)
      .single();

    const { data: linksData } = await supabase
      .from("referral_links")
      .select("id, link, code, user_id, updated_at, use_count, profiles(nickname, avatar_url)")
      .eq("platform_id", platformId)
      .order("updated_at", { ascending: false });

    const linkIds = (linksData ?? []).map((l) => l.id);
    const { data: commentsData } = linkIds.length
      ? await supabase
          .from("comments")
          .select("id, body, created_at, user_id, referral_link_id, profiles(nickname)")
          .in("referral_link_id", linkIds)
      : { data: [] };

    setPlatform(platformData);
    setLinks(linksData ?? []);
    setComments(commentsData ?? []);
    setUserId(getLocalUserId());
  }, [platformId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const myLink = links.find((l) => l.user_id === userId) ?? null;

  return (
    <PlatformClient
      platform={platform}
      links={links}
      comments={comments}
      myLink={myLink}
      userId={userId}
      onDataChange={fetchData}
    />
  );
}
