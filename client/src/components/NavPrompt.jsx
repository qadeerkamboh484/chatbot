import React, { useState, useRef, useEffect } from "react";
import { FiMoreVertical, FiEdit2, FiTrash2 } from "react-icons/fi";

const NavPrompt = ({ convo, active, onSelect, onRename, onDelete }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [renameText, setRenameText] = useState(convo.title || "New chat");
  const wrapperRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (
        menuOpen &&
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setRenaming(false);
        setRenameText(convo.title || "New chat");
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [menuOpen, convo.title]);

  const title = (convo.title && convo.title.trim()) || "Untitled chat";
  const menuId = `convo-menu-${convo.id}`;

  return (
    <div
      ref={wrapperRef}
      className={`navPrompt group relative flex items-center justify-between rounded-lg hover:rounded-lg transition duration-200 !py-[6px] ${
        active ? "bg-[#0000000a]" : ""
      }`}
    >
      <div className="min-w-0 flex-1">
        {renaming ? (
          <input
            className="w-full border border-gray-300 text-black !text-sm rounded px-2 py-2 bg-transparent focus:outline-none focus-visible:outline-none"
            value={renameText}
            onChange={(e) => setRenameText(e.target.value)}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                const newTitle = renameText.trim();
                onRename(newTitle || "Untitled chat");
                setRenaming(false);
                setMenuOpen(false);
              } else if (e.key === "Escape") {
                setRenameText(convo.title || "New chat");
                setRenaming(false);
                setMenuOpen(false);
              }
            }}
            onBlur={() => {
              const newTitle = renameText.trim();
              onRename(newTitle || "Untitled chat");
              setRenaming(false);
              setMenuOpen(false);
            }}
          />
        ) : (
          <button
            type="button"
            onClick={onSelect}
            className="block truncate text-left w-full cursor-pointer"
            title={title}
          >
            <p className="truncate cursor-pointer !text-black">{title}</p>
          </button>
        )}
      </div>

      {!renaming && (
        <button
          type="button"
          className="p-1 rounded opacity-0 group-hover:opacity-100 transition duration-200 focus:outline-none focus-visible:outline-none cursor-pointer"
          onClick={() => setMenuOpen((v) => !v)}
          title="Options"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-controls={menuId}
        >
          <FiMoreVertical className="h-4 w-4 !text-black" fill="#000" />
        </button>
      )}

      {menuOpen && !renaming && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-2 top-full mt-1 w-40 rounded-lg border border-gray-300 bg-white shadow-lg z-50"
        >
          <button
            className="w-full text-left text-black px-3 py-2 hover:bg-[#0000000a] flex items-center gap-2 cursor-pointer transition duration-200 focus:outline-none focus-visible:outline-none"
            type="button"
            onClick={() => {
              setRenaming(true);
              setMenuOpen(false);
              setRenameText(convo.title || "New chat");
            }}
            role="menuitem"
          >
            <FiEdit2 className="h-3 w-3" />
            <span className="text-xs">Rename</span>
          </button>
          <button
            className="w-full text-left text-black px-3 py-2 hover:bg-[#0000000a] flex items-center gap-2 cursor-pointer transition duration-200 focus:outline-none focus-visible:outline-none text-red-600"
            type="button"
            onClick={() => {
              onDelete();
              setMenuOpen(false);
            }}
            role="menuitem"
          >
            <FiTrash2 className="h-3 w-3" />
            <span className="text-xs">Delete</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default NavPrompt;
