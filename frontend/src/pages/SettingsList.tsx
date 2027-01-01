import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useResource } from "../clinic/hooks";
import { Loading } from "../clinic/components";
import SettingsForm from "./SettingsForm";
import SettingsHistory from "./SettingsHistory";

export default function SettingsList() {
  const { pathname } = useLocation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, reload } = useResource<import("./SettingsForm").Setting[]>(
    id ? "settings/allsettings" : "",
  );
  const back = () => navigate("/settings");
  if (id) {
    if (!data) return <Loading error={error} reload={reload} />;
    const setting = data.find((row) => String(row.setting_id) === id);
    if (!setting)
      return (
        <div className="admin-panel">
          Setting unavailable. <Link to="/settings">Back to settings</Link>
        </div>
      );
    return (
      <SettingsForm key={id} mode="edit" setting={setting} onBack={back} />
    );
  }
  if (pathname === "/settings/create")
    return <SettingsForm mode="create" onBack={back} />;
  return (
    <SettingsHistory
      onCreate={() => navigate("/settings/create")}
      onEdit={(row: { setting_id: number }) =>
        navigate("/settings/edit/" + row.setting_id)
      }
    />
  );
}
