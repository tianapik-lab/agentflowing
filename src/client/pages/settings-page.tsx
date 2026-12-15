import { Coins, CreditCard, LoaderCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { LanguageSwitcher } from "../components/language-switcher";
import { apiRequest } from "../lib/api";
import { localeFor } from "../i18n";
import { useWorkspace } from "../workspace";

type Subscription = {
  id: string;
  planId: string;
  status: string;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd: boolean;
};

export function SettingsPage() {
  const { i18n, t } = useTranslation();
  const { session } = useWorkspace();
  const canManage = session.role === "owner" || session.role === "admin";
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const formatDate = (value?: string | null) => {
    if (!value) return t("Never");
    return new Intl.DateTimeFormat(localeFor(i18n.resolvedLanguage), {
      dateStyle: "medium",
    }).format(new Date(value));
  };

  const load = useCallback(async () => {
    const response = await apiRequest<{ data: Subscription | null }>(
      "/api/billing/subscription",
    );
    setSubscription(response.data);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    load()
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : t("Could not load settings"),
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load, t]);

  const openPortal = async () => {
    setBusy(true);
    setError("");
    try {
      const { data } = await apiRequest<{ data: { portalUrl: string } }>(
        "/api/billing/portal",
        {
          method: "POST",
        },
      );
      window.location.assign(data.portalUrl);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : t("Billing portal is unavailable"),
      );
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="route-state">
        <span className="route-loader" />
        <strong>{t("Loading workspace settings")}</strong>
      </div>
    );
  }

  return (
    <div className="dashboard-page settings-page">
      <header className="dashboard-header">
        <div>
          <span className="eyebrow">AI МИР</span>
          <h1>{t("Settings")}</h1>
          <p className="page-intro">
            Настройки аккаунта и вашего пространства AI Мир.
          </p>
        </div>
        <LanguageSwitcher />
      </header>

      {error && <div className="settings-error">{error}</div>}

      <section className="settings-grid">
        <article className="panel settings-card billing-card">
          <div className="settings-card-heading">
            <span className="section-icon violet">
              <CreditCard size={17} />
            </span>
            <div>
              <h2>{t("Billing")}</h2>
              <p>Ваш тариф и управление подпиской</p>
            </div>
          </div>
          {subscription ? (
            <div className="subscription-summary">
              <div>
                <span>{t("Current plan")}</span>
                <strong>{t(subscription.planId)}</strong>
              </div>
              <div>
                <span>{t("Status")}</span>
                <strong className="capitalize">{t(subscription.status)}</strong>
              </div>
              <div>
                <span>
                  {subscription.cancelAtPeriodEnd ? t("Ends") : t("Renews")}
                </span>
                <strong>{formatDate(subscription.currentPeriodEnd)}</strong>
              </div>
            </div>
          ) : (
            <div className="subscription-empty">
              <Coins size={19} />
              <div>
                <strong>{t("Builder plan")}</strong>
                <p>
                  Сейчас вы можете пользоваться доступными инструментами AI Мир.
                </p>
              </div>
            </div>
          )}
          <div className="settings-actions">
            {subscription ? (
              <button
                className="button button-light"
                disabled={!canManage || busy}
                onClick={() => void openPortal()}
                type="button"
              >
                {busy && <LoaderCircle className="spin" size={14} />}
                {t("Manage in Stripe")}
              </button>
            ) : (
              <Link className="button button-light" to="/pricing">
                {t("View plans")}
              </Link>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}
