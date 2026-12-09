import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { Reveal } from "../components/Motion";

const POSTS = [
  {
    id: 1,
    title: "Why I Love Building AI Projects",
    text: "Working on AI-based systems like mammogram cancer detection has taught me how impactful technology can be when applied to healthcare. Combining deep learning with real-world problems is my favorite way to innovate.",
  },
  {
    id: 2,
    title: "My Thoughts on Design & Aesthetics",
    text: "I believe design should be a balance between functionality and emotion. Dark themes with minimalist layouts always inspire me to create something that feels personal and futuristic.",
  },
  {
    id: 3,
    title: "Balancing Tech and Creativity",
    text: "As someone who codes and dances, I’ve realized creativity isn’t limited to art — it also lives in algorithms. Each project is like choreography for the mind.",
  },
  {
    id: 4,
    title: "The Beauty of Simple Code",
    text: "Clean code isn’t just about fewer lines — it’s about clarity. Elegance in code feels like poetry to me — each function should have rhythm and purpose.",
  },
];

// Reactions are stored in this browser only (localStorage).
export default function Blog() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("ab_blog_votes") || "{}");
    const mine = JSON.parse(localStorage.getItem("ab_blog_voted") || "{}");
    setPosts(
      POSTS.map((p) => ({
        ...p,
        agree: saved[p.id]?.agree || 0,
        disagree: saved[p.id]?.disagree || 0,
        userVote: mine[p.id] || null,
      }))
    );
  }, []);

  function vote(id, type) {
    const mine = JSON.parse(localStorage.getItem("ab_blog_voted") || "{}");
    if (mine[id]) return;
    const next = posts.map((p) => (p.id === id ? { ...p, [type]: p[type] + 1, userVote: type } : p));
    setPosts(next);
    localStorage.setItem(
      "ab_blog_votes",
      JSON.stringify(Object.fromEntries(next.map((p) => [p.id, { agree: p.agree, disagree: p.disagree }])))
    );
    localStorage.setItem("ab_blog_voted", JSON.stringify({ ...mine, [id]: type }));
  }

  return (
    <>
      <PageHeader title="Blog" meta={`${POSTS.length} posts`} lead="Personal thoughts, experiences and reflections — feel free to react." />

      <section className="wrap page-body">
        <div className="posts">
          {posts.map((p, i) => (
            <Reveal as="article" key={p.id} className="post" delay={Math.min(i, 3) * 0.06}>
              <span className="mono muted post-num">{String(i + 1).padStart(2, "0")}</span>
              <div className="post-body">
                <h2 className="post-title serif">{p.title}</h2>
                <p className="post-text">{p.text}</p>
              </div>
              <div className="post-votes">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => vote(p.id, "agree")}
                  disabled={!!p.userVote}
                  className={`vote${p.userVote === "agree" ? " is-mine" : ""}`}
                  aria-label={`Agree (${p.agree})`}
                >
                  <ThumbsUp size={15} /> <span className="mono">{p.agree}</span>
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => vote(p.id, "disagree")}
                  disabled={!!p.userVote}
                  className={`vote${p.userVote === "disagree" ? " is-mine" : ""}`}
                  aria-label={`Disagree (${p.disagree})`}
                >
                  <ThumbsDown size={15} /> <span className="mono">{p.disagree}</span>
                </motion.button>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
