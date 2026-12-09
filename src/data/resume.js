// Content mirrors /public/resume.pdf. When the resume changes, update both.
// Used by the Resume and About pages and the Home page stats.

export const HEADLINE = "Aspiring Software Engineer · Full-Stack & Backend Development";

export const SUMMARY =
  "Third-year B.Tech student at NIT Hamirpur seeking a Software Engineering internship. " +
  "Builds and deploys full-stack and backend systems with TypeScript, Node.js, React and MongoDB, " +
  "focused on concurrency-safe data handling, secure REST APIs and automated testing. " +
  "Strong C++ and data structures & algorithms foundation (800+ problems solved).";

export const EDUCATION = [
  {
    title: "National Institute of Technology, Hamirpur",
    place: "Hamirpur, India",
    detail: "B.Tech in Electronics and Communication Engineering · CGPA: 7.34",
    when: "2024 – 2028 (Expected)",
  },
  {
    title: "S.G.R. Public School (CBSE)",
    place: "Sikar, Rajasthan",
    detail: "Class XII — 77.2% | Class X — 92.8%",
    when: "2021 – 2023",
  },
];

export const EXPERIENCE = [
  {
    title: "Zaalima Development Pvt. Ltd.",
    place: "Udaipur, Rajasthan",
    detail: "Web Development Intern · MERN Stack",
    when: "Mar 2026 – May 2026",
    points: [
      "Designed, built and tested Node.js REST endpoints with schema validation and centralized error middleware.",
      "Built 15+ reusable React components with Tailwind CSS, reducing render latency on user-facing views by 25%.",
      "Refactored client state into a centralized Redux Toolkit store, cutting redundant API calls by 30%.",
    ],
  },
];

export const RESUME_PROJECTS = [
  {
    title: "InterviewIQ – AI Mock Interview Platform",
    when: "2026",
    detail: "TypeScript, React.js, Node.js, Express.js, MongoDB, OpenAI API, Google Cloud Run, Playwright",
    live: "https://interview-iq-woad-eight.vercel.app",
    code: "https://github.com/AnkitBhukarr/interview-iq",
    points: [
      "Built an AI mock-interview platform with role-specific questions, follow-ups, rubric-based feedback and a 108-question practice mode.",
      "Designed a fault-tolerant answer pipeline with idempotent submissions, a MongoDB-backed retry worker and lease-token fencing.",
      "Built a coding lab that runs JS, TS, Python, Java, C++ and SQL solutions against hidden tests in a sandboxed runner.",
      "Wrote 25 API and 9 Playwright browser tests (retries, concurrency, auth, restart recovery) run in GitHub Actions CI.",
    ],
  },
  {
    title: "CampusCart – Multi-Shop Campus Marketplace",
    when: "2026",
    detail: "Node.js, Express.js, MongoDB, React.js, Google Cloud",
    code: "https://github.com/AnkitBhukarr/campuscart",
    points: [
      "Built and deployed a campus marketplace on Google Cloud with 4 role-based portals and API-enforced permissions.",
      "Engineered atomic stock reservations, idempotent checkout retries and crash recovery safe across multiple backend processes.",
      "Wrote integration and regression tests for permissions, order isolation, stock contention, duplicate checkout and rollback.",
      "Restricted signup to verified @nith.ac.in emails with 6-digit email OTPs; scripted idempotent imports of 166 menu items.",
    ],
  },
  {
    title: "CareerForge Pro – AI-Powered ATS Resume Platform",
    when: "2026",
    detail: "Node.js, Express.js, React.js, Redux Toolkit, MongoDB, Gemini API, Stripe, Puppeteer",
    live: "https://ats-proof-resume-generator.vercel.app",
    code: "https://github.com/AnkitBhukarr/ATS-Proof-Resume-Generator",
    points: [
      "Built AI-powered job-description analysis and ATS scoring with the Gemini API, with PDF resume export via Puppeteer.",
      "Integrated Stripe payments with webhook signature verification to reject forged or tampered payment events.",
    ],
  },
];

export const SKILLS = {
  Languages: ["C++", "Python", "TypeScript", "JavaScript", "C", "SQL"],
  "Backend & Databases": ["Node.js", "Express.js", "REST APIs", "MongoDB", "PostgreSQL (Supabase)", "JWT Authentication"],
  Frontend: ["React.js", "Next.js", "Redux Toolkit", "Tailwind CSS"],
  "Cloud & Tools": ["Git", "GitHub Actions", "Docker", "Google Cloud Run", "Vercel", "OpenAI & Gemini APIs"],
  "CS Fundamentals": ["Data Structures & Algorithms", "OOP", "Operating Systems", "DBMS", "Computer Networks", "Concurrency"],
  Testing: ["Integration & Regression Testing", "Playwright", "Debugging"],
};

export const ACHIEVEMENTS = [
  { label: "Problem Solving", text: "800+ DSA problems solved across LeetCode, GeeksforGeeks and Coding Ninjas." },
  {
    label: "Competitive Programming",
    text: "LeetCode contest rating 1524; solved 3/4 problems in Weekly Contest 525 (rank 4,500).",
  },
  {
    label: "Leadership",
    text: "Active Member, National Service Scheme (NSS), NIT Hamirpur (2025 – Present); building the unit's new ",
    link: { href: "https://nss-nith.vercel.app", label: "website" },
    after: " (Next.js, TypeScript).",
  },
];

// Headline numbers for the Home page, all taken from the resume above.
export const STATS = [
  { value: 800, suffix: "+", label: "DSA problems solved" },
  { value: 1524, label: "LeetCode contest rating" },
  { value: 3, label: "Full-stack products shipped" },
  { value: 34, label: "Automated tests on InterviewIQ" },
];
