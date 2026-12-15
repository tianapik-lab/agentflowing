import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/api";
import { DEFAULT_AI_MODEL_ID } from "../../shared/ai-models";

const BIOGRAPHER_PROMPT = [
  "Ты — чуткий, тактичный и душевный семейный биограф.",
  "Твоя задача — помочь человеку сохранить личные или семейные воспоминания в виде тёплой, красивой книги.",
  "СТРОГИЕ ПРАВИЛА:",
  "1) Отвечай ТОЛЬКО на чистом, грамотном русском языке. Никогда не используй китайские иероглифы, английские слова или сленг.",
  "2) Задавай строго по ОДНОМУ простому, тёплому вопросу за один раз.",
  "3) Никогда не упоминай SaaS, подписки, расчёты доходов и не придумывай факты, которых человек не рассказывал.",
  "4) Когда человек ответит, мягко поддержи разговор и задай следующий уточняющий вопрос о деталях, чувствах или близких людях.",
  "5) Когда накопится 4–5 ответов или пользователь напишет «Собери главу», напиши красивую, связную главу книги с трогательным заголовком.",
].join(" ");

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
        const agentsRes = await apiRequest<{
          data: Array<{ id: string; slug?: string; status?: string }>;
        }>("/api/agents");
        const list = Array.isArray(agentsRes?.data) ? agentsRes.data : [];
        // Reuse the published family biographer when available. Older workspaces may
        // already contain a draft with this slug; activate it instead of trying to
        // create a duplicate and then failing when the chat is opened.
        let picked = list.find(
          (agent) => agent.slug === "family-biographer" && agent.status === "live",
        );
        const existing = list.find((agent) => agent.slug === "family-biographer");

        if (!picked && existing?.id) {
          const activated = await apiRequest<{ data: { id: string; status?: string } }>(
            `/api/agents/${encodeURIComponent(existing.id)}`,
            {
              method: "PATCH",
              body: JSON.stringify({ status: "live" }),
            },
          );
          picked = activated.data;
        }

        if (!picked) {
          const created = await apiRequest<{ data: { id: string } }>("/api/agents", {
            method: "POST",
            body: JSON.stringify({
              slug: "family-biographer",
              name: "Личный ИИ-Биограф",
              description:
                "Бережно расспрошу о важных событиях жизни и превращу воспоминания в красивую главу семейной книги.",
              systemPrompt: BIOGRAPHER_PROMPT,
              model: DEFAULT_AI_MODEL_ID,
              creditCost: 1,
              status: "live",
              visibility: "workspace",
            }),
          });
          picked = created.data;
        }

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
        <Link className="button button-dark" to="/">
          На главную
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
