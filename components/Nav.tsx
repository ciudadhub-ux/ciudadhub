"use client";

import { useState } from "react";
import Link from "next/link";
import AnimatedLogo from "./AnimatedLogo";
import { XLogo, InstagramLogo, FacebookLogo, List, X, Envelope, SpotifyLogo, ApplePodcastsLogo } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";

// Poner en true para volver a mostrar "Blog" en el menú (la página /blog sigue publicada)
const SHOW_BLOG_LINK = false;

const NAV_LINKS = [
  { href: "/#episodios",          label: "Episodios",  desktopOnly: false },
  { href: "/invitados",           label: "Invitados",  desktopOnly: false },
  { href: "/invitados#ciudades",  label: "Ciudades",   desktopOnly: true  },
  { href: "/preguntas",           label: "Preguntas",  desktopOnly: false },
  { href: "/blog",                label: "Blog",       desktopOnly: false },
  { href: "/#equipo",             label: "Equipo",     desktopOnly: false },
].filter((l) => SHOW_BLOG_LINK || l.href !== "/blog");

const SOCIAL = [
  { href: "https://www.twitter.com/ciudadhub",   Icon: XLogo,         label: "Twitter"   },
  { href: "https://www.instagram.com/ciudadhub", Icon: InstagramLogo, label: "Instagram" },
  { href: "https://www.facebook.com/ciudadhub",  Icon: FacebookLogo,  label: "Facebook"  },
];

const PODCAST = [
  { href: "https://podcasts.apple.com/us/podcast/ciudadhubs-tracks/id1093603743", Icon: ApplePodcastsLogo, label: "Apple Podcasts" },
  { href: "https://open.spotify.com/show/3C1ry4r1XvOr1YSsWGvtMT",                 Icon: SpotifyLogo,       label: "Spotify"        },
];

export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur-md shadow-[0_1px_0_rgba(63,63,70,0.3),0_6px_24px_-4px_rgba(0,0,0,0.6)]">

      {/* Main bar */}
      <div className="relative max-w-7xl mx-auto pl-4 md:pl-8 pr-4 md:pr-6 h-[98px] md:h-48 flex items-stretch">

        {/* Logo */}
        <Link
          href="/"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center pr-4 md:pr-8 shrink-0"
        >
          <AnimatedLogo
            width={138}
            height={155}
            className="h-[75px] md:h-[155px] w-auto"
            priority
          />
        </Link>

        {/* Tagline centered — mobile only */}
        <p className="md:hidden absolute inset-x-0 top-1/2 -translate-y-1/2 text-center italic font-light text-zinc-400 text-[13px] tracking-wide pointer-events-none">
          El Podcast de las Ciudades
        </p>

        {/* Center: tagline + links — desktop only */}
        <div className="flex-1 hidden md:flex flex-col items-center justify-center gap-3">
          <p
            className="italic font-light text-zinc-300 tracking-wide text-center"
            style={{ fontSize: "clamp(1.1rem, 2vw, 1.6rem)" }}
          >
            El Podcast de las Ciudades
          </p>
          <div className="flex items-center">
            {NAV_LINKS.map(({ href, label }, i) => {
              // Links con ancla usan <a> nativo: Link de Next no scrollea
              // cuando el hash apunta a la página actual
              const LinkTag = href.includes("#") ? "a" : Link;
              return (
                <div key={label} className="flex items-center">
                  {i > 0 && <span className="w-px h-3.5 bg-orange-500/60 mx-1" />}
                  <LinkTag
                    href={href}
                    className="px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-zinc-400 hover:text-orange-400 transition-colors"
                  >
                    {label}
                  </LinkTag>
                </div>
              );
            })}
          </div>
        </div>

        {/* Social + mail — desktop only */}
        <div className="hidden md:flex flex-col justify-center items-end gap-3 pl-6 shrink-0">
          <div className="flex items-center gap-4">
            {SOCIAL.map(({ href, Icon, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="text-zinc-500 hover:text-orange-400 transition-colors"
              >
                <Icon size={26} weight="fill" />
              </a>
            ))}
            <a
              href="mailto:contacto@ciudadhub.info"
              aria-label="Email: contacto@ciudadhub.info"
              title="contacto@ciudadhub.info"
              className="text-zinc-500 hover:text-orange-400 transition-colors"
            >
              <Envelope size={26} weight="fill" />
            </a>
          </div>
          <div className="flex items-center gap-4">
            {PODCAST.map(({ href, Icon, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Escuchar en ${label}`}
                className="text-zinc-500 hover:text-orange-400 transition-colors"
              >
                <Icon size={26} weight="fill" />
              </a>
            ))}
          </div>
        </div>

        {/* Hamburger — mobile only */}
        <div className="flex md:hidden flex-1 items-center justify-end">
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            className="p-2 text-zinc-400 hover:text-orange-400 transition-colors"
          >
            {open ? <X size={24} weight="bold" /> : <List size={24} weight="bold" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="md:hidden overflow-hidden border-t border-zinc-800 bg-zinc-950/98 backdrop-blur-md"
          >
            <div className="px-6 py-2 flex flex-col">
              {NAV_LINKS.filter((l) => !l.desktopOnly).map(({ href, label }) => {
                const LinkTag = href.includes("#") ? "a" : Link;
                return (
                  <LinkTag
                    key={label}
                    href={href}
                    onClick={() => setOpen(false)}
                    className="py-3.5 text-sm font-semibold uppercase tracking-widest text-zinc-400 hover:text-orange-400 transition-colors border-b border-zinc-800/60 last:border-0"
                  >
                    {label}
                  </LinkTag>
                );
              })}
              <div className="flex items-center gap-5 py-4">
                {SOCIAL.map(({ href, Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="text-zinc-500 hover:text-orange-400 transition-colors"
                  >
                    <Icon size={22} weight="fill" />
                  </a>
                ))}
                <a
                  href="mailto:contacto@ciudadhub.info"
                  aria-label="Email: contacto@ciudadhub.info"
                  title="contacto@ciudadhub.info"
                  className="text-zinc-500 hover:text-orange-400 transition-colors"
                >
                  <Envelope size={22} weight="fill" />
                </a>
              </div>
              <div className="flex items-center gap-5 pb-4">
                {PODCAST.map(({ href, Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Escuchar en ${label}`}
                    className="text-zinc-500 hover:text-orange-400 transition-colors"
                  >
                    <Icon size={22} weight="fill" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
