import {
  ArrowUp,
  AudioLines,
  Camera,
  Crown,
  Mic,
  Paperclip,
  Search,
  Sparkles,
  User,
  UserPlus,
  Video,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../auth-client";
import { LanguageSwitcher } from "../components/language-switcher";

const studios = [
  { id: "photo", icon: Camera, title: "ИИ Фото и Картинки", prompt: "Создай изображение или обработай фото: " },
  { id: "video", icon: Video, title: "ИИ Видео", prompt: "Создай видеоролик на тему: " },
  { id: "voice", icon: Mic, title: "ИИ Озвучка", prompt: "Озвучь этот текст живым голосом: " },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const [query, setQuery] = useState("");
  const isLoggedIn = Boolean(session?.user);

  const openChatWithQuery = (text: string) => {
    const clean = text.trim();
    const target = clean ? `/app?q=${encodeURIComponent(clean)}` : "/app";
    if (isLoggedIn) {
      navigate(target);
    } else {
      navigate(`/sign-up?redirect=${encodeURIComponent(target)}`);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    openChatWithQuery(query);
  };

  return (
    <div className="ai-mir-page">
      <div className="mir-ambient-glow glow-top-right" />
      <div className="mir-ambient-glow glow-bottom-left" />

      <header className="mir-header shell-width">
        <Link to="/" className="mir-brand">
          <span className="mir-logo-icon">
            <Sparkles size={20} fill="currentColor" />
          </span>
          <span className="mir-brand-name">AI Мир</span>
        </Link>

        <div className="mir-header-right" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Link to="/pricing" className="mir-nav-link" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <Crown size={15} /> Тарифы
          </Link>
          <LanguageSwitcher />
          {isLoggedIn ? (
            <Link to="/app" className="mir-primary-btn" style={{ padding: "9px 16px", fontSize: "14px" }}>
              Открыть чат
            </Link>
          ) : (
            <>
              <Link to="/sign-in" className="mir-login-pill">
                <User size={15} /> Вход
              </Link>
              <Link to="/sign-up" className="mir-primary-btn" style={{ padding: "9px 16px", fontSize: "14px" }}>
                <UserPlus size={15} /> Регистрация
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
          padding: "84px 16px 90px",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <span className="eyebrow" style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "14px" }}>
          <Sparkles size={14} /> AI МИР • УМНЫЙ ПОМОЩНИК
        </span>
        <h1 style={{ fontSize: "clamp(2.1rem, 5vw, 3.2rem)", lineHeight: 1.12, margin: "0 0 28px" }}>
          Чем помочь вам сегодня?
        </h1>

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
            placeholder="Спросите о чём угодно, переведите, напишите текст или разберите файл..."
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
            onClick={() => openChatWithQuery(query)}
            title="Прикрепить фото или файл"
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
            onClick={() => openChatWithQuery("Голосовой помощник: ")}
            title="Голосовой помощник (Pro)"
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
            title="Отправить"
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
          }}
        >
          {studios.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openChatWithQuery(item.prompt)}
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
      </main>
    </div>
  );
}
