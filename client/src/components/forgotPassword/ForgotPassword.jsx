import React from "react";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../firebase.config";
import toast, { Toaster } from "react-hot-toast";
import { FaSpinner } from "react-icons/fa";

const validationSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email("Invalid email")
    .required("Email is required"),
});

const actionCodeSettings = {
  url: `${window.location.origin}/auth/reset-password`,
  handleCodeInApp: true,
};

const ForgotPassword = () => {
  const handlePasswordReset = async (values, { resetForm, setSubmitting }) => {
    const email = values.email.trim();

    try {
      await sendPasswordResetEmail(auth, email, actionCodeSettings);
      toast.success("Reset link sent! Check your email.");
      resetForm(); // clear input
    } catch (error) {
      const msg =
        error?.code === "auth/user-not-found"
          ? "No account found for that email."
          : error?.code === "auth/invalid-email"
          ? "Invalid email address."
          : "Failed to send reset link. Try again.";
      console.error(error);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full flex flex-col justify-center max-w-md bg-gray-50 shadow-md p-8 min-h-screen">
        <h1 className="!text-3xl font-semibold text-center text-slate-800 !mb-2 pb-0">
          Forgot your password?
        </h1>
        <p className="mb-8 text-gray-600">
          Enter your email below and we’ll send you a reset link.
        </p>

        <Formik
          initialValues={{ email: "" }}
          validationSchema={validationSchema}
          onSubmit={handlePasswordReset}
        >
          {({ touched, errors, isSubmitting, isValid }) => (
            <Form className="space-y-4">
              {/* Email Field */}
              <div>
                <Field
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  autoComplete="email"
                  inputMode="email"
                  spellCheck={false}
                  aria-invalid={Boolean(touched.email && errors.email)}
                  aria-describedby="email-error"
                  className={`w-full text-black rounded-full border px-4 h-12 outline-none transition
                    ${
                      touched.email && errors.email
                        ? "border-red-400 focus:border-red-500"
                        : "border-slate-300 focus:border-sky-500"
                    } bg-white placeholder-slate-400`}
                />
                {touched.email && errors.email && (
                  <p
                    id="email-error"
                    className="mt-1 text-xs text-red-600 text-start"
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !isValid}
                className={`w-full rounded-full text-white py-2 h-12 font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 cursor-pointer transition duration-300
                  ${
                    isSubmitting
                      ? "bg-gray-300"
                      : "bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-500"
                  }`}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="block -mt-[3px]">Processing</span>
                    <FaSpinner className="animate-spin" />
                  </span>
                ) : (
                  "Send Reset Email"
                )}
              </button>
            </Form>
          )}
        </Formik>
      </div>

      <Toaster position="top-right" />
    </div>
  );
};

export default ForgotPassword;
