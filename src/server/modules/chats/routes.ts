import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/api";

export function AgentLauncherPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const startedRef = useRef(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const params = new URLSearchParams(location.search);
    const q = params.get("q") ?? "";
    const voice = params.get("voice") ?? "";

    void (async () => {
      try {
        const agentsRes = await apiRequest<{ data: Array<{ id: string; status?: string }> }>("/api/agents");
        const list = Array.isArray(agentsRes?.data) ? agentsRes.data : [];
        const picked = list.find((a) => a.status === "live") ?? list[0];

        if (!picked?.id) {
          setErrorMsg("В системе пока не настроен ИИ-помощник (нет активного агента).");
          return;
        }

        const { data } = await apiRequest<{ data: { id: string } }>("/api/chats", {
          method: "POST",
          body: JSON.stringify({ agentId: picked.id }),
        });

        const nextParams = new URLSearchParams();
        if (q) nextParams.set("q", q);
        if (voice) nextParams.set("voice", voice);
        const queryStr = nextParams.toString();
        const target = queryStr
          ? `/app/chats/${encodeURIComponent(data.id)}?${queryStr}`
          : `/app/chats/${encodeURIComponent(data.id)}`;
        navigate(target, { replace: true });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (msg.toLowerCase().includes("unauth") || msg.includes("401")) {
          const redirectBack = `${location.pathname}${location.search}`;
          navigate(`/sign-in?redirect=${encodeURIComponent(redirectBack)}`, { replace: true });
        } else {
          setErrorMsg(msg || "Не удалось создать беседу. Попробуйте обновить страницу.");
        }
      }
    })();
  }, [location.pathname, location.search, navigate]);

  if (errorMsg) {
    return (
      <div
        className="route-state"
        style={{
          background: "linear-gradient(180deg, #e8f4ff 0%, #f3efff 100%)",
          color: "#1e293b",
          minHeight: "100vh",
        }}
      >
        <strong>Не удалось открыть беседу</strong>
        <p>{errorMsg}</p>
        <Link className="button button-dark" to="/">
          На главную
        </Link>
      </div>
    );
  }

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
