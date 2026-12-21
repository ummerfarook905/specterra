
import { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Menu, X, ArrowRight, Phone } from "lucide-react";

import logoIcon from "../assets/logo.png";
import logoName from "../assets/name.png";

const phoneNumbers = [
  { label: "+91 9188330335", tel: "+919188330335" },
  { label: "+91 8075364268", tel: "+918075364268" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const location = useLocation();
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => window.removeEventListener("scroll", handleScroll);
  }, [location.pathname]);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: "About Us", path: "/about" },
    { name: "Contact Us", path: "/contact" },
  ];

  const handleNavClick = (path) => {
  setIsOpen(false);

  if (path === "/" && isHomePage) {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }
};


  return (
    <nav
      className={`sticky top-0 z-50 w-full px-3 sm:px-5 pt-2 md:pt-3 ${
        isHomePage ? "-mb-[65px] md:-mb-[76px]" : ""
      }`}
    >
      <div className="max-w-[1320px] mx-auto">

        {/* MAIN GLASS NAVBAR */}
        <div
          className={`relative flex items-center justify-between
            min-h-[55px] md:min-h-[64px]
            px-3 sm:px-5 md:px-6
            rounded-full
            border border-[#9dfb58]/45
            shadow-[0_5px_25px_rgba(0,0,0,0.22),inset_0_1px_8px_rgba(255,255,255,0.12)]
            backdrop-blur-xl
            transition-all duration-500
            ${isScrolled ? "bg-[#092b26]/85" : "bg-[#092b26]/80"}`}
         >

          {/* SUBTLE TOP GLOW */}
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#c2ff91]/80 to-transparent pointer-events-none" />

          {/* LEFT - SPECTERRA LOGO */}
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 backdrop-blur-md">
            <img
              src={logoIcon}
              alt="Specterra logo"
              className="h-8 w-8 object-contain]"
            />

            <img
              src={logoName}
              alt="SPECTERRA"
              className="h-7 w-auto object-contain ]"
            />
          </div>

          {/* CENTER - DESKTOP NAVIGATION */}
          <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-6 lg:gap-9">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === "/"}
                onClick={() => handleNavClick(link.path)}
                className={({ isActive }) =>
                  `relative py-2 text-[12px] lg:text-[15px] font-semibold
                  transition-colors duration-300
                  ${
                    isActive
                      ? "text-[#b4ff35]"
                      : "text-white/80 hover:text-white"
                  }
                  after:absolute after:left-0 after:bottom-0
                  after:h-[2px] after:w-full
                  after:rounded-full after:bg-[#a8f52e]
                  after:transition-transform after:duration-300
                  ${
                    isActive
                      ? "after:scale-x-100"
                      : "after:scale-x-0 hover:after:scale-x-100"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          {/* RIGHT - PHONE NUMBERS */}
          <div className="hidden lg:flex flex-col ml-auto mr-3 xl:mr-5 shrink-0">
            {phoneNumbers.map((phone) => (
              <a
                key={phone.tel}
                href={`tel:${phone.tel}`}
                className="flex items-center gap-1.5 whitespace-nowrap text-[12px] xl:text-[13px] leading-5 font-semibold text-white/90 hover:text-[#b4ff35] transition-colors duration-300"
              >
                <Phone size={12} className="hidden xl:block text-[#a8f52e]" />
                {phone.label}
              </a>
            ))}
          </div>

          {/* RIGHT - GET STARTED */}
          <Link
            to="/contact"
            className="
              hidden md:inline-flex items-center justify-center gap-3
              bg-white text-[#073b27]
              text-[12px] lg:text-[15px] font-bold
              px-4 lg:px-5 py-2.5
              rounded-full
              border border-[#b8f77b]
              shadow-[0_0_12px_rgba(168,245,46,0.15)]
              hover:bg-[#b6fa57]
              hover:shadow-[0_0_20px_rgba(168,245,46,0.3)]
              transition-all duration-300
              shrink-0
            "
          >
            Get Started
            <ArrowRight size={16} />
          </Link>

          {/* MOBILE MENU TOGGLE */}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="
              md:hidden flex items-center justify-center
              w-9 h-9 rounded-full
              text-white hover:bg-white/10
              transition-colors cursor-pointer
            "
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>

        {/* MOBILE MENU */}
        {isOpen && (
          <>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[40] bg-black/35 md:hidden"
            />

            <div
              className="
                absolute z-[55]
                top-full left-3 right-3 mt-2
                md:hidden
                rounded-[20px]
                border border-[#9dfb58]/30
               bg-white/10 backdrop-blur-2xl
                backdrop-blur-2xl
                shadow-[0_15px_40px_rgba(0,0,0,0.3)]
                p-3
                max-h-[calc(100dvh-100px)]
                overflow-y-auto
              "
            >
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.name}
                    to={link.path}
                    end={link.path === "/"}
                    onClick={() => handleNavClick(link.path)}
                    className={({ isActive }) =>
                      `
                        px-4 py-3 rounded-xl
                        text-sm font-semibold
                        transition-colors duration-200
                        ${
                          isActive
                            ? "text-[#b4ff35] bg-white/10"
                            : "text-white/80 hover:text-white hover:bg-white/5"
                        }
                      `
                    }
                  >
                    {link.name}
                  </NavLink>
                ))}
              </div>

              <div className="border-t border-white/10 my-3" />

              <div className="flex flex-col gap-1 mb-3">
                {phoneNumbers.map((phone) => (
                  <a
                    key={phone.tel}
                    href={`tel:${phone.tel}`}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white/80 hover:text-white hover:bg-white/5 transition-colors duration-200"
                  >
                    <Phone size={16} className="text-[#a8f52e]" />
                    {phone.label}
                  </a>
                ))}
              </div>

              <Link
                to="/contact"
                onClick={() => setIsOpen(false)}
                className="
                  flex items-center justify-center gap-2
                  w-full py-3
                  rounded-full
                  bg-white text-[#073b27]
                  text-sm font-bold
                  hover:bg-[#b6fa57]
                  transition-colors duration-300
                "
              >
                Get Started
                <ArrowRight size={16} />
              </Link>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
