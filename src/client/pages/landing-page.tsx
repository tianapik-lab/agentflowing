import {
  ArrowUp,
  AudioLines,
  Baby,
  BookOpen,
  Crown,
  Heart,
  Lock,
  LogOut,
  Mic,
  Paperclip,
  Search,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../auth-client";
import { LanguageSwitcher } from "../components/language-switcher";

const bookTemplates = [
  {
    id: "parents",
    type: "chat",
    prompt: "Хочу создать книгу воспоминаний о родителях и бабушке. Задай мне первый вопрос.",
    icon: BookOpen,
    title: "Книга о родителях и бабушке",
  },
  {
    id: "love",
    type: "chat",
    prompt: "Хочу написать книгу «История нашей любви» в подарок. Задай первый вопрос.",
    icon: Heart,
    title: "История нашей любви",
  },
  {
    id: "baby",
    type: "chat",
    prompt: "Хочу вести тёплый дневник малыша. Задай первый вопрос.",
    icon: Baby,
    title: "Дневник малыша",
  },
  {
    id: "voice",
    type: "route",
    path: "/app/voice",
    icon: Mic,
    title: "Озвучить главу (Аудиокнига)",
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const [query, setQuery] = useState("");
  const isLoggedIn = Boolean(session?.user);

  const openRoute = (target: string) => {
    if (isLoggedIn) {
      navigate(target);
    } else {
      navigate(`/sign-up?redirect=${encodeURIComponent(target)}`);
    }
  };

  const openDirectChat = (text: string) => {
    const clean = text.trim();
    const target = clean ? `/app/new?q=${encodeURIComponent(clean)}` : "/app/new";
    openRoute(target);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    openDirectChat(query || "Привет! Помоги мне начать нашу семейную книгу воспоминаний.");
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    navigate("/");
  };

  return (
    <div className="ai-mir-page">
      <div className="mir-ambient-glow glow-top-right" />
      <div className="mir-ambient-glow glow-bottom-left" />
      <header
        className="mir-header shell-width"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          paddingTop: "14px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            gap: "8px",
          }}
        >
          <Link to="/" className="mir-brand" style={{ whiteSpace: "nowrap", flexShrink: 0 }}>
            <span className="mir-logo-icon">
              <Sparkles size={20} fill="currentColor" />
            </span>
            <span className="mir-brand-name" style={{ whiteSpace: "nowrap" }}>AI Мир • Книга Семьи</span>
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Link
              to="/pricing"
              className="mir-nav-link"
              style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "13px", whiteSpace: "nowrap" }}
            >
              <Crown size={14} /> Тарифы
            </Link>
            <LanguageSwitcher />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            width: "100%",
            gap: "8px",
          }}
        >
          {isLoggedIn ? (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="mir-login-pill"
              style={{ padding: "7px 14px", fontSize: "13.5px", whiteSpace: "nowrap", cursor: "pointer" }}
            >
              <LogOut size={14} /> Выйти
            </button>
          ) : (
            <>
              <Link to="/sign-in" className="mir-login-pill" style={{ padding: "7px 14px", fontSize: "13.5px", whiteSpace: "nowrap" }}>
                <User size={14} /> Вход
              </Link>
              <Link to="/sign-up" className="mir-primary-btn" style={{ padding: "8px 14px", fontSize: "13.5px", whiteSpace: "nowrap" }}>
                <UserPlus size={14} /> Начать бесплатно
              </Link>
            </>
          )}
        </div>
      </header>

      <main
        className="shell-width"
        id="top"
        style={{
          maxWidth: "780px",
          margin: "0 auto",
          padding: "56px 16px 80px",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <span className="eyebrow" style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "14px" }}>
          <BookOpen size={14} /> ЛИЧНЫЙ ИИ-БИОГРАФ И АУДИОКНИГИ
        </span>
        <h1 style={{ fontSize: "clamp(1.95rem, 4.8vw, 3rem)", lineHeight: 1.15, margin: "0 0 16px" }}>
          Сохраните историю вашей семьи в настоящую книгу
        </h1>
        <p style={{ fontSize: "16px", lineHeight: 1.55, opacity: 0.78, maxWidth: "600px", margin: "0 0 28px" }}>
          Просто отвечайте на тёплые вопросы в привычном чате. Умный биограф сам соберёт из ваших воспоминаний душевные главы для печати и озвучит их приятным голосом. Первая глава — бесплатно.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(255, 255, 255, 0.95)",
            border: "1px solid rgba(24, 24, 27, 0.14)",
            borderRadius: "28px",
            padding: "12px 14px 12px 20px",
            boxShadow: "0 20px 50px rgba(24, 24, 27, 0.08)",
            width: "100%",
            maxWidth: "700px",
            marginBottom: "22px",
          }}
        >
          <Search size={20} style={{ opacity: 0.45, flexShrink: 0 }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="О ком напишем книгу? Например: о детстве бабушки или нашей свадьбе..."
            style={{
              flex: 1,
              border: "none",
              background: "transparent",
              outline: "none",
              fontSize: "16px",
              color: "#18181b",
              minWidth: 0,
            }}
          />
          <button
            type="button"
            onClick={() => openDirectChat(query)}
            title="Прикрепить старое фото или заметки"
            style={{
              border: "none",
              background: "rgba(24, 24, 27, 0.06)",
              borderRadius: "50%",
              width: "38px",
              height: "38px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#18181b",
              flexShrink: 0,
            }}
          >
            <Paperclip size={18} />
          </button>
          <button
            type="button"
            onClick={() => openRoute("/app/voice")}
            title="Озвучить готовую главу"
            style={{
              border: "none",
              background: "rgba(124, 58, 237, 0.12)",
              borderRadius: "50%",
              width: "38px",
              height: "38px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              color: "#6d28d9",
              flexShrink: 0,
            }}
          >
            <AudioLines size={18} />
          </button>
          <button
            type="submit"
            title="Начать интервью"
            style={{
              border: "none",
              background: "#18181b",
              color: "#ffffff",
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <ArrowUp size={19} />
          </button>
        </form>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "10px",
            marginBottom: "36px",
          }}
        >
          {bookTemplates.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  item.type === "route" && item.path
                    ? openRoute(item.path)
                    : openDirectChat(item.prompt ?? "")
                }
                className="mir-glass-card"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "11px 18px",
                  borderRadius: "999px",
                  cursor: "pointer",
                  border: "1px solid rgba(24, 24, 27, 0.1)",
                  fontSize: "14.5px",
                  fontWeight: 500,
                }}
              >
                <Icon size={17} />
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>

        <div
          className="mir-glass-card"
          style={{
            maxWidth: "620px",
            padding: "16px 20px",
            borderRadius: "20px",
            border: "1px solid rgba(24, 24, 27, 0.08)",
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
            textAlign: "left",
            fontSize: "13.5px",
            lineHeight: 1.5,
            opacity: 0.85,
          }}
        >
          <Lock size={18} style={{ flexShrink: 0, marginTop: "2px", color: "#6d28d9" }} />
          <div>
            <strong>Полная приватность и безопасность:</strong> ваши семейные истории хранятся в закрытом личном пространстве, не публикуются и не используются для обучения нейросетей. Вы можете скачать свою книгу и удалить данные в любой момент.
          </div>
        </div>
      </main>
    </div>
  );
}
