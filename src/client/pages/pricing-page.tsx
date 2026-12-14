import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { authClient } from "../auth-client";
import { DirectQrReturn } from "../components/direct-qr-return";

export function PricingPage() {
  const { data: session } = authClient.useSession();
  const startHref = session?.user ? "/app/new" : "/sign-up?redirect=%2Fapp%2Fnew";
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  if (params.get("checkout") === "qr-return") {
    return (
      <div className="aim-pricing">
        <header className="aim-pricing-header">
          <Link to="/" className="aim-pricing-brand">
            <Sparkles size={19} />
            <span>AI Мир</span>
          </Link>
          <Link to="/" className="aim-pricing-back">
            <ArrowLeft size={15} /> На главную
          </Link>
        </header>
        <main className="aim-pricing-main">
          <DirectQrReturn paymentIntentId={params.get("payment_intent") ?? ""} />
        </main>
      </div>
    );
  }

  return (
    <div className="aim-pricing">
      <header className="aim-pricing-header">
        <Link to="/" className="aim-pricing-brand">
          <Sparkles size={19} />
          <span>AI Мир</span>
        </Link>
        <Link to="/" className="aim-pricing-back">
          <ArrowLeft size={15} /> На главную
        </Link>
      </header>

      <main className="aim-pricing-main">
        <span className="aim-pricing-eyebrow">ДОБРО ПОЖАЛОВАТЬ В AI МИР</span>
        <h1>Сейчас можно попробовать бесплатно</h1>
        <p className="aim-pricing-intro">
          Мы готовим платные возможности платформы. Пока платежи и покупка кредитов не подключены,
          поэтому оплачивать доступ не нужно.
        </p>

        <section className="aim-pricing-card">
          <div className="aim-pricing-icon">
            <Sparkles size={24} />
          </div>
          <h2>Тестовый доступ</h2>
          <p className="aim-pricing-price">Бесплатно</p>
          <p className="aim-pricing-description">
            Познакомьтесь с AI Мир, откройте доступные инструменты и помогите нам проверить работу
            платформы.
          </p>
          <ul>
            <li>Создание книги семейных воспоминаний</li>
            <li>Создание изображений по текстовому описанию</li>
            <li>Описание загруженной фотографии с помощью ИИ</li>
            <li>Прослушивание текста в браузере</li>
          </ul>
          <Link to={startHref} className="aim-pricing-cta">
            Начать бесплатно <ArrowRight size={16} />
          </Link>
        </section>

        <p className="aim-pricing-note">
          Платные тарифы и цены появятся здесь после подключения и проверки безопасной оплаты. Мы не
          принимаем оплату через эту страницу.
        </p>
      </main>
    </div>
  );
}
