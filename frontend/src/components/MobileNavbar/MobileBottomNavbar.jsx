import { NavLink } from "react-router-dom";
import { Home, Users, PlusSquare, Bell, MessageCircle } from "lucide-react";

const MobileBottomNavbar = ({ showNav }) => {
  const navItems = [
    { to: "/", label: "Home", icon: Home },
    { to: "/connections", label: "Connections", icon: Users },
    { to: "/post/create", label: "Post", icon: PlusSquare },
    { to: "/requests", label: "Requests", icon: Bell },
    { to: "/chats", label: "Chats", icon: MessageCircle },
  ];

  return (
    <div
      className={`fixed bottom-0 left-0 z-50 grid h-16 w-full grid-cols-5 border-t border-slate-800 bg-slate-900 text-white transition-transform duration-300 md:hidden ${
        showNav ? "translate-y-0" : "translate-y-full"
      }`}
    >
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-1 text-xs ${
              isActive ? "text-indigo-400" : "text-slate-400"
            }`
          }
        >
          <Icon size={20} />
          <span>{label}</span>
        </NavLink>
      ))}
    </div>
  );
};

export default MobileBottomNavbar;
