import {isAxiosError} from "axios";
import Security from "../../clinic/Security";
import { useState } from "react";
import { Page } from "../../clinic/components";
import axiosInstance from "../../utils/axiosInstace";
import { toast } from "react-toastify";

const AdminAccountSettings = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const handlePasswordChange = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const userid = sessionStorage.getItem("userid");

    if (!userid) {
      toast.error("User Id not found");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const res = await axiosInstance.put(`users/changepassword`, {
        userid,
        current_password: oldPassword,
        newPassword,
      });

      if (res.status === 200) {
        sessionStorage.clear();
        window.location.assign("/login");

        // ✅ clear form after success
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (cause) {
 const err = isAxiosError(cause) ? cause : {message:"Request failed",response:undefined,name:"Error",code:undefined};
      toast.error(err.response?.data?.message || "Failed to change password");
    }
  };

  return (
    <Page title="Account settings">
      <Security />
<article>
        <h2>Change password</h2>
        <form onSubmit={handlePasswordChange} className="account-password">
          <label>
            Current password
            <input
              autoComplete="current-password"
              type={showPassword ? "text" : "password"}
              placeholder="Old Password"
              value={oldPassword}
              required
              onChange={(e) => setOldPassword(e.target.value)}
            />
          </label>
          <label>
            New password
            <input
              autoComplete="new-password"
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              value={newPassword}
              minLength={10}
              required
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </label>
          <label>
            Confirm new password
            <input
              autoComplete="new-password"
              type={showPassword ? "text" : "password"}
              placeholder="Confirm Password"
              value={confirmPassword}
              required
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </label>
          {confirmPassword && newPassword !== confirmPassword && (
            <span role="alert">Passwords do not match</span>
          )}
          <label className="show-password">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            Show passwords
          </label>
          <button type="submit">Save changes</button>
        </form>
      </article>
    </Page>
  );
};
export default AdminAccountSettings;
