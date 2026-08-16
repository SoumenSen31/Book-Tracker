import React from "react";

const GlowOrbs = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
    <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[var(--gold)]/10 blur-3xl animate-float" />
    <div
      className="absolute top-1/3 -right-40 w-[28rem] h-[28rem] rounded-full bg-[var(--violet)]/10 blur-3xl animate-float"
      style={{ animationDelay: "2.5s" }}
    />
    <div
      className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full bg-[var(--gold)]/5 blur-3xl animate-float"
      style={{ animationDelay: "5s" }}
    />
  </div>
);

export default GlowOrbs;