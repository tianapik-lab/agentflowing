import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/api";

export function AgentLauncherPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const params = new URLSearchParams(location.search);
    const q = params.get("q") ?? "";

    void apiRequest<{ data: { id: string } }>("/api/chats", {
      method: "POST",
      body: JSON.stringify({ title: q ? q.slice(0, 48) : "Новая глава книги" }),
    })
      .then(({ data }) => {
        const target = q
          ? `/app/chats/${encodeURIComponent(data.id)}?q=${encodeURIComponent(q)}`
          : `/app/chats/${encodeURIComponent(data.id)}`;
        navigate(target, { replace: true });
      })
      .catch(() => {
        navigate("/app", { replace: true });
      });
  }, [location.search, navigate]);

  return (
    <div className="route-state" style={{ background: "#f7f4ef", color: "#3b2f2a", minHeight: "100vh" }}>
      <span className="route-loader" />
      <strong>Открываем ваш дневник воспоминаний…</strong>
      <p>Готовим уютное пространство для беседы</p>
    </div>
  );
}
