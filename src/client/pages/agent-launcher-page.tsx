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
        // 1. Инициализируем личное пространство и стартовых биографов
        const sessionRes = await apiRequest<{ data: { user?: { id: string } } }>("/api/session");
        const userId = sessionRes?.data?.user?.id;

        // 2. Получаем список агентов и берём «Личного ИИ-Биографа»
        const agentsRes = await apiRequest<{ data: Array<{ id: string; slug?: string; status?: string }> }>("/api/agents");
        const list = Array.isArray(agentsRes?.data) ? agentsRes.data : [];
        const picked =
          list.find((a) => a.slug === "family-biographer") ??
          list.find((a) => a.status === "live") ??
          list[0];

        const agentId = picked?.id || (userId ? `agent_${userId}_research` : "");
        if (!agentId) {
          setErrorMsg("Не удалось определить личного помощника.");
          return;
        }

        // 3. Создаём беседу с обязательным agentId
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
