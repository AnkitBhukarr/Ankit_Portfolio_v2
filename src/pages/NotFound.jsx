import React from "react";
import { Link } from "react-router-dom";
import { RevealText } from "../components/Motion";

export default function NotFound() {
  return (
    <section className="wrap notfound">
      <p className="label">(404) — Not found</p>
      <RevealText as="h1" className="display notfound-title" text="Lost the thread." immediate />
      <p className="lead">The page you asked for doesn’t exist, or it moved.</p>
      <Link to="/" className="btn solid">Back home <span className="arrow">↗</span></Link>
    </section>
  );
}
