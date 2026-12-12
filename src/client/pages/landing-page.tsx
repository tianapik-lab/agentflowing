import {
  ArrowUp,
  AudioLines,
  BookOpen,
  Camera,
  ImagePlus,
  LogIn,
  Menu,
  Mic,
  Plus,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useWorkspace } from "../workspace";

const quickStarters = [
  "Вспомним тёплую историю из детства",
  "Запишем рассказ о родителях или бабушке",
  "Помоги собрать книгу воспоминаний в подарок",
];

export function LandingPage() {
  const navigate = useNavigate();
  const { user, loading } = useWorkspace();

  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [plusMenuOpen, setPlusMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      navigate("/app/new", { replace: true });
    }
  }, [loading, navigate, user]);

  const goToChat = (text: string, autoVoice = false) => {
    const clean = text.trim();
    const params = new URLSearchParams();
    if (clean) params.set("q", clean);
    if (autoVoice) params.set("voice", "1");
    const target = params.toString() ? `/app/new?${params.toString()}` : "/app/new";
    navigate(`/sign-in?redirect=${encodeURIComponent(target)}`);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    goToChat(query);
  };

  if (loading || user) {
    return (
      <div
        className="route-state fullscreen"
        style={{ background: "linear-gradient(180deg, #eff8ff 0%, #f5f3ff 100%)", color: "#1e293b" }}
      >
        <span className="route-loader" />
        <strong>Открываем помощника…</strong>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #e8f4ff 0%, #f3efff 52%, #ffffff 100%)",
        color: "#111827",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      {/* Выезжающее боковое меню (Личный кабинет и описание) */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.35)",
            backdropFilter: "blur(3px)",
            zIndex: 50,
            display: "flex",
          }}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "84%",
              maxWidth: "330px",
              height: "100%",
              background: "#ffffff",
              padding: "20px 18px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "8px 0 30px rgba(15, 23, 42, 0.12)",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "22px",
                }}
              >
                <span style={{ fontSize: "17px", fontWeight: 700, color: "#1e293b" }}>
                  Личный кабинет
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    border: "none",
                    background: "#f1f5f9",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              <div
                style={{
                  background: "linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%)",
                  borderRadius: "18px",
                  padding: "16px",
                  marginBottom: "18px",
                }}
              >
                <p style={{ margin: "0 0 12px", fontSize: "14px", color: "#334155", lineHeight: 1.5 }}>
                  Войдите, чтобы ваши истории, диалоги и готовые книги сохранялись в личном кабинете.
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <Link
                    to="/sign-in"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      background: "#172554",
                      color: "#ffffff",
                      padding: "11px 14px",
                      borderRadius: "12px",
                      textDecoration: "none",
                      fontSize: "14px",
                      fontWeight: 600,
                    }}
                  >
                    <LogIn size={16} /> Войти в кабинет
                  </Link>
                  <Link
                    to="/sign-up"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      background: "#ffffff",
                      color: "#1e293b",
                      border: "1px solid #cbd5e1",
                      padding: "10px 14px",
                      borderRadius: "12px",
                      textDecoration: "none",
                      fontSize: "14px",
                      fontWeight: 600,
                    }}
                  >
                    <UserPlus size={16} /> Создать аккаунт
                  </Link>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setAboutOpen(true);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px",
                    borderRadius: "12px",
                    border: "none",
                    background: "transparent",
                    color: "#1e293b",
                    fontSize: "15px",
                    fontWeight: 500,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <BookOpen size={18} color="#3b82f6" /> Что умеет помощник
                </button>
                <Link
                  to="/pricing"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px",
                    borderRadius: "12px",
                    color: "#1e293b",
                    textDecoration: "none",
                    fontSize: "15px",
                    fontWeight: 500,
                  }}
                >
                  <Sparkles size={18} color="#8b5cf6" /> Тарифы и возможности
                </Link>
              </div>
            </div>

            <p style={{ margin: 0, fontSize: "12px", color: "#94a3b8" }}>
              Бережная приватность ваших историй
            </p>
          </aside>
        </div>
      )}

      {/* Отдельное компактное окно с описанием возможностей (по запросу из меню) */}
      {aboutOpen && (
        <div
          onClick={() => setAboutOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.4)",
            backdropFilter: "blur(3px)",
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#ffffff",
              borderRadius: "24px",
              padding: "22px",
              maxWidth: "420px",
              width: "100%",
              boxShadow: "0 20px 40px rgba(15, 23, 42, 0.15)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <strong style={{ fontSize: "18px", color: "#111827" }}>Что умеет помощник</strong>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  border: "none",
                  background: "#f1f5f9",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "14.5px", color: "#334155", lineHeight: 1.5 }}>
              <p style={{ margin: 0 }}>
                • <strong>Живой голосовой собеседник:</strong> включите режим разговора, положите телефон рядом и просто рассказывайте истории из жизни — помощник сам задаст тёплые вопросы.
              </p>
              <p style={{ margin: 0 }}>
                • <strong>Сборка книги на лету:</strong> ваши рассказы и загруженные семейные фото автоматически превращаются в красивые главы книги.
              </p>
              <p style={{ margin: 0 }}>
                • <strong>Сборка книги на лету:</strong> ваши рассказы и загруженные семейные фото автоматически превращаются в красивые главы книги.
              </p>
              <p style={{ margin: 0 }}>
                • <strong>Сохранение и печать:</strong> готовую книгу в подарок можно в один клик сохранить в PDF или распечатать из личного кабинета.
              </p>
            </div>
          </div>
        </div>
      )}

      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px" }}>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          title="Меню и личный кабинет"
          style={{ width: "42px", height: "42px", borderRadius: "50%", border: "none", background: "rgba(255, 255, 255, 0.85)", boxShadow: "0 2px 10px rgba(30, 58, 138, 0.08)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#18181b", cursor: "pointer" }}
        >
          <Menu size={20} />
        </button>

        <button
          type="button"
          onClick={() => goToChat("")}
          title="Новый диалог"
          style={{ width: "42px", height: "42px", borderRadius: "50%", border: "none", background: "rgba(255, 255, 255, 0.85)", boxShadow: "0 2px 10px rgba(30, 58, 138, 0.08)", display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#18181b", cursor: "pointer" }}
        >
          <Plus size={20} />
        </button>
      </header>

      <main style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: "700px", width: "100%", margin: "0 auto", padding: "12px 18px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: "26px" }}>
          <h1 style={{ margin: "0 0 8px", fontSize: "clamp(1.55rem, 4.5vw, 2.1rem)", fontWeight: 700, color: "#111827", letterSpacing: "-0.02em" }}>
            Привет! Рад тебя слышать
          </h1>
          <p style={{ margin: 0, fontSize: "15px", color: "#4b5563" }}>
            Расскажи историю голосом или напиши — я бережно соберу её в книгу
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "22px" }}>
          {quickStarters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => goToChat(item)}
              style={{ background: "rgba(255, 255, 255, 0.78)", border: "1px solid rgba(255, 255, 255, 0.95)", borderRadius: "16px", padding: "13px 16px", textAlign: "left", fontSize: "14.5px", color: "#1f2937", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 2px 8px rgba(30, 58, 138, 0.04)" }}
            >
              <span>{item}</span>
              <Sparkles size={15} color="#6366f1" />
            </button>
          ))}
        </div>

        <div style={{ position: "relative" }}>
          {plusMenuOpen && (
            <div style={{ background: "#ffffff", borderRadius: "20px", padding: "14px", marginBottom: "10px", boxShadow: "0 10px 30px rgba(15, 23, 42, 0.12)", display: "flex", gap: "12px", justifyContent: "space-around" }}>
              <button
                type="button"
                onClick={() => goToChat("Хочу добавить фото в книгу")}
                style={{ border: "none", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", fontSize: "12.5px", color: "#1f2937", cursor: "pointer" }}
              >
                <span style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#eff6ff", color: "#2563eb", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <ImagePlus size={20} />
                </span>
                <span>Галерея</span>
              </button>
              <button
                type="button"
                onClick={() => goToChat("Хочу сделать фото для книги")}
                style={{ border: "none", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", fontSize: "12.5px", color: "#1f2937", cursor: "pointer" }}
              >
                <span style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#f5f3ff", color: "#7c3aed", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <Camera size={20} />
                </span>
                <span>Камера</span>
              </button>
              <button
                type="button"
                onClick={() => goToChat("Открой мою книгу для записи")}
                style={{ border: "none", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", fontSize: "12.5px", color: "#1f2937", cursor: "pointer" }}
              >
                <span style={{ width: "44px", height: "44px", borderRadius: "14px", background: "#ecfdf5", color: "#059669", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <BookOpen size={20} />
                </span>
                <span>Книга</span>
              </button>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{ background: "#ffffff", borderRadius: "26px", padding: "12px 14px", boxShadow: "0 8px 28px rgba(30, 58, 138, 0.1)", display: "flex", flexDirection: "column", gap: "12px" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <button
                type="button"
                onClick={() => setPlusMenuOpen((prev) => !prev)}
                title="Добавить фото или открыть книгу"
                style={{ border: "none", background: "transparent", color: "#4b5563", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: "4px" }}
              >
                <Plus size={22} />
              </button>

              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Спросите или расскажите историю..."
                style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: "16px", color: "#111827", minWidth: 0 }}
              />

              <button
                type="button"
                onClick={() => goToChat(query, true)}
                title="Надиктовать голосом"
                style={{ border: "none", background: "transparent", color: "#4b5563", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: "4px" }}
              >
                <Mic size={21} />
              </button>

              <button
                type="submit"
                title="Отправить"
                style={{ width: "36px", height: "36px", borderRadius: "50%", border: "none", background: "#172554", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
              >
                <ArrowUp size={18} />
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "4px", borderTop: "1px solid #f1f5f9" }}>
              <button
                type="button"
                onClick={() => { setMenuOpen(true); setAboutOpen(true); }}
                style={{ border: "none", background: "transparent", fontSize: "12.5px", color: "#64748b", cursor: "pointer", padding: 0 }}
              >
                Как создать книгу в подарок →
              </button>

              <button
                type="button"
                onClick={() => goToChat("", true)}
                style={{ display: "inline-flex", alignItems: "center", gap: "8px", border: "none", background: "transparent", cursor: "pointer", padding: 0 }}
              >
                <span style={{ fontSize: "12px", fontWeight: 600, color: "#1e293b", textAlign: "right", lineHeight: 1.2 }}>
                  Общаться<br />голосом
                </span>
                <span style={{ width: "40px", height: "40px", borderRadius: "50%", background: "#172554", color: "#ffffff", display: "inline-flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(23, 37, 84, 0.25)" }}>
                  <AudioLines size={19} />
                </span>
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
