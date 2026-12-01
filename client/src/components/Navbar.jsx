import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import logo from "../images/Logo.png";
import { clearAuthSession, getAuthToken, getStoredRole } from "../utils/auth";
import "./Navbar.css";

const ROLES = ["administrador", "alumno", "tutor_profesor", "tutor_empresa"];

const diarioMenu = (puedeRegistrar) => ({
  label: "Diario",
  children: [
    { label: "Consultar diario", to: "/diario" },
    ...(puedeRegistrar
      ? [{ label: "Registrar actividad", to: "/diario/registrar" }]
      : []),
  ],
});

const ROLE_MENU = {
  administrador: [
    { label: "Panel de administración", to: "/admin/dashboard" },
    { label: "Plan formativo", to: "/plan-formativo" },
    diarioMenu(false),
  ],
  alumno: [
    { label: "Mi panel", to: "/alumno/dashboard" },
    { label: "Plan formativo", to: "/plan-formativo" },
    diarioMenu(true),
  ],
  tutor_profesor: [
    { label: "Panel del profesor", to: "/profesor/dashboard" },
    { label: "Plan formativo", to: "/plan-formativo" },
    diarioMenu(false),
  ],
  tutor_empresa: [
    { label: "Panel de empresa", to: "/empresa/dashboard" },
    { label: "Plan formativo", to: "/plan-formativo" },
    diarioMenu(false),
  ],
};

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const token = getAuthToken();
  const role = getStoredRole();
  const isLoggedIn = Boolean(token && ROLES.includes(role));

  const publicItems = [
    { label: "Inicio", to: "/" },
    { label: "Normativa", to: "/normativa" },
  ];

  const menuItems = [
    ...publicItems,
    ...(isLoggedIn
      ? ROLE_MENU[role] || []
      : [{ label: "Iniciar sesión", to: "/login" }]),
  ];

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  function handleLogout() {
    clearAuthSession();
    setMobileOpen(false);
    navigate("/login", { replace: true });
  }

  function renderItems(items, mobile = false) {
    return items.map((item) => {
      if (item.children) {
        const childIsActive = item.children.some(
          (child) => location.pathname === child.to
        );

        return (
          <details
            key={item.label}
            className={`navbar-dropdown${childIsActive ? " is-active" : ""}`}
          >
            <summary>{item.label}</summary>
            <div className="navbar-dropdown-menu">
              {item.children.map((child) => (
                <NavLink
                  key={child.to}
                  to={child.to}
                  end
                  onClick={mobile ? () => setMobileOpen(false) : undefined}
                >
                  {child.label}
                </NavLink>
              ))}
            </div>
          </details>
        );
      }

      return (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          onClick={mobile ? () => setMobileOpen(false) : undefined}
          className={({ isActive }) => (isActive ? "is-active" : undefined)}
        >
          {item.label}
        </NavLink>
      );
    });
  }

  return (
    <>
      <nav className="navbar" aria-label="Navegación principal">
        <div className="navbar-container">
          <NavLink to="/" className="navbar-brand" aria-label="GesPrac, inicio">
            <img src={logo} alt="" className="navbar-logo" />
            <span className="navbar-title">Gestión de Prácticas</span>
          </NavLink>

          <div className="navbar-links">
            {renderItems(menuItems)}

            {isLoggedIn && (
              <button
                type="button"
                className="navbar-logout"
                onClick={handleLogout}
              >
                Cerrar sesión
              </button>
            )}
          </div>

          <button
            type="button"
            className="navbar-toggle"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen((current) => !current)}
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="mobile-menu" id="mobile-navigation">
          <div className="mobile-menu-header">
            <span>Navegación</span>
            <button
              type="button"
              aria-label="Cerrar menú"
              onClick={() => setMobileOpen(false)}
            >
              ✕
            </button>
          </div>

          <nav className="mobile-links" aria-label="Navegación móvil">
            {renderItems(menuItems, true)}

            {isLoggedIn && (
              <button
                type="button"
                className="mobile-logout"
                onClick={handleLogout}
              >
                Cerrar sesión
              </button>
            )}
          </nav>
        </div>
      )}
    </>
  );
};

export default Navbar;