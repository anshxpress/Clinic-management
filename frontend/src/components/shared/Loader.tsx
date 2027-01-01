import React from 'react'

const Loader:React.FC= () => {
  return (
    <div
      className="
        position-fixed top-0 start-0 vw-100 vh-100
        d-flex justify-content-center align-items-center
        bg-success bg-opacity-25
      "
      style={{ zIndex: 9999 }}
    >
      <div
        className="spinner-border text-success"
        style={{ width: "3rem", height: "3rem" }}
        role="status"
      >
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );
}

export default Loader