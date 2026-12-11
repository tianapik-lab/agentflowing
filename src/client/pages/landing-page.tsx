import {
  ArrowRight,
  ArrowUp,
  AudioLines,
  Baby,
  BookOpen,
  Crown,
  Heart,
  Lock,
  LogOut,
  Mic,
  Music,
  Search,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../auth-client";
import { LanguageSwitcher } from "../components/language-switcher";

const catalogCards = [
  {
    id: "parents",
    type: "chat",
    prompt: "Хочу создать книгу воспоминаний о родителях и бабушке. Задай мне первый вопрос.",
    icon: BookOpen,
    title: "Книга о родителях",
    subtitle: "Детство, молодость, рецепты и мудрые советы старших",
  },
  {
    id: "love",
    type: "chat",
    prompt: "Хочу написать книгу «История нашей любви» в подарок. Задай первый вопрос.",
    icon: Heart,
    title: "История любви",
    subtitle: "Подарок на годовщину или свадьбу от первой встречи",
  },
  {
    id: "baby",
    type: "chat",
    prompt: "Хочу вести тёплый дневник малыша. Задай первый вопрос.",
    icon: Baby,
    title: "Дневник малыша",
    subtitle: "Первые слова, смешные привычки и письма в будущее",
  },
  {
    id: "voice-chat",
    type: "chat",
    prompt: "Давай проведём живое голосовое интервью для моей книги. Задай первый тёплый вопрос.",
    icon: AudioLines,
    title: "Живая беседа",
    subtitle: "Рассказывайте истории вслух, как за чашкой чая",
  },
  {
    id: "audiobook",
    type: "route",
    path: "/app/voice",
    icon: Mic,
    title: "Аудиокнига",
    subtitle: "Озвучка готовых глав приятным голосом для родных",
  },
  {
    id: "song",
    type: "chat",
    prompt: "Помоги написать душевную песню в подарок о нашей семье. Задай первый вопрос.",
    icon: Music,
    title: "Песня о семье",
    subtitle: "Трогательные стихи для песни к юбилею или празднику",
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
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#1f1916", color: "#f7f4ef" }}>
      <section
        style={{
          background: "linear-gradient(165deg, #fbf9f5 0%, #f2ece1 55%, #e7decb 100%)",
          color: "#3b2f2a",
          paddingBottom: "56px",
          borderBottom: "1px solid rgba(59, 47, 42, 0.12)",
        }}
      >
        <header
          className="shell-width"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            paddingTop: "14px",
          }}
        >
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
              <button
                type="button"
                onClick={() => void handleSignOut()}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "7px 14px", borderRadius: "999px", border: "1px solid rgba(59,47,42,0.2)", background: "rgba(255,255,255,0.7)", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}
              >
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

        <div className="shell-width" style={{ maxWidth: "740px", margin: "0 auto", paddingTop: "36px", textAlign: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#8c6a43", marginBottom: "12px" }}>
            <Sparkles size={13} /> УМНЫЙ БЛОКНОТ-ИНТЕРВЬЮЕР И АУДИОКНИГИ
          </span>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.1rem)", fontWeight: 800, lineHeight: 1.12, margin: "0 0 14px", color: "#2c221e" }}>
            Семейная книга воспоминаний
          </h1>
          <p style={{ fontSize: "15.5px", lineHeight: 1.55, color: "#635248", maxWidth: "560px", margin: "0 auto 24px" }}>
            Рассказывайте истории о близких в простой беседе или голосом. Помощник бережно соберёт их в душевную книгу для печати и озвучит тёплым голосом.
          </p>

          <button
            type="button"
            onClick={() => openDirectChat("Привет! Помоги мне начать нашу семейную книгу воспоминаний. Задай первый вопрос.")}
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
            <span>Начать бесплатно</span>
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
              placeholder="О ком напишем главу? Например: о детстве бабушки..."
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
      <main className="shell-width" style={{ padding: "48px 0 60px", flex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <span style={{ fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", color: "#d4af7a", fontWeight: 700 }}>
            ВЫБЕРИТЕ ФОРМАТ ВАШЕЙ ИСТОРИИ
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "14px",
            marginBottom: "44px",
          }}
        >
          {catalogCards.map((item) => {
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
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  gap: "12px",
                  padding: "26px 16px",
                  borderRadius: "14px",
                  background: "#28211d",
                  border: "1px solid rgba(212, 175, 122, 0.2)",
                  color: "#f7f4ef",
                  cursor: "pointer",
                  minHeight: "165px",
                }}
              >
                <div style={{ color: "#d4af7a", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={34} strokeWidth={1.4} />
                </div>
                <div>
                  <div style={{ fontSize: "14.5px", fontWeight: 700, color: "#f7f4ef", marginBottom: "4px" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: "12px", lineHeight: 1.4, color: "#b5a69b" }}>
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "16px",
            marginBottom: "40px",
          }}
        >
          <div style={{ padding: "20px", borderRadius: "14px", background: "#28211d", border: "1px solid rgba(212, 175, 122, 0.16)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#d4af7a", fontWeight: 700, fontSize: "14.5px", marginBottom: "8px" }}>
              <Lock size={16} />
              <span>Бережная приватность</span>
            </div>
            <p style={{ margin: 0, fontSize: "13px", lineHeight: 1.55, color: "#c7b9ae" }}>
              Ваши семейные истории принадлежат только вам. Мы не читаем дневники, не публикуем тексты и не обучаем на них нейросети. Вы можете скачать книгу и удалить данные в один клик.
            </p>
          </div>

          <div style={{ padding: "20px", borderRadius: "14px", background: "#28211d", border: "1px solid rgba(212, 175, 122, 0.16)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#d4af7a", fontWeight: 700, fontSize: "14.5px", marginBottom: "8px" }}>
              <Heart size={16} />
              <span>О проекте «Книга Семьи»</span>
            </div>
            <p style={{ margin: 0, fontSize: "13px", lineHeight: 1.55, color: "#c7b9ae" }}>
              Мы создали этот умный блокнот-интервьюер, чтобы тёплые воспоминания о родителях, бабушках и семейных традициях не терялись, а оставались с детьми и внуками навсегда.
            </p>
          </div>
        </div>
      </main>

      <footer style={{ borderTop: "1px solid rgba(212, 175, 122, 0.15)", padding: "24px 0", fontSize: "12px", color: "#9c8d82" }}>
        <div className="shell-width" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
          <div>© {new Date().getFullYear()} Книга Семьи • Сервис создания семейных книг и аудиовоспоминаний</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
            <Link to="/pricing" style={{ color: "#d4af7a" }}>Тарифы и оплата</Link>
            <Link to="/terms" style={{ color: "#b5a69b" }}>Договор-оферта</Link>
            <Link to="/privacy" style={{ color: "#b5a69b" }}>Политика конфиденциальности</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
