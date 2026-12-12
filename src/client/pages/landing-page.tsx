import {
  ArrowRight,
  ArrowUp,
  AudioLines,
  BookOpen,
  Camera,
  Crown,
  Film,
  Heart,
  Home,
  Lock,
  LogOut,
  Mic,
  Search,
  Smile,
  Sparkles,
  User,
  UserPlus,
  Utensils,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../auth-client";
import { LanguageSwitcher } from "../components/language-switcher";

const memoryTopics = [
  {
    id: "childhood",
    prompt: "Давай начнём главу «Детство и дом» для моей Книги памяти. Задай мне первый тёплый вопрос о запахах детства, родном доме или играх во дворе.",
    icon: Home,
    title: "Детство и дом",
    subtitle: "Запах бабушкиных пирогов, родной двор, любимые игры и первые воспоминания",
  },
  {
    id: "love",
    prompt: "Давай запишем главу «Юность и любовь» для нашей Книги памяти. Спроси меня, как познакомились родители или бабушка с дедушкой.",
    icon: Heart,
    title: "Юность и любовь",
    subtitle: "История знакомства родителей, первое свидание и песни, которые играли тогда",
  },
  {
    id: "stories",
    prompt: "Давай запишем главу «Смешные и важные случаи». Задай вопрос о самой весёлой семейной истории, которую всегда вспоминают за столом.",
    icon: Smile,
    title: "Смешные и важные случаи",
    subtitle: "Истории, над которыми смеются за праздничным столом, и моменты гордости",
  },
  {
    id: "traditions",
    prompt: "Давай запишем главу «Семья и традиции». Спроси о нашем фирменном семейном рецепте или главном совете детям и внукам.",
    icon: Utensils,
    title: "Семья и традиции",
    subtitle: "Фирменные семейные рецепты, праздники и мудрые советы будущим поколениям",
  },
];

const extraTools = [
  {
    id: "voice-clone",
    type: "route",
    path: "/app/voice",
    icon: Mic,
    title: "Озвучка своим голосом",
    subtitle: "Запишите образец голоса и озвучьте главы или поздравление для скачивания",
  },
  {
    id: "photo-alive",
    type: "route",
    path: "/app/photo",
    icon: Camera,
    title: "Оживление старых фото",
    subtitle: "Загрузите семейные снимки в редактор, оживите их и скачайте в телефон",
  },
  {
    id: "live-tea",
    type: "chat",
    prompt: "Давай проведём живую голосовую беседу за чашкой чая для моей Книги памяти. Задай первый вопрос.",
    icon: AudioLines,
    title: "Живая беседа без рук",
    subtitle: "Положите телефон на стол и просто рассказывайте истории вслух",
  },
  {
    id: "editor",
    type: "route",
    path: "/app/voice",
    icon: Film,
    title: "Материалы для презентации",
    subtitle: "Скачайте готовые живые фото и аудиодорожки для памятного слайд-шоу",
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
    openDirectChat(query || "Привет! Помоги мне начать нашу Книгу памяти. Задай первый тёплый вопрос.");
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    navigate("/");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(180deg, #f4f9fd 0%, #eef6fc 50%, #e5e8fb 100%)",
        color: "#111827",
      }}
    >
      <header className="shell-width" style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "14px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: "8px" }}>
          <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "17px", color: "#111827", whiteSpace: "nowrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "34px", height: "34px", borderRadius: "50%", background: "#172554", color: "#ffffff" }}>
              <BookOpen size={17} />
            </span>
            <span>Книга Семьи</span>
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Link to="/pricing" style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "13px", fontWeight: 600, color: "#1e3a8a", whiteSpace: "nowrap" }}>
              <Crown size={14} /> Тарифы
            </Link>
            <LanguageSwitcher />
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", width: "100%", gap: "8px" }}>
          {isLoggedIn ? (
            <>
              <Link to="/app" style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "7px 14px", borderRadius: "999px", background: "#172554", color: "#ffffff", fontSize: "13px", fontWeight: 600 }}>
                <User size={14} /> Кабинет
              </Link>
              <button type="button" onClick={() => void handleSignOut()} style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "7px 14px", borderRadius: "999px", border: "1px solid rgba(23,37,84,0.15)", background: "rgba(255,255,255,0.85)", fontSize: "13px", fontWeight: 600, cursor: "pointer", color: "#111827" }}>
                <LogOut size={14} /> Выйти
              </button>
            </>
          ) : (
            <>
              <Link to="/sign-in" style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "7px 14px", borderRadius: "999px", border: "1px solid rgba(23,37,84,0.15)", background: "rgba(255,255,255,0.85)", fontSize: "13px", fontWeight: 600, color: "#111827" }}>
                <User size={14} /> Вход
              </Link>
              <Link to="/sign-up" style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "7px 15px", borderRadius: "999px", background: "#172554", color: "#ffffff", fontSize: "13px", fontWeight: 600 }}>
                <UserPlus size={14} /> Регистрация
              </Link>
            </>
          )}
        </div>
      </header>
      <section className="shell-width" style={{ maxWidth: "740px", margin: "0 auto", paddingTop: "32px", paddingBottom: "44px", textAlign: "center" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#2563eb", marginBottom: "12px" }}>
          <Sparkles size={13} /> ДУШЕВНАЯ БЕСЕДА ЗА ЧАШКОЙ ЧАЯ
        </span>
        <h1 style={{ fontSize: "clamp(1.9rem, 4.8vw, 2.95rem)", fontWeight: 800, lineHeight: 1.14, margin: "0 0 14px", color: "#0f172a" }}>
          Книга памяти вашей семьи
        </h1>
        <p style={{ fontSize: "15.5px", lineHeight: 1.58, color: "#475569", maxWidth: "580px", margin: "0 auto 24px" }}>
          Голоса уходят, фотографии выцветают. Поговорите с умным биографом по одному вопросу за раз — он превратит ваши тёплые воспоминания в красивую книгу и аудиокнигу.
        </p>

        <button
          type="button"
          onClick={() => openDirectChat("Привет! Помоги мне начать нашу Книгу памяти. Задай первый тёплый вопрос.")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "14px 30px",
            borderRadius: "999px",
            border: "none",
            background: "#172554",
            color: "#ffffff",
            fontSize: "15px",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 10px 25px rgba(23, 37, 84, 0.22)",
            marginBottom: "24px",
          }}
        >
          <span>Создать первую главу бесплатно</span>
          <ArrowRight size={17} />
        </button>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "#ffffff",
            border: "1px solid rgba(30, 58, 138, 0.12)",
            borderRadius: "24px",
            padding: "10px 12px 10px 16px",
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
            maxWidth: "620px",
            margin: "0 auto",
          }}
        >
          <Search size={18} style={{ color: "#3b82f6", flexShrink: 0 }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="О чём расскажете сегодня? Например: о бабушкиных пирогах..."
            style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: "15px", color: "#111827", minWidth: 0 }}
          />
          <button
            type="submit"
            style={{ border: "none", background: "#172554", color: "#ffffff", borderRadius: "50%", width: "36px", height: "36px", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
          >
            <ArrowUp size={18} />
          </button>
        </form>
      </section>

      <main className="shell-width" style={{ padding: "8px 0 60px", flex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <span style={{ fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", color: "#1e3a8a", fontWeight: 700 }}>
            4 ТЕМЫ ДЛЯ ВАШЕЙ КНИГИ ПАМЯТИ
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "14px",
            marginBottom: "44px",
          }}
        >
          {memoryTopics.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openDirectChat(item.prompt)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  gap: "12px",
                  padding: "24px 18px",
                  borderRadius: "20px",
                  background: "rgba(255, 255, 255, 0.88)",
                  border: "1px solid rgba(30, 58, 138, 0.1)",
                  boxShadow: "0 6px 20px rgba(30, 58, 138, 0.05)",
                  color: "#111827",
                  cursor: "pointer",
                  minHeight: "165px",
                }}
              >
                <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#eff6ff", color: "#1d4ed8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={24} strokeWidth={1.8} />
                </div>
                <div>
                  <div style={{ fontSize: "15.5px", fontWeight: 700, color: "#0f172a", marginBottom: "5px" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: "12.5px", lineHeight: 1.45, color: "#475569" }}>
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ textAlign: "center", marginBottom: "18px" }}>
          <span style={{ fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", color: "#475569", fontWeight: 700 }}>
            ДОПОЛНИТЕЛЬНО ПО ЖЕЛАНИЮ
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "12px",
            marginBottom: "40px",
          }}
        >
          {extraTools.map((item) => {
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
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  textAlign: "left",
                  gap: "12px",
                  padding: "18px 16px",
                  borderRadius: "18px",
                  background: "rgba(255, 255, 255, 0.72)",
                  border: "1px solid rgba(30, 58, 138, 0.08)",
                  color: "#111827",
                  cursor: "pointer",
                }}
              >
                <div style={{ color: "#2563eb", flexShrink: 0, marginTop: "2px" }}>
                  <Icon size={21} strokeWidth={1.8} />
                </div>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a", marginBottom: "4px" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: "12px", lineHeight: 1.4, color: "#475569" }}>
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ padding: "20px", borderRadius: "18px", background: "rgba(255, 255, 255, 0.85)", border: "1px solid rgba(30, 58, 138, 0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#1e3a8a", fontWeight: 700, fontSize: "14.5px", marginBottom: "8px" }}>
            <Lock size={16} />
            <span>Бережная приватность ваших воспоминаний</span>
          </div>
          <p style={{ margin: 0, fontSize: "13px", lineHeight: 1.55, color: "#475569" }}>
            Семейные истории принадлежат только вам. Мы не читаем дневники, не публикуем тексты и не обучаем на них нейросети. Вы можете скачать книгу, живые фото и аудиофайлы в один клик.
          </p>
        </div>
      </main>

      <footer style={{ borderTop: "1px solid rgba(30, 58, 138, 0.1)", padding: "24px 0", fontSize: "12px", color: "#475569", background: "rgba(255, 255, 255, 0.5)" }}>
        <div className="shell-width" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
          <div>© {new Date().getFullYear()} Книга Семьи • Сервис создания Книги памяти и живых воспоминаний</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
            <Link to="/pricing" style={{ color: "#1e3a8a", fontWeight: 600 }}>Тарифы</Link>
            <Link to="/terms" style={{ color: "#475569" }}>Договор-оферта</Link>
            <Link to="/privacy" style={{ color: "#475569" }}>Политика конфиденциальности</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
