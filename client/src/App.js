import "./normal.css";
import "./App.css";
import LandingPage from "./pages/LandingPage";
import Home from "./pages/Home";
import Login from "./components/login/Login";
import { Navigate, Route, Routes } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "./context/AuthContext";
import ForgotPassword from "./components/forgotPassword/ForgotPassword";

function App() {
  const { currentUser } = useContext(AuthContext);

  const RequireAuth = ({ children }) => {
    return currentUser ? children : <Navigate to="signup" />;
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
        <Route exact path="signup" element={<LandingPage />} />
        <Route exact path="forgot-password" element={<ForgotPassword />} />
        <Route exact path="login" element={<Login />} />
      </Routes>
    </div>
  );
}

export default App;
