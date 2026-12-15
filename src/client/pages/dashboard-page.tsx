import {
  AudioLines,
  ArrowRight,
  BookHeart,
  Camera,
  Coins,
  ImagePlus,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { localeFor } from "../i18n";
import { apiRequest } from "../lib/api";
import { useWorkspace } from "../workspace";

type CreditEntry = {
  id: string;
  delta: number;
  type: string;
  description: string;
  createdAt: string;
};

const tools = [
  {
    title: "Книга семьи",
    description: "Собирайте семейные истории, воспоминания и важные моменты в одну книгу.",
    detail: "Истории и память",
    href: "/app/new",
    icon: BookHeart,
    tone: "lavender",
  },
  {
    title: "AI-фотостудия",
    description: "Загрузите фотографию, получите её описание и подготовьте новую иллюстрацию.",
    detail: "Фото и образы",
    href: "/app/photo",
    icon: Camera,
    tone: "rose",
  },
  {
    title: "Создание изображений",
    description: "Опишите задумку и создайте изображение по своему текстовому запросу.",
    detail: "Идеи и визуалы",
    href: "/app/image",
    icon: ImagePlus,
    tone: "blue",
  },
  {
    title: "Голосовые истории",
    description: "Озвучивайте тексты, слушайте их и готовьте аудиоверсии историй.",
    detail: "Звук и голос",
    href: "/app/voice",
    icon: AudioLines,
    tone: "cyan",
  },
];

export function DashboardPage() {
  const { i18n } = useTranslation();
  const { session } = useWorkspace();
  const [history, setHistory] = useState<CreditEntry[]>([]);
  const balance = session.credits?.balance ?? 0;
  const firstName = session.user.name.trim().split(/\s+/)[0] || "друг";
  const date = new Intl.DateTimeFormat(localeFor(i18n.resolvedLanguage), {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  useEffect(() => {
    let active = true;
    void apiRequest<{ data: { history: CreditEntry[] } }>("/api/credits")
      .then(({ data }) => {
        if (active) setHistory(data.history.slice(0, 4));
      })
      .catch(() => {
        if (active) setHistory([]);
      });
    return () => {
      active = false;
    };
  }, [balance]);

  return (
    <div className="dashboard-page aim-workspace-home">
      <header className="dashboard-header aim-workspace-header">
        <div>
          <span className="eyebrow">{date}</span>
          <h1>Добро пожаловать, {firstName}!</h1>
          <p className="page-intro">Выберите, с чем хотите поработать сегодня.</p>
        </div>
        <div className="aim-balance-card">
          <span className="aim-balance-icon">
            <Coins size={19} />
          </span>
          <span className="aim-balance-copy">
            <small>Ваш баланс</small>
            <strong>
              {balance} <span>кредитов</span>
            </strong>
          </span>
          <Link to="/pricing" aria-label="Тарифы и пополнение баланса">
            <ArrowRight size={17} />
          </Link>
        </div>
      </header>

      <section className="aim-tools-section" aria-labelledby="aim-tools-title">
        <div className="aim-tools-heading">
          <div>
            <span className="eyebrow">ВАШЕ ПРОСТРАНСТВО</span>
            <h2 id="aim-tools-title">Инструменты AI Мир</h2>
          </div>
          <span>Выберите инструмент, чтобы начать</span>
        </div>
        <div className="aim-workspace-tools">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link className="aim-workspace-tool" to={tool.href} key={tool.href}>
                <span className={`aim-workspace-tool-icon ${tool.tone}`}>
                  <Icon size={23} strokeWidth={1.7} />
                </span>
                <span className="aim-workspace-tool-content">
                  <strong>{tool.title}</strong>
                  <small>{tool.description}</small>
                  <span className="aim-workspace-tool-detail">
                    {tool.detail}
                    <ArrowRight size={14} />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="aim-recent-panel">
        <div className="aim-tools-heading">
          <div>
            <span className="eyebrow">ВАША АКТИВНОСТЬ</span>
            <h2>Последние операции</h2>
          </div>
          <Link to="/pricing">
            Тарифы и баланс <ArrowRight size={14} />
          </Link>
        </div>
        {history.length ? (
          <div className="aim-history-list">
            {history.map((entry) => (
              <div className="aim-history-row" key={entry.id}>
                <span
                  className={
                    entry.delta >= 0 ? "aim-history-mark positive" : "aim-history-mark"
                  }
                >
                  {entry.delta >= 0 ? "+" : ""}
                  {entry.delta}
                </span>
                <span className="aim-history-description">
                  <strong>{entry.description}</strong>
                  <small>
                    {new Intl.DateTimeFormat(localeFor(i18n.resolvedLanguage), {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(entry.createdAt))}
                  </small>
                </span>
                <span className="aim-history-type">{entry.type.replaceAll("_", " ")}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="aim-history-empty">
            Здесь появятся ваши операции с балансом и история использования инструментов.
          </p>
        )}
      </section>
      <div className="aim-home-footnote">
        <Sparkles size={15} /> Создавайте, сохраняйте и возвращайтесь к своим идеям в AI Мир.
      </div>
    </div>
  );
}
