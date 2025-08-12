import React, { useState } from "react";
import SignupForm from "../components/signup/SignUpForm";
import { useNavigate } from "react-router-dom";
import { GiChaingun } from "react-icons/gi";


const LandingPage = () => {
  const [isSignupFormVisible, setIsSignupFormVisible] = useState(false);
  const navigate = useNavigate();

  const handleClick = (purpose) => {
    if (purpose === "signup") setIsSignupFormVisible(true);
    if (purpose === "login") navigate("/login");
  };

  if (isSignupFormVisible) {
    return <SignupForm />;
  }

  return (
    <div className="min-h-screen w-full bg-slate-800 flex items-center justify-center px-4">
      <div className="w-full p-8 text-center">
        <div className="mb-6 flex items-center justify-center mb-5">
          <GiChaingun className="h-10 w-10" />
        </div>

        <h1 className="text-3xl font-semibold text-slate-800 mb-2 text-white">
          Welcome to Talkbot
        </h1>
        <p className="text-slate-300 mb-8">Your Ultimate AI Assistant</p>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => handleClick("login")}
            className="inline-flex items-center justify-center rounded-full bg-emerald-600 text-white h-11 px-6 font-medium hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 cursor-pointer"
          >
            Log in
          </button>

          <button
            type="button"
            onClick={() => handleClick("signup")}
            className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 h-11 px-6 font-medium hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 cursor-pointer"
          >
            Sign up
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
