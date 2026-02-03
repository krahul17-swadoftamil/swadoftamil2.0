import { useState } from "react";
import { NavLink } from "react-router-dom";
import { createPortal } from "react-dom";

/* ======================================================
   UserContextMenu — User profile dropdown menu
   Single responsibility: Display user actions and profile options
====================================================== */

export default function UserContextMenu({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    onLogout();
    setIsOpen(false);
  };

  const handleItemClick = () => {
    setIsOpen(false);
  };

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="h-10 w-10 rounded-full bg-surface flex items-center justify-center hover:bg-surface/80 transition-colors"
        >
          👤
        </button>
      </div>

      {isOpen && createPortal(
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-[9998]"
            onClick={() => setIsOpen(false)}
          />

          {/* Dropdown */}
          <div className="fixed top-16 right-8 w-56 bg-app border border-subtle rounded-lg shadow-lg py-2 z-[9999]">
            {/* Menu Items */}
            <NavLink
              to="/orders"
              className="block px-4 py-2 text-sm hover:bg-surface transition-colors"
              onClick={handleItemClick}
            >
              📦 My Orders
            </NavLink>

            <NavLink
              to="/profile"
              className="block px-4 py-2 text-sm hover:bg-surface transition-colors"
              onClick={handleItemClick}
            >
              👤 Profile
            </NavLink>

            <NavLink
              to="/contact"
              className="block px-4 py-2 text-sm hover:bg-surface transition-colors"
              onClick={handleItemClick}
            >
              📞 Contact Us
            </NavLink>

            {/* Logout */}
            <div className="border-t border-subtle mt-2 pt-2">
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-sm hover:bg-red-500 hover:text-white transition-colors text-red-500"
              >
                🚪 Logout
              </button>
            </div>
          </div>
        </>,
        document.body
      )}
    </>
  );
}