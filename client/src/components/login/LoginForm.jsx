import React, { useContext } from "react";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth, goggleAuthProvider } from "../../firebase.config";
import { AuthContext } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast, ToastContainer } from "react-toastify";

// Validation schema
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

  const handleLogin = async (values) => {
    const { loginEmail, loginPassword } = values;
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        loginEmail,
        loginPassword
      );
      const user = userCredential.user;
      dispatch({ type: "LOGIN", payload: user });
      toast.success("Login successful!");
      navigate("/");
    } catch (error) {
      console.log(error);
      toast.error("Invalid login credentials!");
    }
  };

  const handleSignInWithGoogle = async () => {
    try {
      const userCredential = await signInWithPopup(auth, goggleAuthProvider);
      const user = userCredential.user;
      dispatch({ type: "LOGIN", payload: user });
      toast.success("Signed in with Google!");
      navigate("/");
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-800 px-4">
      <div className="w-full flex flex-col justify-center max-w-md bg-sky-50 shadow-md p-8 min-h-screen">
        <h1 className="text-2xl font-semibold text-center text-slate-800 !mb-2 pb-0">
          Welcome Back
        </h1>
        <p className="mb-8 text-gray-600">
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
          {({ touched, errors, values, setFieldValue }) => (
            <Form className="space-y-4">
              {/* Email */}
              <div>
                <Field
                  type="email"
                  name="loginEmail"
                  placeholder="Login Email"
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
                <div className={`relative`}>
                  <Field
                    type={values.showLoginPassword ? "text" : "password"}
                    name="loginPassword"
                    placeholder="Login Password"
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
                className="w-full rounded-full bg-emerald-600 text-white py-2 h-12 font-medium hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 cursor-pointer"
              >
                Continue
              </button>

              {/* Helper links */}
              <div className="flex items-center justify-between text-sm mt-7">
                <Link
                  to="/signup"
                  className="text-sky-500 hover:text-sky-600 font-medium hover:underline"
                >
                  Don&apos;t have an account
                </Link>
                <Link
                  to="/forgot-password"
                  className="text-sky-500 hover:text-sky-600 font-medium hover:underline"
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

        {/* Google button */}
        <button
          className="w-full flex item-center justify-center gap-3 rounded-full border border-slate-300 bg-white py-2 pt-[11px] h-12 font-medium text-slate-800 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 cursor-pointer"
          onClick={handleSignInWithGoogle}
          type="button"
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
          <span className="pt-[2px]">Continue with Google</span>
        </button>
      </div>

      <ToastContainer />
    </div>
  );
};

export default LoginForm;
