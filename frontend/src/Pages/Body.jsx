import React from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const Body = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-white">
      <Navbar />

      <main className="pt-16 pb-8 md:pt-0 md:pb-0">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default Body;
