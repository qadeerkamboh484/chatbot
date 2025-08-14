import React, { useContext, useState } from "react";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { auth, db } from "../../firebase.config";
import { AuthContext } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaSpinner } from "react-icons/fa";
import { doc, setDoc } from "firebase/firestore";
import toast, { Toaster } from "react-hot-toast";
import GoogleSvgIcon from "../GoogleSvgIcon";

// Validation schema
const validationSchema = Yup.object({
  username: Yup.string().required("Name is required"),
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

const Signup = () => {
  const { dispatch } = useContext(AuthContext);
  const navigate = useNavigate();

  // Google-only loading state
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleSignup = async (values, { resetForm }) => {
    const { email, password, username } = values;

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;
      dispatch({ type: "SIGNUP", payload: user });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email,
        username,
        date_of_sign_up: new Date(),
      });

      toast.success("Signup successful!");
      resetForm();
      navigate("/auth/login");
    } catch (error) {
      console.error("Signup error:", error);
      toast.error(error.message);
    }
  };

  const handleSignUpWithGoogle = async () => {
    try {
      setIsGoogleLoading(true);
      const googleAuthProvider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, googleAuthProvider);
      const user = userCredential.user;
      dispatch({ type: "SIGNUP", payload: user });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        username: user.displayName || "Anonymous",
        date_of_sign_up: new Date(),
      });

      toast.success("Signed up with Google!");
      navigate("/");
    } catch (error) {
      console.error("Google signup error:", error);
      toast.error(error.message);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full flex flex-col justify-center max-w-md bg-gray-50 shadow-md p-8 min-h-screen">
        <h1 className="!text-[28px] tracking-[0.3px] font-semibold text-center text-slate-800 !mb-2 pb-0">
          Create your account
        </h1>
        <p className="mb-8 mt-1 text-gray-600 text-[14px] tracking-normal">
          Sign up to start your AI-powered conversation journey
        </p>

        <Formik
          initialValues={{
            username: "",
            email: "",
            password: "",
            showPassword: false,
          }}
          validationSchema={validationSchema}
          onSubmit={handleSignup}
        >
          {({
            touched,
            errors,
            setFieldValue,
            values,
            isValid,
            isSubmitting,
          }) => (
            <Form className="space-y-4">
              {/* Username */}
              <div>
                <Field
                  type="text"
                  name="username"
                  placeholder="Name"
                  autoComplete="off"
                  className={`w-full text-black rounded-full border px-4 h-12 outline-none transition
                    ${
                      touched.username && errors.username
                        ? "border-red-400 focus:border-red-500"
                        : "border-slate-300 focus:border-sky-500"
                    }
                    bg-white placeholder-slate-400`}
                />
                {touched.username && errors.username && (
                  <p className="mt-1 text-xs text-red-600 text-start">
                    {errors.username}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <Field
                  type="email"
                  name="email"
                  placeholder="Email"
                  autoComplete="off"
                  className={`w-full text-black rounded-full border px-4 h-12 outline-none transition
                    ${
                      touched.email && errors.email
                        ? "border-red-400 focus:border-red-500"
                        : "border-slate-300 focus:border-sky-500"
                    }
                    bg-white placeholder-slate-400`}
                />
                {touched.email && errors.email && (
                  <p className="mt-1 text-xs text-red-600 text-start">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <div className="relative">
                  <Field
                    type={values.showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Password"
                    autoComplete="off"
                    className={`w-full text-black rounded-full h-12 border px-4 pr-10 outline-none transition
                      ${
                        touched.password && errors.password
                          ? "border-red-400 focus:border-red-500"
                          : "border-slate-300 focus:border-sky-500"
                      }
                      bg-white placeholder-slate-400`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFieldValue("showPassword", !values.showPassword)
                    }
                    className="absolute cursor-pointer inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
                    aria-label={
                      values.showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {values.showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {touched.password && errors.password && (
                  <p className="mt-1 text-xs text-red-600 text-start">
                    {errors.password}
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
                  "Sign Up"
                )}
              </button>

              {/* Helper links */}
              <div className="flex items-center justify-center text-sm mt-7">
                <span className="text-gray-700 pr-1">
                  Already have an account?
                </span>
                <Link
                  to="/auth/login"
                  className="text-sky-500 hover:text-sky-600 font-medium hover:underline"
                >
                  Sign in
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

        {/* Google button (with loading + disables signup button) */}
        <button
          className={`w-full flex items-center justify-center gap-3 rounded-full border border-slate-300 bg-white py-2 pt-[6px] h-12 font-medium text-slate-800
            ${
              isGoogleLoading
                ? "opacity-70 cursor-not-allowed"
                : "hover:bg-slate-50 cursor-pointer"
            }
            focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2`}
          onClick={handleSignUpWithGoogle}
          type="button"
          disabled={isGoogleLoading}
          aria-busy={isGoogleLoading}
        >
          {isGoogleLoading ? (
            <>
              <span className="">Signing up</span>
              <FaSpinner className="animate-spin" />
            </>
          ) : (
            <>
              <GoogleSvgIcon />
              <span className="">Continue with Google</span>
            </>
          )}
        </button>

        <p className="text-gray-400 text-[13px] mt-6 leading-5">
          By creating an account, you agree to our Terms of{" "}
          <Link to={"#"} className="text-sky-500">
            Service
          </Link>{" "}
          and{" "}
          <Link to={"#"} className="text-sky-500">
            Privacy Policy
          </Link>
        </p>
      </div>
      <Toaster position="top-right" />
    </div>
  );
};

export default Signup;
