import { Link, useLocation } from "react-router-dom";
import { canVisit } from "../../clinic/access";
import {
  CalendarDays,
  Activity,
  Users,
  ClipboardList,
  Clock,
  Receipt,
  FlaskConical,
  Package,
  Wallet,
  ChartColumn,
  ShieldCheck,
  Settings,
  History,
  LayoutDashboard,
  Globe,
  type LucideIcon,
} from "lucide-react";

const groups: Record<string, [string, string, LucideIcon][]> = {
  Clinic: [
    ["Dashboard", "/admin-dashboard", LayoutDashboard],
    ["Appointments", "/appointments", CalendarDays],
    ["Queue", "/clinic/queue", Users],
    ["Patients", "/patients", ClipboardList],
    ["Follow-ups", "/clinic/follow-ups", Activity],
    ["Doctor hours", "/clinic/schedule", Clock],
  ],
  Services: [
    ["Prices & services", "/clinic/catalog", Receipt],
    ["Laboratory", "/clinic/lab", FlaskConical],
    ["Pharmacy stock", "/clinic/batches", Package],
  ],
  Finance: [
    ["Outstanding bills", "/clinic/dues", Receipt],
    ["Expenses", "/clinic/expenses", Wallet],
    ["Stats and reports", "/statsreports", ChartColumn],
  ],
  Administration: [
    ["Doctor directory", "/clinic/doctors", Users],
    ["Staff", "/clinic/staff", ShieldCheck],
    ["Clinic & reviews", "/clinic/management", Settings],
    ["Activity log", "/clinic/audit", History],
    ["Settings", "/settings", Settings],
    ["Account settings", "/admin-account-settings", Settings],
  ],
  Website: [
    ["Categories", "/category", Globe],
    ["Cities", "/cities", Globe],
    ["Team", "/admin-team", Globe],
    ["Testimonials", "/testimonials", Globe],
    ["FAQs", "/admin-faq", Globe],
    ["Blogs", "/blogs-editor", Globe],
    ["Contacts", "/contact-list", Globe],
    ["Complaints", "/admin-complaints", Globe],
  ],
};
export default function DashBoardNavigation() {
  const { pathname } = useLocation();
  const sections = Object.entries(groups)
    .map(([name, items]) => ({
      name,
      items: items.filter(([, path]) => canVisit(path)),
    }))
    .filter((g) => g.items.length);
  const current = pathname.startsWith("/admin-patient-details/")
    ? "/patients"
    : pathname.startsWith("/admin-appointment-detail/")
      ? "/appointments"
      : pathname.startsWith("/settings/")
        ? "/settings"
        : pathname;
  return (
    <nav aria-label="Clinic navigation">
      <div className="clinic-user">
        <span>{sessionStorage.getItem("userName")?.slice(0, 1)}</span>
        <div>
          {sessionStorage.getItem("userName")}
          <small>{sessionStorage.getItem("userType")}</small>
        </div>
      </div>
      {sections.map((g) => (
        <div key={g.name}>
          <h6>{g.name}</h6>
          {g.items.map(([label, path, Icon]) => (
            <Link
              key={path}
              aria-current={path === current ? "page" : undefined}
              to={path}
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
