import { ArrowLeft, ArrowRight, Check, Crown, Heart, Mic, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authClient } from "../auth-client";

const plans = [
  {
    id: "free",
    name: "Пробная глава",
    price: "0 ₽",
    period: "бесплатно при входе",
    description: "Познакомьтесь с личным биографом и создайте первую главу вашей семейной истории.",
    badge: "",
    features: [
      "100 стартовых бонусов сразу после регистрации",
      "Режим «Живая беседа» голосом без рук (как с Алисой)",
      "Создание 1 полной главы семейной книги",
      "Бесплатное прослушивание в браузере с паузами",
      "Закрытый личный архив с защитой приватности",
    ],
    buttonText: "Начать бесплатно",
  },
  {
    id: "book",
    name: "Семейная книга",
    price: "990 ₽",
    period: "разовый платёж навсегда",
    description: "Полный набор для создания большой книги воспоминаний, иллюстраций и аудиоглав.",
    badge: "Хит продаж",
    features: [
      "1 000 кредитов (хватит на книгу из 10–15 глав)",
      "Генерация тёплых иллюстраций к каждой главе",
      "Скачивание готовых аудиофайлов для отправки родным",
      "Написание душевной песни в подарок о вашей семье",
      "Никаких скрытых подписок и автосписаний",
    ],
    buttonText: "Выбрать тариф • 990 ₽",
  },
  {
    id: "vip",
    name: "VIP-подарок под ключ",
    price: "3 990 ₽",
    period: "индивидуальный заказ",
    description: "Трогательный видеоподарок на свадьбу, юбилей или годовщину с вашим настоящим голосом.",
    badge: "Эксклюзив",
    features: [
      "Всё, что входит в тариф «Семейная книга»",
      "Озвучка поздравления или главы вашим голосом",
      "Бережное оживление 5 старых семейных фотографий",
      "Помощь редактора в сборке финального сценария",
      "Готовый видеофайл для показа на празднике",
    ],
    buttonText: "Оставить заявку на VIP",
  },
];

export function PricingPage() {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleSelect = (planId: string, planName: string) => {
    if (planId === "free") {
      navigate(session?.user ? "/app" : "/sign-up?redirect=%2Fapp");
      return;
    }
    setSelectedPlan(planName);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f7f4ef", color: "#3b2f2a", paddingBottom: "80px" }}>
      <header
        className="shell-width"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 0",
          borderBottom: "1px solid rgba(59, 47, 42, 0.1)",
          marginBottom: "36px",
        }}
      >
        <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontWeight: 800, fontSize: "17px" }}>
          <Crown size={18} style={{ color: "#9c7a54" }} />
          <span>Книга Семьи</span>
        </Link>
        <Link to="/" className="button button-light" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <ArrowLeft size={15} /> На главную
        </Link>
      </header>

      <main className="shell-width" style={{ maxWidth: "1040px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", maxWidth: "620px", margin: "0 auto 40px" }}>
          <span className="eyebrow" style={{ display: "inline-flex", alignItems: "center", gap: "6px", marginBottom: "10px", color: "#8c6a43" }}>
            <Sparkles size={13} /> ПРОЗРАЧНЫЕ УСЛОВИЯ БЕЗ ПОДПИСОК
          </span>
          <h1 style={{ fontSize: "clamp(1.9rem, 4.5vw, 2.8rem)", margin: "0 0 12px", color: "#2c221e" }}>
            Тарифы на создание книги
          </h1>
          <p style={{ margin: 0, fontSize: "15.5px", lineHeight: 1.55, color: "#635248" }}>
            Начните бесплатно и создайте первую главу уже сегодня. Оплата полного доступа происходит один раз — никаких ежемесячных списаний.
          </p>
        </div>

        {selectedPlan && (
          <div
            style={{
              maxWidth: "640px",
              margin: "0 auto 32px",
              padding: "20px 24px",
              borderRadius: "16px",
              background: "#28211d",
              border: "1px solid #d4af7a",
              color: "#f7f4ef",
              textAlign: "center",
            }}
          >
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#d4af7a", fontWeight: 700, marginBottom: "8px" }}>
              <Heart size={16} />
              <span>Вы выбрали тариф «{selectedPlan}»</span>
            </div>
            <p style={{ margin: "0 0 14px", fontSize: "14px", lineHeight: 1.5, color: "#c7b9ae" }}>
              Сейчас мы открываем доступ к полным пакетам по очереди для первых участников проекта. Нажмите кнопку ниже, чтобы забронировать тариф и получить персональную ссылку на оплату с чеком.
            </p>
            <Link
              to={`/app/new?q=${encodeURIComponent(`Здравствуйте! Хочу забронировать тариф «${selectedPlan}» и получить ссылку на оплату.`)}`}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "11px 22px",
                borderRadius: "10px",
                background: "#e5c185",
                color: "#2c221e",
                fontWeight: 700,
                fontSize: "14px",
              }}
            >
              <span>Забронировать место</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px",
          }}
        >
          {plans.map((plan) => {
            const isPopular = plan.id === "book";
            const isVip = plan.id === "vip";
            return (
              <article
                key={plan.id}
                style={{
                  borderRadius: "20px",
                  padding: "28px 24px",
                  background: isPopular || isVip ? "#28211d" : "#ffffff",
                  color: isPopular || isVip ? "#f7f4ef" : "#2c221e",
                  border: isPopular
                    ? "2px solid #d4af7a"
                    : "1px solid rgba(59, 47, 42, 0.14)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxShadow: "0 14px 34px rgba(59, 47, 42, 0.08)",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
                    <span style={{ fontSize: "17px", fontWeight: 750 }}>{plan.name}</span>
                    {plan.badge && (
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: "999px",
                          background: "#e5c185",
                          color: "#2c221e",
                          fontSize: "11px",
                          fontWeight: 750,
                        }}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div style={{ marginBottom: "12px" }}>
                    <strong style={{ fontSize: "34px", fontWeight: 800, color: isPopular || isVip ? "#e5c185" : "#2c221e" }}>
                      {plan.price}
                    </strong>{" "}
                    <span style={{ fontSize: "13px", opacity: 0.75 }}>/ {plan.period}</span>
                  </div>

                  <p style={{ fontSize: "13.5px", lineHeight: 1.5, opacity: 0.85, margin: "0 0 20px" }}>
                    {plan.description}
                  </p>

                  <ul style={{ listStyle: "none", padding: 0, margin: "0 0 24px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    {plan.features.map((feat) => (
                      <li key={feat} style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "13.5px", lineHeight: 1.4 }}>
                        <Check size={16} style={{ color: isPopular || isVip ? "#d4af7a" : "#9c7a54", flexShrink: 0, marginTop: "2px" }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelect(plan.id, plan.name)}
                  style={{
                    width: "100%",
                    padding: "13px 18px",
                    borderRadius: "12px",
                    border: "none",
                    background: isPopular || isVip ? "#e5c185" : "#3b2f2a",
                    color: isPopular || isVip ? "#2c221e" : "#fbf9f5",
                    fontSize: "14.5px",
                    fontWeight: 750,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  {isVip && <Mic size={16} />}
                  <span>{plan.buttonText}</span>
                  <ArrowRight size={16} />
                </button>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
