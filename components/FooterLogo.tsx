"use client";

import AnimatedLogo from "./AnimatedLogo";
import Link from "next/link";

export default function FooterLogo() {
  return (
    <Link
      href="/"
      aria-label="Ir al inicio"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="inline-block hover:opacity-80 transition-opacity"
    >
      <AnimatedLogo width={136} height={159} className="h-[159px] w-auto" />
    </Link>
  );
}
