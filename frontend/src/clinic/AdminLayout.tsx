import { useEffect, useRef, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Globe, LogOut, Menu, Stethoscope, X } from "lucide-react";
import DashBoardNavigation from "../components/doctor/DashBoardNavigation";
import { logout } from "../store/authSlice";
import { home } from "./access";
import "./admin.css";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const landing = home(sessionStorage.getItem("userType") || "");

  useEffect(() => {
    drawer.current?.close();
  }, [pathname]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) drawer.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div className="admin-layout">
      <header className="admin-header">
        <div className="admin-bar">
          <button
            className="admin-menu"
            aria-label="Open clinic menu"
            aria-haspopup="dialog"
            aria-controls="clinic-menu"
            onClick={() => drawer.current?.showModal()}
          >
            <Menu size={22} />
          </button>
          <Link className="admin-brand" to={landing}>
            <Stethoscope size={24} /> Clinic management
          </Link>
          <Link to="/" aria-label="View website" title="View website">
            <Globe size={18} />
            <span>Website</span>
          </Link>
          <button
            aria-label="Log out"
            title="Log out"
            onClick={() => {
              dispatch(logout());
              navigate("/login");
            }}
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </header>
      <dialog
        id="clinic-menu"
        ref={drawer}
        aria-label="Clinic menu"
        onClick={(event) => {
          if (
            event.target === event.currentTarget ||
            (event.target as Element).closest("a")
          )
            drawer.current?.close();
        }}
      >
        <div className="admin-drawer">
          <button
            aria-label="Close clinic menu"
            onClick={() => drawer.current?.close()}
          >
            <X size={20} />
          </button>
          <DashBoardNavigation />
        </div>
      </dialog>
      <div className="admin-grid">
        <aside className="clinic-sidebar">
          <DashBoardNavigation />
        </aside>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
