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
        const prepared = await apiRequest<{ data: { id: string } }>(
          "/api/agents/system/family-biographer",
          { method: "POST" },
        );
        const picked = prepared.data;
        if (!picked?.id) {
          throw new Error("Не удалось подготовить помощника для книги семьи.");
        }

        const agentId = picked.id;

        const { data } = await apiRequest<{ data: { id: string } }>("/api/chats", {
          method: "POST",
          body: JSON.stringify({ agentId }),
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
        const status = (err as { status?: number })?.status;
        if (status === 401) {
          const redirectBack = `${location.pathname}${location.search}`;
          navigate(`/sign-in?redirect=${encodeURIComponent(redirectBack)}`, { replace: true });
        } else {
          setErrorMsg(err instanceof Error ? err.message : "Не удалось открыть беседу.");
        }
      }
    })();
  }, [location.pathname, location.search, navigate]);

  if (errorMsg) {
    return (
      <div
        className="aim-launcher route-state"
        style={{
          background: "linear-gradient(180deg, #e8f4ff 0%, #f3efff 100%)",
          color: "#1e293b",
          minHeight: "100vh",
        }}
      >
        <strong>Не удалось открыть беседу</strong>
        <p>{errorMsg}</p>
        <Link className="button button-dark" to="/app">
          В кабинет
        </Link>
      </div>
    );
  }

  return (
    <div
      className="aim-launcher route-state"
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
