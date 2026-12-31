"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase-browser";
import ReferralStatsPanel from "./referral-stats-panel";
import RecentActivity from "./recent-activity";
import PlatformBadge from "./platform-badge";
import { CATEGORY_LABELS } from "@/lib/categories";

function countLinks(links: any[]) {
  const counts = new Map<number, number>();
  links.forEach((l) => counts.set(l.platform_id, (counts.get(l.platform_id) ?? 0) + 1));
  return counts;
}

function groupByCategory(platforms: any[]) {
  const grouped = new Map<string, any[]>();
  platforms.forEach((p) => grouped.set(p.category, [...(grouped.get(p.category) ?? []), p]));
  return grouped;
}

export default function Dashboard({
  initialPlatforms,
  initialLinks,
}: {
  initialPlatforms: any[];
  initialLinks: any[];
}) {
  const supabase = createClient();
  const [grouped, setGrouped] = useState(() => groupByCategory(initialPlatforms));
  const [counts, setCounts] = useState(() => countLinks(initialLinks));

  useEffect(() => {
    (async () => {
      const { data: platforms } = await supabase.from("platforms").select("*").order("sort_order");
      const { data: links } = await supabase.from("referral_links").select("platform_id");

      if (platforms) setGrouped(groupByCategory(platforms));
      if (links) setCounts(countLinks(links));
    })();
  }, []);

  const allPlatforms = [...grouped.values()].flat();
  const trending = [...allPlatforms]
    .sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0))
    .slice(0, 6);

  return (
    <main className="dashboard">
      <div className="dashboard-col-left">
        <ReferralStatsPanel platforms={allPlatforms} counts={counts} />
      </div>

      <div className="dashboard-col-main">
        <h1 className="dashboard-title">Referral links and codes</h1>
        <p className="dashboard-intro">
          Community-shared referral links for crypto exchanges, shopping apps, web hosting and privacy
          tools. Pick a platform to copy a link or add your own.
        </p>
        <section>
          <h2>Trending</h2>
          <div className="trending-row">
            {trending.map((p) => {
              const count = counts.get(p.id) ?? 0;
              return (
                <Link key={p.id} href={`/platform/${p.id}`} className="trending-card">
                  <div className="trending-card-badge">
                    <PlatformBadge name={p.name} size={88} />
                  </div>
                  {p.value_per_referral > 0 && <span className="card-value-badge">${p.value_per_referral}</span>}
                  <div className="trending-card-overlay">
                    <span className="trending-card-count">{count}</span>
                    <h3>{p.name}</h3>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {[...grouped.entries()].map(([category, items]) => (
          <section key={category}>
            <h2>{CATEGORY_LABELS[category] ?? category}</h2>
            <div className="card-grid">
              {items.map((p) => {
                const count = counts.get(p.id) ?? 0;
                return (
                  <Link key={p.id} href={`/platform/${p.id}`} className="card">
                    <div className="card-header">
                      <PlatformBadge name={p.name} size={24} className="card-icon" />
                      {p.value_per_referral > 0 && <span className="card-value-inline">${p.value_per_referral}</span>}
                    </div>
                    <h3>{p.name}</h3>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="dashboard-col-right">
        <RecentActivity />
      </div>
    </main>
  );
}
