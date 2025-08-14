import "./normal.css";
import "./App.css";
import LandingPage from "./pages/LandingPage";
import Home from "./pages/Home";
import Login from "./components/login/Login";
import { Navigate, Route, Routes } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";
import ForgotPassword from "./components/forgotPassword/ForgotPassword";
import ResetPassword from "./components/resetPassword/ResetPassword";

function App() {
  const { currentUser } = useContext(AuthContext);

  const RequireAuth = ({ children }) => {
    return currentUser ? children : <Navigate to="auth/signup" />;
  };

  return (
    <div className="App">
      <Routes>
        <Route
          index
          exact
          path="/"
          element={
            <RequireAuth>
              <Home />
            </RequireAuth>
          }
        />
        <Route exact path="auth/signup" element={<LandingPage />} />
        <Route exact path="auth/forgot-password" element={<ForgotPassword />} />
        <Route exact path="auth/reset-password" element={<ResetPassword />} />
        <Route exact path="auth/login" element={<Login />} />
      </Routes>
    </div>
  );
}

export default App;



// const firebaseConfig = {
//   apiKey: "AIzaSyC0TFbyKT3_OR9sHFXKNLnCy8ZqJHTJeWU",
//   authDomain: "chatbot-3645f.firebaseapp.com",
//   projectId: "chatbot-3645f",
//   storageBucket: "chatbot-3645f.firebasestorage.app",
//   messagingSenderId: "571354771045",
//   appId: "1:571354771045:web:547890895419ed6933608c",
//   measurementId: "G-WLG2836SDS",
// };