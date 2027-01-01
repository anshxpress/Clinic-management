const paths: Record<string, string[]> = {
  doctor: [
    "/appointments",
    "/patients",
    "/clinic/queue",
    "/clinic/lab",
    "/clinic/follow-ups",
    "/clinic/schedule",
    "/admin-patient-details",
    "/admin-appointment-detail",
  ],
  reception: [
    "/appointments",
    "/patients",
    "/clinic/queue",
    "/clinic/follow-ups",
    "/clinic/schedule",
    "/clinic/dues",
    "/admin-patient-details",
    "/admin-appointment-detail",
  ],
  accounts: [
    "/clinic/dues",
    "/appointments",
    "/statsreports",
    "/clinic/expenses",
    "/admin-appointment-detail",
  ],
  lab: ["/clinic/lab"],
  pharmacy: ["/clinic/batches"],
};
export const canVisit = (
  path: string,
  role = sessionStorage.getItem("userType") || "",
) =>
  role === "admin" ||
  Boolean(
    paths[role] &&
      (path === "/admin-account-settings" ||
        paths[role].some((p) => path === p || path.startsWith(p + "/"))),
  );
export const home = (role: string) => paths[role]?.[0] || "/admin-dashboard";
