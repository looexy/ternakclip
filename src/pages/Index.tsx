import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import Landing from "./Landing";

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Jika user sudah login, redirect ke halaman sesuai role
    if (!loading && user) {
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (user.role === 'influencer') {
        navigate('/influencer', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, loading, navigate]);

  // Jika masih loading atau belum login, tampilkan landing page
  if (loading || !user) {
    return <Landing />;
  }

  // Jika sudah login, akan di-redirect, tapi tetap render landing sebagai fallback
  return <Landing />;
};

export default Index;
