import React from "react";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../firebase.config";
import { toast } from "react-toastify";

// Validation Schema
const validationSchema = Yup.object({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
});

const ForgotPasswordForm = () => {
  const handlePasswordReset = async (values) => {
    const { email } = values;

    try {
      await sendPasswordResetEmail(auth, email);
      toast.success("Password reset email sent! Please check your inbox.");
    } catch (error) {
      console.error(error);
      toast.error("Error sending password reset email. Please try again.");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-800 px-4">
      <div className="w-full flex flex-col justify-center max-w-md bg-sky-50 shadow-md p-8 min-h-screen">
        <h1 className="text-2xl font-semibold text-center text-slate-800 mb-8">
          Reset Your Password
        </h1>

        <Formik
          initialValues={{ email: "" }}
          validationSchema={validationSchema}
          onSubmit={handlePasswordReset}
        >
          {({ touched, errors }) => (
            <Form className="space-y-4">
              {/* Email Field */}
              <div>
                <Field
                  type="email"
                  name="email"
                  placeholder="Enter your email"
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

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full rounded-full bg-emerald-600 text-white py-2 h-12 font-medium hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 cursor-pointer"
              >
                Send Reset Email
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default ForgotPasswordForm;
