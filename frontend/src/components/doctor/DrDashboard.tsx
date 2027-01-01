import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "../../utils/axiosInstace";
import { toast } from "react-toastify";
import type { DoctorDetails, DashboardStats } from "../../utils";
import { useFetch } from "../../utils/useFetch";
interface ApiDoctorResponse extends DoctorDetails {}

const DashboardSkeleton = () => {
  return (
    <div className="dashboard_skeleton">
      <div className="skeleton-title"></div>

      <div className="row">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="col-xl-4 col-md-6">
            <div className="skeleton-card"></div>
          </div>
        ))}
      </div>

      <div className="skeleton-profile">
        {Array.from({ length: 6 }).map((_, i) => (
          <div className="skeleton-line" key={`line-${i}`}></div>
        ))}
      </div>
    </div>
  );
};

const DrDashboard: React.FC = () => {
  const {
    data: stats,
    error: statsError,
    refetch,
  } = useFetch<DashboardStats & { today: Record<string, number> }>(
    "appointment/dashboardsummary",
  );
  const [doctor, setDoctor] = useState<DoctorDetails>({
    dr_name: "",
    email: "",
    mobile: "",
    gender: "",
    category: "",
    description: "",
  });

  const [updatedDoctor, setUpdatedDoctor] = useState<DoctorDetails>({
    dr_name: "",
    email: "",
    mobile: "",
    gender: "",
    category: "",
    description: "",
  });

  const [showModal, setShowModal] = useState<boolean>(false);
  const [pageLoading, setPageLoading] = useState<boolean>(true);
  const [needsDoctor, setNeedsDoctor] = useState(false);

  const fetchDoctor = async () => {
    const res = await axios.get<ApiDoctorResponse>(
      `${import.meta.env.VITE_API_BASE_URL}doctor/details`,
    );
    if (res.status === 204) {
      setNeedsDoctor(true);
      return;
    }
    setDoctor(res.data);
    setUpdatedDoctor(res.data);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchDoctor();
      } catch (error) {
        // console.error("Dashboard loading error:", error);
        toast.error("Dashboard loading error");
      } finally {
        setPageLoading(false);
      }
    };

    loadData();
  }, []);
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setUpdatedDoctor((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSave = async () => {
    try {
      await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}doctor/update`,
        updatedDoctor,
      );
      setDoctor(updatedDoctor);
      setShowModal(false);
    } catch {
      toast.error("Unable to save doctor details");
    }
  };

  if (pageLoading) {
    return (
      <div className="overview">
        <DashboardSkeleton />
      </div>
    );
  }
  return (
    <div className="overview">
      <div className="dashboard_content">
        <div className="clinic">
          <div className="summary">
            <h1>Clinic overview</h1>
            <button className="secondary" onClick={refetch}>
              Refresh
            </button>
          </div>
          {statsError ? (
            <p role="alert">{statsError}</p>
          ) : (
            stats && (
              <>
                <h2>Today</h2>
                <div className="overview-metrics">
                  {[
                    ["Appointments", stats.today.visits, "/appointments"],
                    ["Waiting", stats.today.waiting, "/clinic/queue"],
                    ["Completed", stats.today.completed, "/appointments"],
                    [
                      "Net collections",
                      "₹" +
                        Number(stats.today.collected).toLocaleString("en-IN"),
                      "/statsreports",
                    ],
                    [
                      "Follow-ups due",
                      stats.today.followups,
                      "/clinic/follow-ups",
                    ],
                    ["Open lab orders", stats.today.tests, "/clinic/lab"],
                  ].map(([label, value, path]) => (
                    <Link className="panel" key={label} to={String(path)}>
                      <small>{label}</small>
                      <h2>{value}</h2>
                    </Link>
                  ))}
                </div>
                <p>
                  All visits · {stats.total} total · {stats.completed} completed
                  · {stats.pending} open · {stats.feedbacks} reviews
                </p>
              </>
            )
          )}
        </div>
        {needsDoctor ? (
          <section className="clinic">
            <div className="panel">
              <h2>Set up your clinic</h2>
              <p>
                Change your first password in{" "}
                <Link to="/admin-account-settings">Account settings</Link>.
              </p>
              <p>
                <Link to="/clinic/doctors">Add or activate a doctor</Link> to
                accept appointments. Then{" "}
                <Link to="/clinic/catalog">
                  set consultation, medicine and test prices
                </Link>
                .
              </p>
            </div>
          </section>
        ) : (
          doctor.dr_name && (
            <div className="clinic">
              <article>
                <div className="summary">
                  <h2>Profile information</h2>
                  <button
                    className="secondary"
                    onClick={() => setShowModal(true)}
                  >
                    Edit
                  </button>
                </div>
                <ul className="doctor-facts">
                  <li>
                    <span>Name:</span> {doctor.dr_name}
                  </li>
                  <li>
                    <span>Phone:</span> {doctor.mobile}
                  </li>
                  <li>
                    <span>Email:</span> {doctor.email}
                  </li>
                  <li>
                    <span>Gender:</span> {doctor.gender}
                  </li>
                  <li>
                    <span>Category:</span> {doctor.category}
                  </li>
                  <li>
                    <span>Description:</span> {doctor.description}
                  </li>
                </ul>
              </article>
            </div>
          )
        )}
        {showModal && (
          <>
            <div
              className="modal-backdrop"
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backdropFilter: "blur(5px)",
                backgroundColor: "rgba(0,0,0,0.5)",
                zIndex: 999,
              }}
              onClick={() => setShowModal(false)}
            />

            <div
              className="modal-content"
              style={{
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                background: "#fff",
                padding: "30px",
                borderRadius: "12px",
                width: "min(440px, calc(100vw - 32px))",
                maxHeight: "90dvh",
                overflowY: "auto",
                zIndex: 1000,
              }}
            >
              <h3>Edit Doctor Info</h3>

              <label>Name</label>
              <input
                name="dr_name"
                value={updatedDoctor.dr_name}
                onChange={handleChange}
                className="form-control"
              />

              <label>Email</label>
              <input
                name="email"
                value={updatedDoctor.email}
                onChange={handleChange}
                className="form-control"
              />

              <label>Mobile</label>
              <input
                name="mobile"
                value={updatedDoctor.mobile}
                onChange={handleChange}
                className="form-control"
              />

              <label>Gender</label>
              <input
                name="gender"
                value={updatedDoctor.gender}
                onChange={handleChange}
                className="form-control"
              />

              <label>Category</label>
              <input
                name="category"
                value={updatedDoctor.category}
                onChange={handleChange}
                className="form-control"
              />

              <label>Description</label>
              <textarea
                name="description"
                value={updatedDoctor.description}
                onChange={handleChange}
                className="form-control"
              />

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  marginTop: "20px",
                }}
              >
                <button
                  onClick={() => setShowModal(false)}
                  style={{
                    background: "#ccc",
                    padding: "8px 14px",
                    borderRadius: "6px",
                    marginRight: "10px",
                  }}
                >
                  Cancel
                </button>

                <button onClick={handleSave} className="common_btn">
                  Save
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DrDashboard;
