import {isAxiosError} from "axios";
import { home } from "../../clinic/access";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosInstance from "../../utils//axiosInstace";
import { type AppDispatch } from "../../store/store";
import { useDispatch } from "react-redux";
import footer_logo from "../../assets/images/0logo.png";
import Breadcrumb from "../../components/Breadcrumb";
import { login } from "../../store/authSlice";
const Login: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
 const [challenge, setChallenge] = useState(false);
 const [emailReset, setEmailReset] = useState(false);
  useEffect(() => {
    axiosInstance
      .get("/users/login-options")
      .then(({ data }) => setEmailReset(data.emailReset === true))
      .catch(() => setEmailReset(false));
  }, []);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const response = await axiosInstance.post(`/users/login`, {
        usernameOrEmail,
        password, otp,
      });

      sessionStorage.setItem("userName", response.data.name);

      // Token Storage
      sessionStorage.setItem("token", response.data.token);

      sessionStorage.setItem("userType", response.data.userType);
      sessionStorage.setItem("userid", response.data.userId);

      dispatch(
        login({
          token: response.data.token,
          user: {
            userId: response.data.userId,
            userType: response.data.userType,
          },
        }),
      );

      navigate(home(response.data.userType));
    } catch (cause) {
 const err = isAxiosError(cause) ? cause : {message:"Request failed",response:undefined,name:"Error",code:undefined};
      if(err.response?.data?.otpRequired) setChallenge(true);
      setError(err.response?.data?.message || "Login failed");
    }
  };
  return (
    <>
      <Breadcrumb
        title="Login"
        items={[{ label: "Home", link: "/" }, { label: "Login" }]}
      />

      <section className="sign_up pt_100 xs_pt_70 pb_100 xs_pb_70">
        <div className="container">
          <div className="row justify-content-center">
            <div
              className="col-xl-5 col-lg-6 col-md-9 wow fadeInUp"
              data-wow-duration="1s"
              style={{ animationDuration: "1s", animationName: "fadeInUp" }}
            >
              <form onSubmit={handleLogin}>
                <div className="sign_up_form text-center">
                  <Link to="/" className="sign_up_logo d-block mb-4">
                    <img
                      src={footer_logo}
                      alt="logo"
                      className="img-fluid w-100"
                      style={{ maxWidth: "180px" }}
                    />
                  </Link>

                  {/* Username / Email */}
                  <div className="mb-3 position-relative">
                    <input
                      type="text"
                      placeholder="Enter email or username"
                      autoComplete="username"
                      className="form-control"
                      value={usernameOrEmail}
                      onChange={(e) => setUsernameOrEmail(e.target.value)}
                      required
                    />
                  </div>

                  {/* Password */}
                  <div className="mb-3 position-relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      autoComplete="current-password"
                      className="form-control"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="password-toggle-btn border-0 bg-transparent position-absolute top-50 end-0 translate-middle-y me-3 text-muted"
                    >
                      <i
                        className={`far ${
                          showPassword ? "fa-eye-slash" : "fa-eye"
                        }`}
                      ></i>
                    </button>
                  </div>

                  {challenge && <label>Authenticator code<input className="form-control mb-3" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" value={otp} onChange={e=>setOtp(e.target.value)} /></label>}
{emailReset && (
                    <Link
                      to="/forgot-password"
                      className="d-block mb-3 text-decoration-none"
                    >
                      Forgot password?
                    </Link>
                  )}
                  {error && (
                    <div className="alert alert-danger text-center py-2 mb-3">
                      {error}
                    </div>
                  )}

                  {/* Login button */}
                  <button className="common_btn w-100 mb-3" type="submit">
                    Login
                  </button>

                  <p className="tf_new_account mt-3">
                    Ask your clinic administrator for a staff account.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Login;
