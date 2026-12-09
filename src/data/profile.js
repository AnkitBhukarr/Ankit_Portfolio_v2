// Who I am, how to reach me, and the site's page list. Used across pages.

export const PROFILE = {
  name: "Ankit Bhukar",
  first: "Ankit",
  last: "Bhukar",
  role: "Full-stack & backend developer",
  study: "B.Tech ECE · NIT Hamirpur",
  email: "ankitbhukar815@gmail.com",
  phone: "+91 7378026296",
  home: "Sikar, Rajasthan",
  campus: { name: "NIT Hamirpur", coords: "31.71°N 76.53°E" },
  timeZone: "Asia/Kolkata",
};

export const SOCIALS = [
  { label: "GitHub", href: "https://github.com/AnkitBhukarr" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ankit-bhukar-4525ab324/" },
  { label: "LeetCode", href: "https://leetcode.com/u/ankitbhukar/" },
  { label: "Codeforces", href: "https://codeforces.com/profile/ankitbhukar1234" },
  { label: "GeeksforGeeks", href: "https://www.geeksforgeeks.org/profile/ankitbhukar" },
  { label: "Instagram", href: "https://www.instagram.com/ankitbhukar9772/" },
  { label: "WhatsApp", href: "https://wa.me/+917378026296" },
];

export const PAGES = [
  { label: "Home", to: "/" },
  { label: "Work", to: "/projects" },
  { label: "Skills", to: "/skills" },
  { label: "Resume", to: "/resume" },
  { label: "About", to: "/about" },
  { label: "Gallery", to: "/gallery" },
  { label: "Certificates", to: "/certificates" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

// Two-digit index for a page, e.g. "03" for Skills.
export function pageIndex(to) {
  const i = PAGES.findIndex((p) => p.to === to);
  return String(i + 1).padStart(2, "0");
}
