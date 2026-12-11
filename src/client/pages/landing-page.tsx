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
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#1f1916", color: "#f7f4ef" }}>
      <section
        style={{
          background: "linear-gradient(165deg, #fbf9f5 0%, #f2ece1 55%, #e7decb 100%)",
          color: "#3b2f2a",
          paddingBottom: "52px",
          borderBottom: "1px solid rgba(59, 47, 42, 0.12)",
        }}
      >
        <header className="shell-width" style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: "8px" }}>
            <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "17px", color: "#3b2f2a", whiteSpace: "nowrap" }}>
              <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "32px", height: "32px", borderRadius: "10px", background: "#3b2f2a", color: "#e5c185" }}>
                <BookOpen size={17} />
              </span>
              <span>Книга Семьи</span>
            </Link>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Link to="/pricing" style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "13px", fontWeight: 600, color: "#5c493e", whiteSpace: "nowrap" }}>
                <Crown size={14} /> Тарифы
              </Link>
              <LanguageSwitcher />
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", width: "100%", gap: "8px" }}>
            {isLoggedIn ? (
              <button type="button" onClick={() => void handleSignOut()} style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "7px 14px", borderRadius: "999px", border: "1px solid rgba(59,47,42,0.2)", background: "rgba(255,255,255,0.7)", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
                <LogOut size={14} /> Выйти
              </button>
            ) : (
              <>
                <Link to="/sign-in" style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "7px 14px", borderRadius: "999px", border: "1px solid rgba(59,47,42,0.2)", background: "rgba(255,255,255,0.7)", fontSize: "13px", fontWeight: 600 }}>
                  <User size={14} /> Вход
                </Link>
                <Link to="/sign-up" style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "7px 15px", borderRadius: "999px", background: "#3b2f2a", color: "#fbf9f5", fontSize: "13px", fontWeight: 600 }}>
                  <UserPlus size={14} /> Регистрация
                </Link>
              </>
            )}
          </div>
        </header>
        <div className="shell-width" style={{ maxWidth: "740px", margin: "0 auto", paddingTop: "32px", textAlign: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#8c6a43", marginBottom: "12px" }}>
            <Sparkles size={13} /> ДУШЕВНАЯ БЕСЕДА ЗА ЧАШКОЙ ЧАЯ
          </span>
          <h1 style={{ fontSize: "clamp(1.9rem, 4.8vw, 2.95rem)", fontWeight: 800, lineHeight: 1.14, margin: "0 0 14px", color: "#2c221e" }}>
            Книга памяти вашей семьи
          </h1>
          <p style={{ fontSize: "15.5px", lineHeight: 1.58, color: "#635248", maxWidth: "580px", margin: "0 auto 24px" }}>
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
              borderRadius: "10px",
              border: "none",
              background: "#e5c185",
              color: "#2c221e",
              fontSize: "15px",
              fontWeight: 750,
              cursor: "pointer",
              boxShadow: "0 10px 25px rgba(156, 122, 84, 0.28)",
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
              border: "1px solid rgba(59, 47, 42, 0.16)",
              borderRadius: "16px",
              padding: "10px 12px 10px 16px",
              boxShadow: "0 12px 30px rgba(59, 47, 42, 0.08)",
              maxWidth: "620px",
              margin: "0 auto",
            }}
          >
            <Search size={18} style={{ color: "#9c7a54", flexShrink: 0 }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="О чём расскажете сегодня? Например: о бабушкиных пирогах..."
              style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: "15px", color: "#2c221e", minWidth: 0 }}
            />
            <button
              type="submit"
              style={{ border: "none", background: "#3b2f2a", color: "#e5c185", borderRadius: "10px", width: "36px", height: "36px", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
            >
              <ArrowUp size={18} />
            </button>
          </form>
        </div>
      </section>

      <main className="shell-width" style={{ padding: "44px 0 60px", flex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <span style={{ fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", color: "#d4af7a", fontWeight: 700 }}>
            4 ТЕМЫ ДЛЯ ВАШЕЙ КНИГИ ПАМЯТИ
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "14px",
            marginBottom: "48px",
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
                  padding: "26px 18px",
                  borderRadius: "14px",
                  background: "#28211d",
                  border: "1px solid rgba(212, 175, 122, 0.28)",
                  color: "#f7f4ef",
                  cursor: "pointer",
                  minHeight: "170px",
                }}
              >
                <div style={{ color: "#d4af7a", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={34} strokeWidth={1.4} />
                </div>
                <div>
                  <div style={{ fontSize: "15px", fontWeight: 700, color: "#f7f4ef", marginBottom: "5px" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: "12.5px", lineHeight: 1.45, color: "#b5a69b" }}>
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <span style={{ fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", color: "#9c8d82", fontWeight: 700 }}>
            ДОПОЛНИТЕЛЬНО ПО ЖЕЛАНИЮ
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "12px",
            marginBottom: "44px",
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
                  borderRadius: "14px",
                  background: "rgba(40, 33, 29, 0.65)",
                  border: "1px solid rgba(212, 175, 122, 0.14)",
                  color: "#f7f4ef",
                  cursor: "pointer",
                }}
              >
                <div style={{ color: "#d4af7a", flexShrink: 0, marginTop: "2px" }}>
                  <Icon size={22} strokeWidth={1.5} />
                </div>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#f7f4ef", marginBottom: "4px" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: "12px", lineHeight: 1.4, color: "#a8988d" }}>
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ padding: "20px", borderRadius: "14px", background: "#28211d", border: "1px solid rgba(212, 175, 122, 0.16)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#d4af7a", fontWeight: 700, fontSize: "14.5px", marginBottom: "8px" }}>
            <Lock size={16} />
            <span>Бережная приватность ваших воспоминаний</span>
          </div>
          <p style={{ margin: 0, fontSize: "13px", lineHeight: 1.55, color: "#c7b9ae" }}>
            Семейные истории принадлежат только вам. Мы не читаем дневники, не публикуем тексты и не обучаем на них нейросети. Вы можете скачать книгу, живые фото и аудиофайлы в один клик.
          </p>
        </div>
      </main>

      <footer style={{ borderTop: "1px solid rgba(212, 175, 122, 0.15)", padding: "24px 0", fontSize: "12px", color: "#9c8d82" }}>
        <div className="shell-width" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
          <div>© {new Date().getFullYear()} Книга Семьи • Сервис создания Книги памяти и живых воспоминаний</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
            <Link to="/pricing" style={{ color: "#d4af7a" }}>Тарифы</Link>
            <Link to="/terms" style={{ color: "#b5a69b" }}>Договор-оферта</Link>
            <Link to="/privacy" style={{ color: "#b5a69b" }}>Политика конфиденциальности</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
