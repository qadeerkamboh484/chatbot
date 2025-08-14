import React, { useEffect, useRef, useState } from "react";
import { RiLogoutCircleRLine } from "react-icons/ri";
import { FiUser, FiSettings } from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";

const initialsFromName = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("") || "U";

const NavUserMenu = ({ user, onLogout, onProfile, onSettings }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const name = user?.name || user?.email || "User";

  return (
    <div ref={ref} className="relative mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0000000a] text-black transition w-full text-left cursor-pointer"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {user?.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={name}
            className="h-6 w-6 rounded-full object-cover"
          />
        ) : (
          <span className="flex items-center justify-center">
            <FaUserCircle className="h-5 w-5" />
          </span>
        )}
        <span className="truncate text-sm">{name}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 bottom-full mb-2 w-52 rounded-lg border border-gray-300 bg-white shadow-lg z-50"
        >
          <button
            className="w-full text-gray-700 text-left px-3 py-2 hover:bg-[#0000000a] rounded-t-lg flex items-center gap-2 transition duration-400 cursor-pointer"
            type="button"
            onClick={() => {
              onProfile?.();
              setOpen(false);
            }}
            role="menuitem"
          >
            <FiUser className="h-4 w-4" />
            <span className="text-sm">Profile</span>
          </button>
          <button
            className="w-full text-gray-700 text-left px-3 py-2 hover:bg-[#0000000a] flex items-center gap-2 transition duration-400 cursor-pointer"
            type="button"
            onClick={() => {
              onSettings?.();
              setOpen(false);
            }}
            role="menuitem"
          >
            <FiSettings className="h-4 w-4" />
            <span className="text-sm">Settings</span>
          </button>
          <button
            className="w-full text-left px-3 py-2 hover:bg-red-100 flex items-center gap-2 text-red-600 rounded-b-lg transition duration-400 cursor-pointer"
            type="button"
            onClick={() => {
              onLogout?.();
              setOpen(false);
            }}
            role="menuitem"
          >
            <RiLogoutCircleRLine className="h-4 w-4" />
            <span className="text-sm">Log out</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default NavUserMenu;
