import type { Metadata } from "next";
import Dashboard from "@/components/dashboard";
import JsonLd from "@/components/json-ld";
import { createPublicClient } from "@/lib/supabase-public";

export const revalidate = 300;

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const supabase = createPublicClient();
  const [{ data: platforms }, { data: links }] = await Promise.all([
    supabase.from("platforms").select("*").order("sort_order"),
    supabase.from("referral_links").select("platform_id"),
  ]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: "Referralbot.online",
              url: "https://referralbot.online",
              sameAs: ["https://x.com/ReferralsWeb"],
            },
            { "@type": "WebSite", name: "Referralbot.online", url: "https://referralbot.online" },
          ],
        }}
      />
      <Dashboard initialPlatforms={platforms ?? []} initialLinks={links ?? []} />
    </>
  );
}
