import {
  ArrowRight,
  AudioLines,
  BookHeart,
  Camera,
  Check,
  ChevronRight,
  ImagePlus,
  Menu,
  Sparkles,
  WandSparkles,
  X,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../auth-client";

const tools = [
  {
    title: "Книга семьи",
    text: "Собирайте дорогие сердцу истории в красивую книгу воспоминаний.",
    icon: BookHeart,
    href: "/app/new?q=" + encodeURIComponent("Помоги создать книгу семьи"),
    tag: "Истории и память",
    tone: "lavender",
  },
  {
    title: "AI-фотостудия",
    text: "Загружайте фотографии и получайте их описание с помощью ИИ.",
    icon: Camera,
    href: "/app/photo",
    tag: "Фото и образы",
    tone: "pink",
  },
  {
    title: "Создание изображений",
    text: "Превращайте идеи и описания в уникальные изображения.",
    icon: ImagePlus,
    href: "/app/image",
    tag: "Воображение без границ",
    tone: "blue",
  },
  {
    title: "Голосовые истории",
    text: "Озвучивайте тексты и создавайте аудиоистории.",
    icon: AudioLines,
    href: "/app/voice",
    tag: "Звук и голос",
    tone: "cyan",
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void authClient
      .getSession()
      .then((res: any) => {
        if (!active) return;
        setUser(res?.data?.user ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openTool = (href: string) =>
    navigate(user ? href : `/sign-in?redirect=${encodeURIComponent(href)}`);

  if (loading)
    return (
      <div className="aim-loading">
        <span />
        Открываем AI Мир…
      </div>
    );

  return (
    <div className="aim-home">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
        .aim-home{--bg:#080b20;--panel:rgba(255,255,255,.075);--line:rgba(205,196,255,.17);min-height:100vh;background:radial-gradient(ellipse at 78% 28%,rgba(103,64,180,.27),transparent 34%),radial-gradient(ellipse at 8% 65%,rgba(38,94,169,.16),transparent 35%),linear-gradient(135deg,#080b20 0%,#11132f 55%,#0a1026 100%);color:#f8f7ff;font-family:Manrope,system-ui,sans-serif;overflow:hidden}
        .aim-home *{box-sizing:border-box}.aim-wrap{width:min(1180px,calc(100% - 56px));margin:auto}
        .aim-header{height:86px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.08)}
        .aim-brand{display:flex;align-items:center;gap:12px;color:#fff;text-decoration:none;font-size:21px;font-weight:800;letter-spacing:-.7px}
        .aim-logo{width:39px;height:39px;border-radius:13px;background:linear-gradient(140deg,#9d7cff,#5b8dff 60%,#f28acb);display:grid;place-items:center;box-shadow:0 0 28px #8a68ff66}
        .aim-nav{display:flex;align-items:center;gap:30px}.aim-nav a{color:#c8c6dc;text-decoration:none;font-size:13px;font-weight:600;transition:.2s}.aim-nav a:hover{color:#fff}
        .aim-actions{display:flex;align-items:center;gap:11px}.aim-btn{border:1px solid rgba(211,202,255,.2);border-radius:13px;padding:12px 18px;color:#fff;text-decoration:none;font:700 13px Manrope;background:rgba(255,255,255,.055);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:9px;transition:transform .2s,border-color .2s}.aim-btn:hover{transform:translateY(-2px);border-color:#ad91ff}.aim-btn.primary{border:0;background:linear-gradient(105deg,#8c69f5,#6487ff 55%,#cb78db);box-shadow:0 8px 30px #8666ef45}
        .aim-mobile-menu{display:none}
        .aim-hero{min-height:570px;display:grid;grid-template-columns:1fr 1.04fr;align-items:center;gap:34px;padding:62px 0 52px}
        .aim-kicker{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(181,157,255,.25);background:rgba(154,125,255,.09);padding:8px 13px;border-radius:30px;color:#d6c9ff;font-size:11px;font-weight:700;letter-spacing:.7px;text-transform:uppercase}
        .aim-title{font-size:clamp(44px,5.4vw,70px);line-height:1.06;letter-spacing:-3.5px;margin:23px 0 20px;font-weight:800}.aim-title span{background:linear-gradient(95deg,#c5aaff,#91b7ff 52%,#f2a7d8);-webkit-background-clip:text;background-clip:text;color:transparent}
        .aim-lead{max-width:490px;color:#b9bad0;font-size:16px;line-height:1.85;margin:0 0 29px}.aim-hero-buttons{display:flex;gap:12px;flex-wrap:wrap}.aim-note{display:flex;align-items:center;gap:10px;color:#9698b3;font-size:11px;margin-top:25px}.aim-check{width:19px;height:19px;border-radius:50%;display:grid;place-items:center;background:#6c5bbd33;color:#c9b8ff}
        .aim-art{height:440px;position:relative;isolation:isolate}.aim-orbit{position:absolute;width:370px;height:370px;border-radius:50%;top:25px;left:50%;transform:translateX(-50%);background:radial-gradient(circle at 36% 30%,#e8d9ff 0%,#a98bff 8%,#775ce0 22%,#343a88 45%,#171d4c 67%,transparent 70%);filter:drop-shadow(0 0 55px #8b69ff66);box-shadow:inset -20px -24px 45px #070b27,inset 12px 10px 30px #e2d6ff55}
        .aim-orbit:before{content:"";position:absolute;inset:-28px;border:1px solid #bba7ff55;border-radius:50%;transform:rotate(-22deg) scaleY(.37);box-shadow:0 0 25px #9a7bff35}
        .aim-orbit:after{content:"";position:absolute;inset:42px;border-radius:50%;border:1px solid #d8c8ff33;box-shadow:inset 0 0 38px #a48bff26}
        .aim-glow{position:absolute;width:430px;height:160px;left:50%;top:190px;transform:translateX(-50%) rotate(-22deg);border:2px solid #d6b8ff66;border-left-color:transparent;border-right-color:#80b9ff99;border-radius:50%;filter:blur(.4px);box-shadow:0 0 20px #a78bfa88, inset 0 0 22px #a78bfa22}
        .aim-float{position:absolute;z-index:2;background:rgba(22,25,61,.73);border:1px solid rgba(222,213,255,.25);box-shadow:0 18px 50px #03061588,inset 0 1px 0 #ffffff16;backdrop-filter:blur(18px);border-radius:17px;padding:12px;display:flex;align-items:center;gap:11px}
        .aim-float.one{left:0;top:78px}.aim-float.two{right:0;top:245px}.aim-float.three{left:35px;bottom:14px}
        .aim-float-icon{width:39px;height:39px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(145deg,#9778f4,#527edb);color:#fff}.aim-float b{display:block;font-size:11px}.aim-float small{display:block;color:#a9a8c4;font-size:9px;margin-top:4px}
        .aim-orbit-label{position:absolute;z-index:3;left:50%;top:180px;transform:translateX(-50%);text-align:center;width:170px;text-shadow:0 2px 14px #090b25}.aim-orbit-label strong{font-size:20px;letter-spacing:-.8px}.aim-orbit-label small{display:block;color:#d6d0f5;font-size:10px;margin-top:6px}
        .aim-section{padding:45px 0 80px}.aim-section-head{display:flex;align-items:end;justify-content:space-between;gap:20px;margin-bottom:24px}.aim-eyebrow{color:#ad96ff;font-size:10px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase}.aim-section h2{font-size:30px;letter-spacing:-1.2px;margin:9px 0 0}.aim-section-head p{color:#a6a6c0;font-size:12px;max-width:330px;line-height:1.7;margin:0}
        .aim-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px}.aim-card{position:relative;overflow:hidden;text-align:left;min-height:225px;padding:22px;border-radius:20px;border:1px solid var(--line);background:linear-gradient(145deg,rgba(255,255,255,.095),rgba(255,255,255,.025));color:#fff;cursor:pointer;transition:transform .22s,border-color .22s,background .22s}.aim-card:hover{transform:translateY(-5px);border-color:#b39cff77;background:linear-gradient(145deg,rgba(153,126,255,.18),rgba(255,255,255,.04))}.aim-card:after{content:"";position:absolute;width:130px;height:130px;border-radius:50%;right:-65px;bottom:-72px;background:#9876ff;filter:blur(65px);opacity:.22}.aim-card-icon{width:47px;height:47px;border-radius:15px;display:grid;place-items:center;background:linear-gradient(145deg,#8d70ed,#4c75ca);box-shadow:0 8px 24px #7459d444;margin-bottom:23px}.aim-card:nth-child(2) .aim-card-icon{background:linear-gradient(145deg,#d47bbd,#805bd5)}.aim-card:nth-child(3) .aim-card-icon{background:linear-gradient(145deg,#6d9fff,#6a65d9)}.aim-card:nth-child(4) .aim-card-icon{background:linear-gradient(145deg,#59c5d6,#687be8)}.aim-card h3{font-size:16px;margin:0 0 9px}.aim-card p{font-size:11px;line-height:1.7;color:#b1b1cb;margin:0 0 18px}.aim-card-foot{display:flex;align-items:center;justify-content:space-between;color:#c8b8ff;font-size:10px;font-weight:700}
        .aim-bottom{display:flex;align-items:center;justify-content:space-between;gap:25px;padding:25px 28px;margin-bottom:48px;border:1px solid rgba(194,176,255,.18);border-radius:20px;background:linear-gradient(100deg,rgba(117,87,207,.15),rgba(63,109,175,.1));}.aim-bottom strong{font-size:17px}.aim-bottom span{color:#aaaac5;font-size:11px;line-height:1.6}.aim-footer{border-top:1px solid rgba(255,255,255,.08);padding:24px 0 30px;color:#777b9d;font-size:10px;display:flex;justify-content:space-between;gap:15px}
        .aim-loading{min-height:100vh;display:grid;place-content:center;justify-items:center;gap:15px;background:#090c22;color:#fff;font:600 14px Manrope}.aim-loading span{width:28px;height:28px;border:2px solid #8b74e8;border-right-color:transparent;border-radius:50%;animation:aimspin .8s linear infinite}@keyframes aimspin{to{transform:rotate(360deg)}}
        .aim-drawer{display:none}
        @media(max-width:900px){.aim-nav{gap:16px}.aim-nav a{font-size:11px}.aim-hero{grid-template-columns:1fr 1fr;gap:10px}.aim-art{transform:scale(.88);transform-origin:center}.aim-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:650px){.aim-wrap{width:min(100% - 34px,520px)}.aim-header{height:68px}.aim-brand{font-size:18px}.aim-logo{width:35px;height:35px}.aim-nav,.aim-actions .secondary{display:none}.aim-actions .primary{padding:10px 13px;font-size:11px}.aim-mobile-menu{display:inline-flex!important}.aim-hero{display:flex;flex-direction:column;align-items:stretch;gap:0;padding:45px 0 25px;min-height:0}.aim-copy{text-align:center}.aim-kicker{font-size:9px}.aim-title{font-size:43px;letter-spacing:-2.4px;margin:18px 0 14px}.aim-lead{font-size:13px;line-height:1.75;margin:0 auto 22px;max-width:440px}.aim-hero-buttons{justify-content:center}.aim-btn{padding:12px 14px;font-size:11px}.aim-note{justify-content:center;font-size:9px;margin-top:17px}.aim-art{height:300px;width:100%;transform:none;margin-top:12px}.aim-orbit{width:245px;height:245px;top:18px}.aim-glow{width:290px;height:110px;top:105px}.aim-orbit-label{top:112px}.aim-orbit-label strong{font-size:16px}.aim-float{padding:8px;gap:7px;border-radius:13px}.aim-float.one{left:0;top:35px}.aim-float.two{right:0;top:170px}.aim-float.three{left:8px;bottom:0}.aim-float-icon{width:30px;height:30px;border-radius:9px}.aim-float b{font-size:9px}.aim-float small{font-size:8px}.aim-section{padding:35px 0 48px}.aim-section-head{display:block;margin-bottom:18px}.aim-section h2{font-size:25px}.aim-section-head p{margin-top:9px;font-size:11px}.aim-grid{grid-template-columns:1fr;gap:11px}.aim-card{min-height:0;padding:17px;display:grid;grid-template-columns:46px 1fr 20px;column-gap:13px;align-items:center}.aim-card-icon{grid-row:1/3;margin:0;width:43px;height:43px}.aim-card h3{font-size:14px;margin:0 0 4px}.aim-card p{font-size:10px;margin:0}.aim-card-foot{grid-column:2/4;margin-top:9px}.aim-bottom{display:block;padding:19px;margin-bottom:32px}.aim-bottom strong{display:block;font-size:15px;margin-bottom:8px}.aim-footer{font-size:9px;flex-direction:column}.aim-drawer{display:block;position:fixed;inset:0;background:#050719c9;backdrop-filter:blur(8px);z-index:20;padding:16px}.aim-drawer-panel{background:#151936;border:1px solid #ffffff20;border-radius:20px;padding:18px;max-width:420px;margin-left:auto}.aim-drawer-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:15px}.aim-drawer a{display:flex;padding:14px 5px;color:#f5f3ff;text-decoration:none;border-bottom:1px solid #ffffff12;font-size:13px}.aim-drawer button{background:transparent;border:0;color:white;padding:8px}.aim-desktop-only{display:none!important}}
        @media(min-width:651px){.aim-mobile-menu{display:none!important}}
        @media(prefers-reduced-motion:reduce){.aim-home *, .aim-home *:before,.aim-home *:after{animation:none!important;transition:none!important}}
      `}</style>

      <div className="aim-wrap">
        <header className="aim-header">
          <Link to="/" className="aim-brand">
            <span className="aim-logo">
              <Sparkles size={21} />
            </span>
            AI Мир
          </Link>
          <nav className="aim-nav" aria-label="Главное меню">
            <a href="#tools">Возможности</a>
            <a href="#about">О платформе</a>
            <Link to="/pricing">Тарифы</Link>
          </nav>
          <div className="aim-actions">
            {user ? (
              <>
                <Link className="aim-btn secondary" to="/app/new">
                  <UserRound size={15} /> Мой кабинет
                </Link>
                <Link className="aim-btn secondary" to="/app/settings">
                  Настройки
                </Link>
              </>
            ) : (
              <Link className="aim-btn secondary" to="/sign-in">
                Войти
              </Link>
            )}
            <Link className="aim-btn primary" to={user ? "/app/new" : "/sign-up"}>
              {user ? "Начать" : "Регистрация"} <ArrowRight size={15} />
            </Link>
            <button
              className="aim-btn aim-mobile-menu"
              aria-label="Открыть меню"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={18} />
            </button>
          </div>
        </header>

        {menuOpen && (
          <div className="aim-drawer" onClick={() => setMenuOpen(false)}>
            <div className="aim-drawer-panel" onClick={(e) => e.stopPropagation()}>
              <div className="aim-drawer-top">
                <b>Меню AI Мир</b>
                <button aria-label="Закрыть меню" onClick={() => setMenuOpen(false)}>
                  <X />
                </button>
              </div>
              <a href="#tools" onClick={() => setMenuOpen(false)}>
                Возможности
              </a>
              <a href="#about" onClick={() => setMenuOpen(false)}>
                О платформе
              </a>
              <Link to="/pricing" onClick={() => setMenuOpen(false)}>
                Тарифы
              </Link>
              <Link to={user ? "/app/new" : "/sign-in"} onClick={() => setMenuOpen(false)}>
                {user ? "Мой кабинет" : "Войти"}
              </Link>
              {user && (
                <Link to="/app/settings" onClick={() => setMenuOpen(false)}>
                  Настройки профиля
                </Link>
              )}
              <Link to="/sign-up" onClick={() => setMenuOpen(false)}>
                Создать аккаунт
              </Link>
            </div>
          </div>
        )}

        <main>
          <section className="aim-hero">
            <div className="aim-copy">
              <div className="aim-kicker">
                <Sparkles size={13} />{" "}
                {user ? "Ваше пространство творчества" : "Пространство ваших идей"}
              </div>
              <h1 className="aim-title">
                {user ? (
                  <>
                    С возвращением.
                    <br />
                    <span>Творите в AI Мире.</span>
                  </>
                ) : (
                  <>
                    Твори. Помни.
                    <br />
                    <span>Вдохновляйся.</span>
                  </>
                )}
              </h1>
              <p className="aim-lead">
                {user
                  ? "Здесь собраны ваши инструменты для историй, фотографий, изображений и голоса. Выберите, с чего продолжим сегодня."
                  : "AI Мир объединяет творчество и искусственный интеллект. Создавайте изображения, изучайте фотографии с помощью ИИ и бережно собирайте истории, которые хочется сохранить."}
              </p>
              <div className="aim-hero-buttons">
                <button className="aim-btn primary" onClick={() => openTool("/app/new")}>
                  {user ? "Создать книгу семьи" : "Открыть AI Мир"} <ArrowRight size={16} />
                </button>
                <a className="aim-btn" href="#tools">
                  <WandSparkles size={15} /> Все возможности
                </a>
              </div>
              <div className="aim-note">
                <span className="aim-check">
                  <Check size={12} />
                </span>{" "}
                {user
                  ? "Выберите инструмент ниже — каждый откроет своё рабочее окно"
                  : "Начните знакомство бесплатно — без пополнения баланса"}
              </div>
            </div>
            <div className="aim-art" aria-label="Абстрактная светящаяся композиция AI Мир">
              <div className="aim-glow" />
              <div className="aim-orbit" />
              <div className="aim-orbit-label">
                <strong>AI Мир</strong>
                <small>Идеи обретают форму</small>
              </div>
              <div className="aim-float one">
                <span className="aim-float-icon">
                  <BookHeart size={19} />
                </span>
                <span>
                  <b>Книга семьи</b>
                  <small>Истории, которые остаются</small>
                </span>
              </div>
              <div className="aim-float two">
                <span className="aim-float-icon">
                  <Camera size={19} />
                </span>
                <span>
                  <b>AI-фотостудия</b>
                  <small>Новые образы и моменты</small>
                </span>
              </div>
              <div className="aim-float three">
                <span className="aim-float-icon">
                  <AudioLines size={19} />
                </span>
                <span>
                  <b>Голосовые истории</b>
                  <small>Ваши слова звучат по-новому</small>
                </span>
              </div>
            </div>
          </section>

          <section className="aim-section" id="tools">
            <div className="aim-section-head">
              <div>
                <div className="aim-eyebrow">Ваше пространство творчества</div>
                <h2>Возможности AI Мира</h2>
              </div>
              <p>Выберите направление — и воплотите свою идею в жизнь.</p>
            </div>
            <div className="aim-grid">
              {tools.map(({ title, text, icon: Icon, href, tag }) => (
                <button className="aim-card" key={title} onClick={() => openTool(href)}>
                  <span className="aim-card-icon">
                    <Icon size={22} />
                  </span>
                  <span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </span>
                  <span className="aim-card-foot">
                    {tag}
                    <ChevronRight size={15} />
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="aim-bottom" id="about">
            <div>
              <strong>AI Мир — там, где рождаются мечты</strong>
              <span>Одно пространство для ваших идей, фотографий и самых важных воспоминаний.</span>
            </div>
            <button className="aim-btn primary" onClick={() => openTool("/app/new")}>
              Попробовать <ArrowRight size={15} />
            </button>
          </section>
        </main>
        <footer className="aim-footer">
          <span>© {new Date().getFullYear()} AI Мир</span>
          <span>Творчество начинается с вашей идеи</span>
          <span>
            <Link to="/sign-in" style={{ color: "inherit", textDecoration: "none" }}>
              Войти
            </Link>{" "}
            ·{" "}
            <Link to="/pricing" style={{ color: "inherit", textDecoration: "none" }}>
              Возможности
            </Link>
          </span>
        </footer>
      </div>
    </div>
  );
}
