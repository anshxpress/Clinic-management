import {isAxiosError} from "axios";
import React, { useState } from 'react'
import Breadcrumb from '../../components/Breadcrumb'
import footer_logo from "../../assets/images/0logo.png";
import axiosInstance from '../../utils/axiosInstace';
import { Link } from 'react-router-dom';
const ForgotPassword: React.FC = () => {
   const [reset,setReset]=useState(false);
   const [code,setCode]=useState("");
   const [password,setPassword]=useState("");
   const [identifier, setIdentifier] = useState("");
   const [error, setError] = useState("");
   const [success, setSuccess] = useState("");
   const [loading, setLoading] = useState(false);

   const handleForget = async (e: React.FormEvent) => {
     e.preventDefault();
     setError("");
     setSuccess("");
     setLoading(true);

     try {
       if(reset){await axiosInstance.post("users/reset-password",{code,password});window.location.assign("/login");return;}
       const response = await axiosInstance.post(
         `users/forget-password`,
         {
           identifier,
         }
       );

       if (response.status === 200 && response.data.success) {
         setReset(true);
         setSuccess(
           response.data.msg ||
             "Password reset instructions sent to your email."
         );
       } else {
         setError("Something went wrong. Please try again.");
       }
     } catch (cause) {
 const err = isAxiosError(cause) ? cause : {message:"Request failed",response:undefined,name:"Error",code:undefined};
       console.error(err);
       setError(err.response?.data?.message || err.response?.data?.msg || "Forget Password request failed.");
     } finally {
       setLoading(false);
     }
   };
  return (
    <>
      <Breadcrumb
        title="Forgot Password"
        items={[{ label: "Home", link: "/" }, { label: "Forgot Password" }]}
      />
      <section className="sign_up pt_100 xs_pt_70 pb_100 xs_pb_70">
        <div className="container">
          <div className="row justify-content-center">
            <div
              className="col-xl-5 col-md-9 col-lg-6 wow fadeInUp"
              data-wow-duration="1s"
              style={{
                visibility: "visible",
                animationDuration: "1s",
                animationName: "fadeInUp",
              }}
            >
              {success && (
                <div className="alert alert-success mb-4" role="alert">
                  {success}
                </div>
              )}

              {error && (
                <div className="alert alert-danger mb-4" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleForget} className="sign_up_form">
                <a href="index.html" className="sign_up_logo">
                  <img
                    src={footer_logo}
                    alt="logo"
                    className="img-fluid w-100"
                  />
                </a>
                {reset?<><input required placeholder="One-time code" value={code} onChange={e=>setCode(e.target.value)}/><input required minLength={10} type="password" placeholder="New password (10+ characters)" value={password} onChange={e=>setPassword(e.target.value)}/></>:<input
                  type="email"
                  placeholder="Email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />}
                <button
                  type="submit"
                  className="common_btn w-100"
                  disabled={loading}
                >
                  {loading ? "Sending..." : reset?"Set new password":"Send reset code"}
                </button>
                <p className="tf_new_account">
                  Have An Account? <Link to="/login">Login</Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ForgotPassword