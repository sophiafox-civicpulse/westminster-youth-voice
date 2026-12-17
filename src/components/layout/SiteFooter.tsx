import { Link, useLocation } from "@tanstack/react-router";
import { Instagram, Linkedin, Mail, Twitter, type LucideIcon } from "lucide-react";
import { buttons, footer, navigationLinks, nonAffiliation } from "@/content/shared";
import { hasValue, site, type SocialLinks } from "@/data/site";
import { ICON_STROKE } from "../icons";
import { NewsletterSignup } from "../NewsletterSignup";
import { PillLink } from "../Pill";

const socialIcons: Record<keyof SocialLinks, { icon: LucideIcon | null; name: string }> = {
  instagram: { icon: Instagram, name: "Instagram" },
  linkedin: { icon: Linkedin, name: "LinkedIn" },
  x: { icon: Twitter, name: "X" },
  tiktok: { icon: null, name: "TikTok" },
};

/** The foot of every page as stacked full-width colour bands. */
export function SiteFooter() {
  const socials = (Object.entries(site.socialLinks) as [keyof SocialLinks, string][]).filter(
    ([, url]) => hasValue(url),
  );
  // /partners already ends with its own "Work with us" block.
  const onPartners = useLocation({ select: (l) => l.pathname }) === "/partners";
  return (
    <footer>
      {/* Band 1: navy — get in touch, and the email-updates sign-up */}
      <div className="on-navy bg-navy text-paper">
        <div className="container-site grid gap-14 py-14 lg:grid-cols-12 lg:gap-8 lg:py-20">
          <div className="flex flex-col items-start gap-8 lg:col-span-5">
            <div>
              <h2 className="label text-paper">{footer.contactLabel}</h2>
              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                <Mail aria-hidden="true" size={56} strokeWidth={ICON_STROKE} className="shrink-0" />
                <a
                  href={`mailto:${site.contactEmail}`}
                  className="inline-flex min-h-11 items-center break-all text-xl text-paper underline decoration-1 underline-offset-4 hover:decoration-orange"
                >
                  {site.contactEmail}
                </a>
              </div>
            </div>
            <PillLink to="/contact" variant="inverse" arrow="right">
              {buttons.contactForm}
            </PillLink>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <NewsletterSignup />
          </div>
        </div>
      </div>

      {/* Band 2: orange — work with us */}
      {(!onPartners || socials.length > 0) && (
        <div className="on-orange bg-orange text-ink">
          <div className="container-site flex flex-col gap-6 py-14 md:flex-row md:items-center md:justify-between lg:py-20">
            {!onPartners && (
              <div className="max-w-[60ch]">
                <h2 className="display text-[2.5rem] text-ink md:text-[3rem]">
                  {footer.workWithUsLabel}
                </h2>
                <p className="mt-3 text-ink">{footer.workWithUsLine}</p>
              </div>
            )}
            <div className="flex flex-col items-start gap-6">
              {!onPartners && <PillLink to="/contact">{footer.workWithUsAction}</PillLink>}
              {socials.length > 0 && (
                <div>
                  <p className="label text-ink">{footer.followLabel}</p>
                  <ul className="mt-3 flex gap-2">
                    {socials.map(([key, url]) => {
                      const { icon: Icon, name } = socialIcons[key];
                      return (
                        <li key={key}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="label inline-flex min-h-11 min-w-11 items-center justify-center text-ink"
                          >
                            {Icon ? (
                              <Icon aria-hidden="true" size={32} strokeWidth={ICON_STROKE} />
                            ) : (
                              <span aria-hidden="true">{name}</span>
                            )}
                            <span className="sr-only">{name} (opens in a new tab)</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Band 3: paper — mark, links, independence statement */}
      <div className="bg-paper">
        <div className="container-site py-12 lg:py-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <Link to="/" className="inline-flex shrink-0 items-center gap-3 self-start">
              <img
                src="/brand/civic-pulse-logo.png"
                alt={`${site.shortName} home`}
                width={582}
                height={144}
                loading="lazy"
                className="h-12 w-auto"
              />
            </Link>
            <nav aria-label="Footer">
              <ul className="grid grid-cols-2 gap-x-8 sm:grid-cols-3 lg:flex lg:gap-x-6">
                {navigationLinks.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="label inline-flex min-h-11 items-center text-navy hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/privacy"
                    className="label inline-flex min-h-11 items-center text-navy hover:underline"
                  >
                    {footer.privacyLink}
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
          {/* Divider, statement and copyright run the full content width. */}
          <div className="mt-10 border-t border-navy pt-6">
            <p className="text-sm leading-relaxed text-ink">{nonAffiliation}</p>
            <p className="mt-4 text-sm text-ink tabular">
              © {new Date().getFullYear()} {site.siteName}. {footer.rights}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
