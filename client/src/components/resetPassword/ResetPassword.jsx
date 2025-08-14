import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import { verifyPasswordResetCode, confirmPasswordReset } from "firebase/auth";
import { auth } from "../../firebase.config";
import toast, { Toaster } from "react-hot-toast";
import { FaEye, FaEyeSlash, FaSpinner } from "react-icons/fa";

const schema = Yup.object({
  password: Yup.string()
    .min(6, "Password should be min 6 characters")
    .required("Password is required"),
  confirm: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm password is required"),
});

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const oobCode = searchParams.get("oobCode");
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Verify the code & fetch the email to display
  useEffect(() => {
    async function run() {
      try {
        if (!oobCode) throw new Error("Missing code");
        const userEmail = await verifyPasswordResetCode(auth, oobCode);
        setEmail(userEmail);
      } catch (e) {
        toast.error("Invalid or expired link.");
      } finally {
        setLoading(false);
      }
    }
    run();
  }, [oobCode]);

  const onSubmit = async ({ password }) => {
    try {
      setLoading(true);
      await confirmPasswordReset(auth, oobCode, password);
      toast.success("Password updated!");
      navigate("/auth/login");
    } catch (e) {
      toast.error("Could not update password. Try again.");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 px-4">
        <div className="w-full flex items-center justify-center gap-7 max-w-md bg-gray-50 shadow-md p-8 min-h-screen text-gray-700">
          <span className="block -m-5 text-lg font-samibold">Loading</span>
          <FaSpinner className="animate-spin h-5 w-5" />
        </div>
        <Toaster position="top-right" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex justify-center bg-gray-100 px-4">
      <div className="w-full flex flex-col justify-center max-w-md bg-gray-50 shadow-md p-8 rounded min-h-screen">
        <h1 className="!text-3xl font-semibold text-center text-slate-800 !mb-2 pb-0">
          Reset your password
        </h1>
        <p className="mb-8 text-gray-600">
          Please enter your new password below. Once updated, you’ll be able to
          log in with it right away.{" "}
        </p>

        <Formik
          initialValues={{ password: "", confirm: "" }}
          validationSchema={schema}
          onSubmit={onSubmit}
        >
          {({ touched, errors, isSubmitting }) => (
            <Form className="space-y-4">
              {/* Email (read-only) */}
              <div>
                <Field
                  type="email"
                  name="email"
                  value={email}
                  disabled
                  readOnly
                  aria-readonly="true"
                  className="w-full text-black rounded-full border px-4 h-12 bg-gray-100 border-slate-300 cursor-not-allowed"
                />
              </div>

              {/* Password with toggle */}
              <div className="relative">
                <Field
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="New password"
                  className={`w-full text-black rounded-full border px-4 pr-10 h-12 outline-none transition
                    ${
                      touched.password && errors.password
                        ? "border-red-400 focus:border-red-500"
                        : "border-slate-300 focus:border-sky-500"
                    } bg-white placeholder-slate-400`}
                />
                <span
                  className="absolute cursor-pointer inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
                {touched.password && errors.password && (
                  <p className="text-start mt-1 text-xs text-red-600">
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Confirm password with toggle */}
              <div className="relative">
                <Field
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirm"
                  placeholder="Confirm new password"
                  className={`w-full text-black rounded-full border px-4 pr-10 h-12 outline-none transition
                    ${
                      touched.confirm && errors.confirm
                        ? "border-red-400 focus:border-red-500"
                        : "border-slate-300 focus:border-sky-500"
                    } bg-white placeholder-slate-400`}
                />
                <span
                  className="absolute cursor-pointer inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </span>
                {touched.confirm && errors.confirm && (
                  <p className="text-start mt-1 text-xs text-red-600">
                    {errors.confirm}
                  </p>
                )}
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full rounded-full text-white py-2 h-12 font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer
                  ${
                    isSubmitting
                      ? "bg-gray-500"
                      : "bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500"
                  }`}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <span>Updating</span>
                    <FaSpinner className="animate-spin mr-2" />
                  </span>
                ) : (
                  "Save new password"
                )}
              </button>
            </Form>
          )}
        </Formik>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}
