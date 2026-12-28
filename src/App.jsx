
import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { supabase } from "./lib/supabase";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
   supabase.auth.getSession()
  .then(({ data, error }) => {
    if (error) throw error;
    setSession(data.session);
  })
  .catch((error) => {
    console.error("Error fetching session:", error.message);
    setSession(null);
  })
  .finally(() => {
    setLoading(false);
  });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;
   async function fetchProfile() {
  if (!session) {
    setProfile(null);
    setProfileError("");
    setProfileLoading(false);
    return;
  }

  setProfileLoading(true);
  setProfileError("");

  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, email, role")
    .eq("id", session.user.id)
    .single();
  if (cancelled) return;
  if (error) {
    console.error("Error fetching profile:", error.message);
    setProfile(null);
    setProfileError("Unable to load your profile. Please try again.");
  } else {
    setProfile(data);
  }

  setProfileLoading(false);
}

fetchProfile();

return () => {
  cancelled = true;
};
  }, [session]);

  if (loading) {
    return <p>Loading CampusPulse...</p>;
  }

  if (!session) {
    return <Auth />;
  }

 if (profileLoading) {
  return <p>Loading your profile...</p>;
}

if (profileError || !profile) {
  return (
    <div>
      <p>{profileError || "Your profile could not be found."}</p>
      <button onClick={() => window.location.reload()}>
        Retry
      </button>
    </div>
  );
}

  return (
    <Routes>
      {profile.role === "admin" ? (
        <>
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </>
      ) : (
        <>
          <Route
            path="/"
            element={<Dashboard session={session} />}
          />
          <Route
            path="/student/*"
            element={<Dashboard session={session} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      )}
    </Routes>
  );
}

export default App;
