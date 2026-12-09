import React, { useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { IntroContext } from "./components/intro";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Loader, { shouldShowIntro } from "./components/Loader";
import Cursor from "./components/Cursor";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import Gallery from "./pages/Gallery";
import Certificates from "./pages/Certificates";
import Blog from "./pages/Blog";
import Resume from "./pages/Resume";
import About from "./pages/About";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Skills from "./pages/Skills";

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />;
}

export default function App() {
  const location = useLocation();
  const [showIntro] = useState(shouldShowIntro);
  const [introDone, setIntroDone] = useState(!showIntro);

  return (
    <IntroContext.Provider value={introDone}>
      <div className="app">
        {showIntro && !introDone && <Loader onDone={() => setIntroDone(true)} />}
        <ScrollProgress />
        <Navbar />
        <main>
          <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
            <motion.div
              key={location.pathname}
              className="page"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: [0.2, 0.7, 0.1, 1] }}
            >
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/skills" element={<Skills />} />
                <Route path="/certificates" element={<Certificates />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/resume" element={<Resume />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer />
        <Cursor />
        <div className="grain" aria-hidden="true" />
      </div>
    </IntroContext.Provider>
  );
}
