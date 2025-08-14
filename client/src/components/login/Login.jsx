import React, { useContext, useState } from "react";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth, goggleAuthProvider } from "../../firebase.config";
import { AuthContext } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaSpinner } from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";
import GoogleSvgIcon from "../GoogleSvgIcon";

const validationSchema = Yup.object({
  loginEmail: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  loginPassword: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

const LoginForm = () => {
  const { dispatch } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleLogin = async (values) => {
    const { loginEmail, loginPassword } = values;
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        loginEmail,
        loginPassword
      );
      dispatch({ type: "LOGIN", payload: userCredential.user });
      toast.success("Login successful!");
      navigate("/");
    } catch (error) {
      console.log(error);
      toast.error("Invalid login credentials!");
    }
  };

  const handleSignInWithGoogle = async () => {
    try {
      setIsGoogleLoading(true);
      const userCredential = await signInWithPopup(auth, goggleAuthProvider);
      dispatch({ type: "LOGIN", payload: userCredential.user });
      toast.success("Signed in with Google!");
      navigate("/");
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full flex flex-col justify-center max-w-md bg-gray-50 shadow-md p-8 min-h-screen">
        <h1 className="!text-[28px] tracking-[0.3px] font-semibold text-center text-slate-800 !mb-2 pb-0">
          Welcome Back
        </h1>
        <p className="mb-8 mt-1 text-gray-600 text-[14px] tracking-normal">
          Sign in to your account to continue
        </p>

        <Formik
          initialValues={{
            loginEmail: "",
            loginPassword: "",
            showLoginPassword: false,
          }}
          validationSchema={validationSchema}
          onSubmit={handleLogin}
        >
          {({
            touched,
            errors,
            values,
            setFieldValue,
            isValid,
            isSubmitting,
          }) => (
            <Form className="space-y-4">
              {/* Email */}
              <div>
                <Field
                  type="email"
                  name="loginEmail"
                  placeholder="Login Email"
                  autoComplete="off"
                  className={`w-full text-black rounded-full border px-4 h-12 outline-none transition
                    ${
                      touched.loginEmail && errors.loginEmail
                        ? "border-red-400 focus:border-red-500"
                        : "border-slate-300 focus:border-sky-500"
                    }
                    bg-white placeholder-slate-400`}
                />
                {touched.loginEmail && errors.loginEmail && (
                  <p className="mt-1 text-xs text-red-600 text-start">
                    {errors.loginEmail}
                  </p>
                )}
              </div>

              {/* Password with toggle */}
              <div>
                <div className="relative">
                  <Field
                    type={values.showLoginPassword ? "text" : "password"}
                    name="loginPassword"
                    placeholder="Login Password"
                    autoComplete="off"
                    className={`w-full text-black rounded-full h-12 border px-4 pr-10 outline-none transition
                      ${
                        touched.loginPassword && errors.loginPassword
                          ? "border-red-400 focus:border-red-500"
                          : "border-slate-300 focus:border-sky-500"
                      }
                      bg-white placeholder-slate-400`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFieldValue(
                        "showLoginPassword",
                        !values.showLoginPassword
                      )
                    }
                    className="absolute cursor-pointer inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
                    aria-label={
                      values.showLoginPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {values.showLoginPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {touched.loginPassword && errors.loginPassword && (
                  <p className="mt-1 text-xs text-red-600 text-start">
                    {errors.loginPassword}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting || !isValid || isGoogleLoading}
                className={`w-full rounded-full text-white py-2 h-12 font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 transition duration-300
                  ${
                    isSubmitting || isGoogleLoading
                      ? "bg-gray-300 cursor-not-allowed"
                      : "bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  }`}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="block -mt-[3px]">Processing</span>
                    <FaSpinner className="animate-spin" />
                  </span>
                ) : (
                  "Sign In"
                )}
              </button>

              {/* Helper links */}
              <div className="flex items-center justify-between text-sm mt-4">
                <Link
                  to="/auth/signup"
                  className="text-sky-500 hover:text-sky-600 hover:underline"
                >
                  Don&apos;t have an account
                </Link>
                <Link
                  to="/auth/forgot-password"
                  className="text-sky-500 hover:text-sky-600 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            </Form>
          )}
        </Formik>

        {/* Separator */}
        <div className="my-6 flex items-center">
          <div className="h-px flex-1 bg-slate-300" />
          <span className="mx-3 text-slate-500">OR</span>
          <div className="h-px flex-1 bg-slate-300" />
        </div>

        {/* Google button with loading */}
        <button
          className={`w-full flex items-center justify-center gap-3 rounded-full border border-slate-300 bg-white py-2 pt-[5px] h-12 font-medium text-slate-800
            ${
              isGoogleLoading
                ? "opacity-70 cursor-not-allowed"
                : "hover:bg-slate-50 cursor-pointer"
            }
            focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2`}
          onClick={handleSignInWithGoogle}
          type="button"
          disabled={isGoogleLoading}
          aria-busy={isGoogleLoading}
        >
          {isGoogleLoading ? (
            <>
              <span className="">Signing in</span>
              <FaSpinner className="animate-spin mt-[1px] block" />
            </>
          ) : (
            <>
              <GoogleSvgIcon />
              <span className="">Continue with Google</span>
            </>
          )}
        </button>
      </div>

      <Toaster position="top-right" />
    </div>
  );
};

export default LoginForm;
