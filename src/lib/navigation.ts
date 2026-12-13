import {
  Folder,
  Grid3X3,
  Home,
  Layers,
  Mail,
  Search,
  type HugeIcon,
} from "@/lib/icons";

/** A single entry in the site navigation. @source */
type NavItem = {
  title: string;
  href: string;
  icon: HugeIcon;
};

/**
 * The site's top-level destinations.
 *
 * Shared by the masthead navigation and the mobile menu so the two never drift.
 *
 * @source
 */
export const NAV_ITEMS: readonly NavItem[] = [
  {
    title: "Home",
    icon: Home,
    href: "/",
  },
  {
    title: "Generator",
    icon: Layers,
    href: "/generator",
  },
  {
    title: "Examples",
    icon: Grid3X3,
    href: "/examples",
  },
  {
    title: "Search",
    icon: Search,
    href: "/search",
  },
  {
    title: "Contact",
    icon: Mail,
    href: "/contact",
  },
  {
    title: "Projects",
    icon: Folder,
    href: "/projects",
  },
];
