import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import axios from 'axios';

const ProtectedRoute = () => {
  const [isAuth, setIsAuth] = useState(null); // null = loading, true = valid, false = invalid

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/user/verify`, {
          withCredentials: true, // Crucial: sends the cookie to the backend
        });
        setIsAuth(res.data.authenticated);
      } catch (err) {
        setIsAuth(false);
      }
    };

    checkAuth();
  }, []);

  // Prevent flashing the protected page while checking the cookie
  if (isAuth === null) {
    return <div>Loading...</div>; 
  }

  // If authenticated, render the child route; otherwise, kick back to login
  return isAuth ? <Outlet /> : <Navigate to="/auth" replace />;
};

export default ProtectedRoute;
