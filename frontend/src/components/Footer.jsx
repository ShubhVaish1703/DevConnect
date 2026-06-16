import React from "react";

const Footer = () => {
  return (
    <footer className="footer footer-horizontal footer-center bg-slate-900 border-t border-slate-800 text-slate-300 p-8">
      <aside>
        <p>
          <span className="font-bold text-indigo-400">👨🏻‍💻 DevConnect</span> —
          Connect, Collaborate and Grow with Developers Worldwide.
        </p>

        <p className="text-sm text-slate-400">
          © {new Date().getFullYear()} DevConnect. All rights reserved.
        </p>
      </aside>
    </footer>
  );
};

export default Footer;
