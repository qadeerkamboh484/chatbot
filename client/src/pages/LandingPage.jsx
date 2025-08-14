import React, { useState } from "react";
import Signup from "../components/signup/Signup";
import { useNavigate } from "react-router-dom";
import { GiChaingun } from "react-icons/gi";

const LandingPage = () => {
  const [isSignupFormVisible, setIsSignupFormVisible] = useState(false);
  const navigate = useNavigate();

  const handleClick = (purpose) => {
    if (purpose === "auth/signup") setIsSignupFormVisible(true);
    if (purpose === "auth/login") navigate("/auth/login");
  };

  if (isSignupFormVisible) {
    return <Signup />;
  }

  return (
    <div className="min-h-screen w-full bg-gray-100 flex items-center justify-center px-4">
      <div className="w-full p-8 text-center">
        <div className="mb-6 flex items-center justify-center mb-5">
          <GiChaingun className="h-10 w-10" fill="#000" />
        </div>

        <h1 className="text-3xl font-semibold !text-gray-800 mb-2 text-white">
          Welcome to chatbot
        </h1>
        <p className="text-gray-700 mb-8">Your Ultimate AI Assistant</p>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => handleClick("auth/login")}
            className="inline-flex items-center justify-center rounded-full bg-emerald-600 text-white h-11 min-w-28 font-medium hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 cursor-pointer transititon duration-400 pb-[5px]"
          >
            Log In
          </button>

          <button
            type="button"
            onClick={() => handleClick("auth/signup")}
            className="inline-flex items-center justify-center rounded-full border-slate-300 bg-gray-400 text-slate-800 h-11 min-w-28 font-medium hover:bg-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 cursor-pointer transititon duration-400 pb-[4px]"
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
