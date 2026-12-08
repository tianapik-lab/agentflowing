import {
  ArrowRight,
  Camera,
  Crown,
  FileText,
  HelpCircle,
  Home,
  Image as ImageIcon,
  Languages,
  MessageSquare,
  Sparkles,
  User,
  Video,
} from "lucide-react";
import { Link } from "react-router-dom";

import { LanguageSwitcher } from "../components/language-switcher";

const tools = [
  {
    id: "images",
    icon: ImageIcon,
    title: "Генерация изображений",
    desc: "Создавай картинки и арты",
    link: "/app",
  },
  {
    id: "video",
    icon: Video,
    title: "Создание видео",
    desc: "Превращай идеи в видео",
    link: "/app",
  },
  {
    id: "chat",
    icon: MessageSquare,
    title: "ИИ-чат",
    desc: "Задавай вопросы и получай ответы",
    link: "/app",
  },
  {
    id: "texts",
    icon: FileText,
    title: "Написание текстов",
    desc: "Пиши, редактируй и вдохновляйся",
    link: "/app",
  },
  {
    id: "photo",
    icon: Camera,
    title: "Обработка фото",
    desc: "Улучшай качество и стиль",
    link: "/app",
  },
  {
    id: "translator",
    icon: Languages,
    title: "ИИ-переводчик",
    desc: "Переводи на любые языки",
    link: "/app",
  },
];

export function LandingPage() {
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

        <nav className="mir-nav-menu" aria-label="Главное меню">
          <a href="#top" className="mir-nav-pill active">
            <Home size={15} /> Главная
          </a>
          <a href="#tools" className="mir-nav-link">
            <Sparkles size={15} /> Возможности
          </a>
          <Link to="/pricing" className="mir-nav-link">
            <Crown size={15} /> Купить подписку
          </Link>
          <a href="#faq" className="mir-nav-link">
            <HelpCircle size={15} /> FAQ
          </a>
          <div className="mir-lang-wrap">
            <LanguageSwitcher />
          </div>
        </nav>

        <div className="mir-header-right">
          <Link to="/sign-in" className="mir-login-pill">
            <User size={15} /> Войти
          </Link>
        </div>
      </header>

      <main className="shell-width" id="top">
        <section className="mir-hero">
          <div className="mir-hero-content">
            <h1>
              Твой мир
              <br />
              возможностей
              <br />
              <span>с ИИ</span>
            </h1>
            <p>
              Создавай изображения, видео и тексты.
              <br />
              Воплощай свои идеи с помощью нейросетей.
            </p>
            <div className="mir-hero-actions">
              <Link to="/sign-up?redirect=%2Fapp" className="mir-primary-btn">
                Начать бесплатно <ArrowRight size={18} />
              </Link>
            </div>
          </div>

          <div className="mir-hero-visual" aria-hidden="true">
            <div className="orb-stage">
              <div className="orb-pedestal" />
              <div className="orb-ring ring-outer" />
              <div className="orb-ring ring-inner" />
              <div className="orb-core">
                <div className="orb-core-shine" />
                <div className="orb-core-mesh" />
              </div>
              <div className="floating-crystal crystal-1" />
              <div className="floating-crystal crystal-2" />
              <div className="floating-crystal crystal-3" />
              <div className="spark-dot dot-1" />
              <div className="spark-dot dot-2" />
              <div className="spark-dot dot-3" />
            </div>
          </div>
        </section>

        <section className="mir-cards-dock" id="tools">
          {tools.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.id} to={item.link} className="mir-glass-card">
                <div className="mir-card-icon-box">
                  <Icon size={24} />
                </div>

                <div className="mir-card-body">
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>

                <span className="mir-card-arrow" aria-hidden="true">
                  <ArrowRight size={15} />
                </span>
              </Link>
            );
          })}
        </section>
      </main>
    </div>
  );
}
