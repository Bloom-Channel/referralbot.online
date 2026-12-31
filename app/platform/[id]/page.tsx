import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import PlatformView from "./platform-view";
import JsonLd from "@/components/json-ld";
import PlatformBadge from "@/components/platform-badge";
import { CATEGORY_LABELS } from "@/lib/categories";
import { createPublicClient } from "@/lib/supabase-public";

export const revalidate = 300;

const SITE_URL = "https://referralbot.online";

type Props = { params: Promise<{ id: string }> };

const getPlatform = cache(async (id: string) => {
  if (!/^\d{1,9}$/.test(id)) return null;
  const { data, error } = await createPublicClient()
    .from("platforms")
    .select("id, name, category, value_per_referral, signup_url, referral_info_url, description")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const platform = await getPlatform(id);
  if (!platform) return { title: "Page not found" };

  const title = `${platform.name} Referral Link & Code`;
  const description = `Copy a community-shared ${platform.name} referral link or code, or add your own. See how the ${platform.name} referral program pays out.`;
  const url = `/platform/${platform.id}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Referralbot.online",
      title,
      description,
      url,
      images: ["/opengraph-image"],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PlatformPage({ params }: Props) {
  const { id } = await params;
  const platform = await getPlatform(id);
  if (!platform) notFound();

  const supabase = createPublicClient();
  const [{ data: links }, { data: related }] = await Promise.all([
    supabase
      .from("referral_links")
      .select("id, link, code, user_id, updated_at, use_count, profiles(nickname, avatar_url)")
      .eq("platform_id", platform.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("platforms")
      .select("id, name")
      .eq("category", platform.category)
      .neq("id", platform.id)
      .order("sort_order")
      .limit(6),
  ]);

  const category = CATEGORY_LABELS[platform.category] ?? "Platforms";

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: platform.name, item: `${SITE_URL}/platform/${platform.id}` },
          ],
        }}
      />
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span>{category}</span>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{platform.name}</span>
      </nav>

      <PlatformView key={platform.id} platformId={platform.id} initialPlatform={platform} initialLinks={links ?? []} />

      {related && related.length > 0 && (
        <aside className="related-platforms">
          <h2>More in {category}</h2>
          <ul>
            {related.map((p) => (
              <li key={p.id}>
                <Link href={`/platform/${p.id}`}>
                  <PlatformBadge name={p.name} size={20} />
                  {p.name} referral link
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </>
  );
}
