"use client";

import { useEffect, useId, useState } from "react";

function AuditraxWordmark({ filled = false, className = "" }) {
  const orbitPathId = useId();

  const wordFill = filled ? "currentColor" : "none";
  const wordStroke = "currentColor";
  const wordStrokeWidth = filled ? 0 : 1.85;
  const orbitFill = filled ? "currentColor" : "none";
  const orbitStrokeWidth = filled ? 0 : 1.3;

  return (
    <svg
      viewBox="0 0 1120 250"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <path
          id={orbitPathId}
          d="M 968 126 m -78 0 a 78 78 0 1 1 156 0 a 78 78 0 1 1 -156 0"
        />
      </defs>

      <text
        x="8"
        y="182"
        fill={wordFill}
        stroke={wordStroke}
        strokeWidth={wordStrokeWidth}
        fontSize="176"
        fontWeight="700"
        letterSpacing="-3"
        style={{ fontFamily: "Inter, SF Pro Display, Manrope, Segoe UI, sans-serif" }}
      >
        Auditrax
      </text>

      <text
        fill={orbitFill}
        stroke={wordStroke}
        strokeWidth={orbitStrokeWidth}
        fontSize="51"
        fontWeight="500"
        letterSpacing="0.15"
        style={{ fontFamily: "Inter, SF Pro Display, Manrope, Segoe UI, sans-serif" }}
      >
        <textPath href={`#${orbitPathId}`} startOffset="10%">
          compliance Audit
        </textPath>
      </text>
    </svg>
  );
}

export function StartupLoader() {
  const [isVisible, setIsVisible] = useState(true);
  const [useFallbackLogo, setUseFallbackLogo] = useState(false);

  function announceStartupComplete() {
    if (typeof window === "undefined") return;
    window.__auditraxStartupComplete = true;
    window.dispatchEvent(new Event("auditrax:startup-complete"));
  }

  function handleLogoAssetMissing() {
    setUseFallbackLogo(true);
  }

  function renderLogoLayer({ filled, className }) {
    if (useFallbackLogo) {
      return (
        <AuditraxWordmark
          filled={filled}
          className={`${className} ${filled ? "startup-logo--filled-svg" : "startup-logo--outline-svg"}`}
        />
      );
    }

    return (
      <img
        src="/auditrax-logo.png"
        alt=""
        className={`${className} ${filled ? "startup-logo--filled-image" : "startup-logo--outline-image"}`}
        onError={handleLogoAssetMissing}
        draggable="false"
      />
    );
  }

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeoutDuration = prefersReducedMotion ? 450 : 2300;

    const timeoutId = window.setTimeout(() => {
      announceStartupComplete();
      setIsVisible(false);
    }, timeoutDuration);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="startup-loading-screen" role="status" aria-live="polite" aria-label="Loading your workspace">
      <div className="startup-loading-screen__inner">
        <div className="startup-logo-shell" aria-hidden="true">
          <div className="startup-logo-glow" />
          {renderLogoLayer({ filled: false, className: "startup-logo startup-logo--outline" })}
          <div className="startup-logo-fill-wrapper">
            {renderLogoLayer({ filled: true, className: "startup-logo startup-logo--filled" })}
          </div>
        </div>
        <p className="startup-loading-label">Loading your workspace...</p>
      </div>
    </div>
  );
}
