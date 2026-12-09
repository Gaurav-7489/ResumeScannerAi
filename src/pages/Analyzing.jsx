import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function Analyzing() {
  const { state } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    let data = state;
    if (!data?.ranking?.length) {
      try { data = JSON.parse(localStorage.getItem("resultData") || "null"); } catch { data = null; }
    }
    if (data?.ranking?.length) navigate("/result", { state: data, replace: true });
    else navigate("/recruiter", { replace: true });
  }, [state, navigate]);
  return <main role="status" style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>Opening resume analysis…</main>;
}
