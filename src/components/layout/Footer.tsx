"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import {
  trackExternalLinkClick,
  safeTrack,
} from "@/lib/analytics/google-analytics";
import {
  AniListBrand,
  DiscordBrand,
  ExternalLink,
  GithubBrand,
  Mail,
  Scale,
} from "@/lib/icons";
import { cn } from "@/lib/cn";

const MotionLink = motion.create(Link);

/**
 * Social link metadata for the footer icons.
 * @source
 */
const SOCIAL_LINKS = [
  {
    href: "https://anilist.co/user/Alpha49",
    icon: AniListBrand,
    name: "anilist",
    label: "AniList Profile",
    hoverColor:
      "hover:text-[var(--vermillion)] hover:border-[var(--vermillion)]/50",
    bgHover: "hover:bg-[var(--vermillion)]/10",
  },
  {
    href: "https://discordid.netlify.app/?id=251479989378220044",
    icon: DiscordBrand,
    name: "discord",
    label: "Discord",
    hoverColor:
      "hover:text-[var(--vermillion)] hover:border-[var(--vermillion)]/50",
    bgHover: "hover:bg-[var(--vermillion)]/10",
  },
  {
    href: "mailto:contact@alpha49.com",
    icon: Mail,
    name: "email",
    label: "Email",
    hoverColor:
      "hover:text-[var(--vermillion)] hover:border-[var(--vermillion)]/50",
    bgHover: "hover:bg-[var(--vermillion)]/10",
  },
  {
    href: "https://github.com/RLAlpha49",
    icon: GithubBrand,
    name: "github",
    label: "GitHub",
    hoverColor:
      "hover:text-[var(--vermillion)] hover:border-[var(--vermillion)]/50",
    bgHover: "hover:bg-[var(--vermillion)]/10",
  },
];

/**
 * Page footer with license info, navigation links, and social icons.
 * - Shows the current year and a link to the project license.
 * - Features modern card styling with glassmorphism effects.
 * - Renders social/contact icons and reports link clicks to analytics.
 * @returns A responsive footer element.
 * @source
 */
export default function Footer() {
  const reduceMotion = useReducedMotionPreference();

  return (
    <footer
      className={cn(
        "relative z-50 border-t backdrop-blur-xl",
        "border-[#191512]/25 bg-[#f3e9d5]/95 dark:border-[#ece1c9]/25 dark:bg-[#16120f]/95",
      )}
    >
      {/* Subtle gradient line at the top */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent to-transparent",
          "via-[#a33420]/50 dark:via-[#da6f57]/50",
        )}
      />

      <div className="container p-5">
        <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
          {/* Brand & Copyright */}
          <div className="flex flex-col items-center gap-4 md:items-start">
            {/* Copyright & License */}
            <div
              className={cn(
                "flex flex-wrap items-center justify-center gap-2 text-sm md:justify-start",
                "text-[#4d443a] dark:text-[#b6a88f]",
              )}
            >
              <span>&copy; {new Date().getFullYear()} RLAlpha49</span>
              <span className={cn("text-[#191512]/30 dark:text-[#ece1c9]/30")}>
                •
              </span>
              <Link
                href="https://github.com/RLAlpha49/Anicards/blob/main/LICENSE"
                className={cn(
                  "group inline-flex items-center gap-1.5 font-medium transition-colors",
                  "text-[#191512] hover:text-[#a33420] dark:text-[#ece1c9] dark:hover:text-[#da6f57]",
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Scale className="h-3.5 w-3.5" />
                MIT Licensed
                <ExternalLink className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
              </Link>
            </div>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map((link) => (
              <MotionLink
                key={link.name}
                href={link.href}
                target={link.name === "email" ? undefined : "_blank"}
                rel={link.name === "email" ? undefined : "noopener noreferrer"}
                whileHover={reduceMotion ? undefined : { scale: 1.05 }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className={cn(
                  "flex h-11 w-11 items-center justify-center border shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a33420]",
                  "rounded-none border-[#191512]/35 bg-transparent text-[#4d443a] hover:border-[#a33420] hover:bg-transparent hover:text-[#a33420] dark:border-[#ece1c9]/35 dark:text-[#b6a88f] dark:hover:border-[#da6f57] dark:hover:text-[#da6f57]",
                )}
                onClick={() =>
                  safeTrack(() => trackExternalLinkClick(link.name, "footer"))
                }
                aria-label={link.label}
              >
                <link.icon size={18} />
              </MotionLink>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
