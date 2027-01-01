import { Link } from "react-router-dom";

export default function ErrorComponent(){
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-center px-4 py-8">
        <div className="text-[80px] md:text-[100px] font-bold mb-6">⚠️</div>

        <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-4">
          Something went wrong
        </h2>

        <p className="text-gray-600 mb-8 max-w-md leading-relaxed">
          Looks like the server is down. <br />
          Please try refreshing the page or return to the dashboard.
        </p>

        <Link
          to="/"
          style={{ backgroundColor: "#00a6fb" }}
          className="text-white p-5 py-3 px-8 rounded-lg font-bold text-lg shadow-md 
                        hover:bg-blue-700 transition-colors duration-200 w-full sm:w-auto"
        >
          Back to Home
        </Link>
      </div>
    );
}