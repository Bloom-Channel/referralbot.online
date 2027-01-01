"use client";

import { useEffect, useRef } from "react";

// Adsterra ad units for referralbot.online (site ID 6333102).
const BANNER_DESKTOP = { key: "90b268966d5e12942292a3df7349f062", width: 728, height: 90 };
const BANNER_MOBILE = { key: "56444f664105f63bf27454aa45a93e98", width: 300, height: 250 };
const NATIVE_KEY = "1f8f8751917cabd8f2dda7fc7586f7ef";

function addScript(parent: HTMLElement, attrs: Record<string, string>, text?: string) {
  const s = document.createElement("script");
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
  if (text) s.text = text;
  parent.appendChild(s);
}

export default function AdSlot() {
  const bannerRef = useRef<HTMLDivElement>(null);
  const nativeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const banner = bannerRef.current;
    const native = nativeRef.current;
    if (!banner || !native || banner.childElementCount > 0) return;

    const unit = window.innerWidth >= 768 ? BANNER_DESKTOP : BANNER_MOBILE;
    banner.style.minHeight = `${unit.height}px`;
    addScript(
      banner,
      {},
      `atOptions = {'key':'${unit.key}','format':'iframe','height':${unit.height},'width':${unit.width},'params':{}};`
    );
    addScript(banner, { "data-cfasync": "false", src: `https://bauval.org/22/${unit.key}` });

    addScript(native, {
      async: "true",
      "data-cfasync": "false",
      src: `https://bauval.org/21/${NATIVE_KEY}`,
    });
    const box = document.createElement("div");
    box.id = `container-${NATIVE_KEY}`;
    native.appendChild(box);
  }, []);

  return (
    <section className="ad-slot" aria-label="Advertisement" style={{ maxWidth: 1000, margin: "32px auto", padding: "0 16px", textAlign: "center" }}>
      <p style={{ fontSize: 11, letterSpacing: ".08em", textTransform: "uppercase", opacity: 0.55, margin: "0 0 8px" }}>
        Advertisement
      </p>
      <div ref={bannerRef} style={{ display: "flex", justifyContent: "center", overflow: "hidden" }} />
      <div ref={nativeRef} style={{ marginTop: 16 }} />
    </section>
  );
}
