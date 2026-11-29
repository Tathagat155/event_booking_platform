import { createContext, useContext, useEffect, useState } from "react";
import api from "../utils/axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage
  // useEffect(() => {
  //   const storedUser = localStorage.getItem("user");

  //   if (storedUser) {
  //     setUser(JSON.parse(storedUser));
  //   }

  //   setLoading(false);
  // }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");
  
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
  
    setLoading(false);
  }, []);

  // Register
  const register = async (name,email,password) => {
    const {data} = await api.post("/auth/register", {name,email,password});
    setUser(data);
    return data;
  };

  // Verify OTP
  const verifyOTP = async (email, otp) => {
    const { data } = await api.post(
      "/auth/verify-otp",
      { email, otp }
    );

    setUser(data);
    localStorage.setItem("token",data.token);
    localStorage.setItem(
      "user",
      JSON.stringify(data)
    );


    return data;
  };

  // Login
  const login = async (email,password) => {
    const {data} = await api.post(
      "/auth/login",
      {email,password}
    );

    setUser(data);
    localStorage.setItem("token",data.token);
    localStorage.setItem(
      "user",
      JSON.stringify(data)
    );


    return data;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        register,
        verifyOTP,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  return useContext(AuthContext);
};