import { Link } from "react-router-dom";

import useMobileNavbar from "./useMobileNavbar";

const MobileNavbarWithoutLogin = () => {
  const { showNav } = useMobileNavbar();

  return (
    <div
      className={`fixed left-0 top-0 z-50 flex h-16 w-full items-center gap-3 border-b border-slate-800 bg-slate-900 px-4 text-white transition-transform duration-300 md:hidden ${
        showNav ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <Link to="/" className="text-2xl font-bold flex items-center">
        <span className="text-indigo-500">👨🏻‍💻 Dev</span>
        <span className="text-white">Connect</span>
      </Link>
    </div>
  );
};

export default MobileNavbarWithoutLogin;
