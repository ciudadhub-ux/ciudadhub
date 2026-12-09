"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";

export const CONTACT_EMAIL = "contacto@ciudadhub.info";

// Enlace de contacto. Además del href mailto, abre el correo desde JS al hacer
// clic: así funciona aunque un proxy (p. ej. la "ofuscación de email" de
// Cloudflare) reescriba el href en el HTML publicado.
export default function EmailLink({
  onClick,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <a
      {...props}
      href={`mailto:${CONTACT_EMAIL}`}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        e.preventDefault();
        window.location.href = `mailto:${CONTACT_EMAIL}`;
      }}
    />
  );
}
