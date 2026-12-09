// Projects shown on the Home page ("Selected work") and the Work page.
// `ss` (screenshot in /public), `live`, `code` and `year` are optional:
// a project without a screenshot gets a typographic cover, and missing
// links hide their button. `kind` drives the filter on the Work page.

export const PROJECTS = [
  {
    title: "InterviewIQ",
    tagline: "AI mock-interview platform",
    desc: "Role-specific questions, follow-ups and rubric-based feedback, a 108-question practice mode, and a coding lab that runs JS, TS, Python, Java, C++ and SQL solutions against hidden tests in a sandbox.",
    ss: "/projects/interviewiq.jpg",
    tech: ["TypeScript", "React", "Node.js", "Express", "MongoDB", "OpenAI API", "Cloud Run", "Playwright"],
    kind: ["Full-stack", "AI"],
    year: "2026",
    live: "https://interview-iq-woad-eight.vercel.app",
    code: "https://github.com/AnkitBhukarr/interview-iq",
    featured: true,
  },
  {
    title: "CampusCart",
    tagline: "Multi-shop campus marketplace",
    desc: "Four role-based portals, atomic stock reservations, idempotent checkout retries and crash recovery. Signup is limited to verified @nith.ac.in emails with OTP.",
    tech: ["React", "Node.js", "Express", "MongoDB", "Google Cloud"],
    kind: ["Full-stack"],
    year: "2026",
    code: "https://github.com/AnkitBhukarr/campuscart",
    featured: true,
  },
  {
    title: "CareerForge Pro",
    tagline: "AI-powered ATS resume platform",
    desc: "Job-description analysis and ATS scoring with the Gemini API, PDF export via Puppeteer, and Stripe payments with webhook signature verification.",
    ss: "/projects/careerforge.jpg",
    tech: ["React", "Redux Toolkit", "Node.js", "Express", "MongoDB", "Gemini API", "Stripe", "Puppeteer"],
    kind: ["Full-stack", "AI"],
    year: "2026",
    live: "https://ats-proof-resume-generator.vercel.app",
    code: "https://github.com/AnkitBhukarr/ATS-Proof-Resume-Generator",
    featured: true,
  },
  {
    title: "NSS NITH",
    tagline: "Website for the NSS unit, NIT Hamirpur",
    desc: "A website for the National Service Scheme at NIT Hamirpur with information about events, activities and volunteer opportunities.",
    ss: "/projects/nss-nith.jpg",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "Auth.js"],
    kind: ["Web"],
    year: "2025",
    live: "https://nss-nith.vercel.app",
    code: "https://github.com/AnkitBhukarr/NSS-NITH",
    featured: true,
  },
  {
    title: "E-Shop",
    tagline: "Full-stack e-commerce store",
    desc: "A full-stack e-commerce platform with user authentication, product management and payment integration.",
    tech: ["React", "Node.js", "MongoDB", "Stripe"],
    kind: ["Full-stack"],
    code: "https://github.com/AnkitBhukarr/E-Commerce-Store",
  },
  {
    title: "Wine Quality Predictor",
    tagline: "Machine-learning model",
    desc: "A machine-learning model that predicts wine quality from physicochemical properties.",
    tech: ["Python", "scikit-learn", "Pandas", "Matplotlib"],
    kind: ["AI"],
  },
  {
    title: "This Portfolio",
    tagline: "React, WebGL & Framer Motion",
    desc: "The site you are on: a point-cloud portrait hero in raw WebGL2, an editorial dark theme, and scroll-driven motion with Framer Motion.",
    ss: "/portfolio.jpg",
    tech: ["React", "Vite", "WebGL2", "Framer Motion"],
    kind: ["Web"],
    year: "2025",
    live: "https://ankitbhukar-portfolio.netlify.app",
    code: "https://github.com/AnkitBhukarr/Ankit_Portfolio",
  },
];

export const PROJECT_KINDS = ["All", "Full-stack", "AI", "Web"];
