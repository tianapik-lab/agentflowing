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
    const voice = params.get("voice") ?? "";

    void apiRequest<{ data: { id: string } }>("/api/chats", {
      method: "POST",
      body: JSON.stringify({ title: q ? q.slice(0, 48) : "Новая история" }),
    })
      .then(({ data }) => {
        const nextParams = new URLSearchParams();
        if (q) nextParams.set("q", q);
        if (voice) nextParams.set("voice", voice);
        const queryStr = nextParams.toString();
        const target = queryStr
          ? `/app/chats/${encodeURIComponent(data.id)}?${queryStr}`
          : `/app/chats/${encodeURIComponent(data.id)}`;
        navigate(target, { replace: true });
      })
      .catch(() => {
        const redirectBack = `${location.pathname}${location.search}`;
        navigate(`/sign-in?redirect=${encodeURIComponent(redirectBack)}`, { replace: true });
      });
  }, [location.pathname, location.search, navigate]);

  return (
    <div
      className="route-state"
      style={{
        background: "linear-gradient(180deg, #e8f4ff 0%, #f3efff 100%)",
        color: "#1e293b",
        minHeight: "100vh",
      }}
    >
      <span className="route-loader" />
      <strong>Открываем беседу…</strong>
      <p>Готовим помощника и страницы вашей книги</p>
    </div>
  );
}
