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
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { doc, setDoc } from "firebase/firestore";
import { ToastContainer, toast } from "react-toastify";

// Validation schema
const validationSchema = Yup.object({
  username: Yup.string().required("Username is required"),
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
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (values, { resetForm }) => {
    const { email, password, username } = values;
    setIsLoading(true);

    try {
      // Create user in Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;
      dispatch({ type: "SIGNUP", payload: user });

      // Create user document in Firestore
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email,
        username,
        date_of_sign_up: new Date(),
      });

      toast.success("Signup successful!");
      resetForm();
      navigate("/login");
    } catch (error) {
      console.error("Signup error:", error);
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUpWithGoogle = async () => {
    setIsLoading(true);

    try {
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
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-800 px-4">
      <div className="w-full flex flex-col justify-center max-w-md bg-sky-50 shadow-md p-8 min-h-screen">
        <h1 className="text-2xl font-semibold text-center text-slate-800 !mb-2 pb-0">
          Create your account
        </h1>
        <p className="mb-8 text-gray-600">
          Join us and start your journey today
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
          {({ touched, errors, setFieldValue, values }) => (
            <Form className="space-y-4">
              {/* Username */}
              <div>
                <Field
                  type="text"
                  name="username"
                  placeholder="Username"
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
                disabled={isLoading}
                className={`w-full rounded-full text-white py-2 h-12 font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  isLoading
                    ? "bg-emerald-400 cursor-not-allowed"
                    : "bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 cursor-pointer"
                }`}
              >
                {isLoading ? "Processing..." : "Sign Up"}
              </button>

              {/* Helper links */}
              <div className="flex items-center justify-center text-sm mt-7">
                <span className="text-gray-700 pr-1">
                  Already have an account?
                </span>
                <Link
                  to="/login"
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

        {/* Google button */}
        <button
          className="w-full flex items-center justify-center gap-3 rounded-full border border-slate-300 bg-white py-2 pt-[6px] h-12 font-medium text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleSignUpWithGoogle}
          type="button"
          disabled={isLoading}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            x="0px"
            y="0px"
            width="24"
            height="24"
            viewBox="0 0 48 48"
          >
            <path
              fill="#FFC107"
              d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"
            ></path>
            <path
              fill="#FF3D00"
              d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"
            ></path>
            <path
              fill="#4CAF50"
              d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"
            ></path>
            <path
              fill="#1976D2"
              d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"
            ></path>
          </svg>
          <span className="pt-[2px]">
            {isLoading ? "Processing..." : "Continue with Google"}
          </span>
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
      <ToastContainer />
    </div>
  );
};

export default Signup;
