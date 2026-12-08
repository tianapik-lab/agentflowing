import {
  ArrowRight,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import { authClient } from "../auth-client";
import { LanguageSwitcher } from "../components/language-switcher";
import i18n from "../i18n";
import { apiRequest } from "../lib/api";

type AuthMode = "sign-in" | "sign-up";
type AuthMethod = "magic-link" | "password";
type AuthCapabilities = {
  emailDelivery: boolean;
  emailPassword: boolean;
  github: boolean;
  google: boolean;
  magicLink: boolean;
  passwordReset: boolean;
};
type AuthCapabilityState = AuthCapabilities & { loaded: boolean };

const defaultCapabilities: AuthCapabilityState = {
  emailDelivery: false,
  emailPassword: true,
  github: false,
  google: false,
  loaded: false,
  magicLink: false,
  passwordReset: false,
};

function safeRedirect(search: string) {
  const candidate = new URLSearchParams(search).get("redirect");
  return candidate?.startsWith("/") && !candidate.startsWith("//") ? candidate : "/app";
}

function authRoute(path: string, redirectTo: string) {
  return `${path}?redirect=${encodeURIComponent(redirectTo)}`;
}

function useAuthCapabilities() {
  const [capabilities, setCapabilities] = useState(defaultCapabilities);

  useEffect(() => {
    let active = true;
    void apiRequest<AuthCapabilities>("/api/auth/capabilities")
      .then((result) => {
        if (active) setCapabilities({ ...result, loaded: true });
      })
      .catch(() => {
        if (active) setCapabilities({ ...defaultCapabilities, loaded: true });
      });
    return () => {
      active = false;
    };
  }, []);

  return capabilities;
}

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-page">
      <section className="auth-story">
        <div className="auth-brand-row">
          <Link to="/" className="mir-brand">
            <span className="mir-logo-icon">
              <Sparkles size={20} fill="currentColor" />
            </span>
            <span className="mir-brand-name">AI Мир</span>
          </Link>
          <LanguageSwitcher />
        </div>
        <div className="auth-story-copy">
          <span className="eyebrow">ВСЕ НЕЙРОСЕТИ В ОДНОМ МЕСТЕ</span>
          <h1>Твой мир возможностей с ИИ.</h1>
          <p>
            Создавайте изображения, видео, фото и тексты, общайтесь с умным
            чатом и переводите на любые языки в едином пространстве.
          </p>
        </div>
        <div className="auth-proof">
          <span>6 ИИ-инструментов</span>
          <span>Бесплатный старт</span>
          <span>Мгновенный доступ</span>
        </div>
      </section>
      <section className="auth-form-panel">{children}</section>
    </main>
  );
}

function AuthHeading({
  eyebrow,
  icon,
  title,
  description,
}: {
  description: string;
  eyebrow: string;
  icon: ReactNode;
  title: string;
}) {
  return (
    <>
      <span className="auth-lock">{icon}</span>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </>
  );
}

export function AuthPage({ mode }: { mode: AuthMode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const capabilities = useAuthCapabilities();
  const { data: session, isPending } = authClient.useSession();
  const [method, setMethod] = useState<AuthMethod>("password");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [socialProvider, setSocialProvider] = useState<"github" | "google" | null>(null);
  const isSignUp = mode === "sign-up";
  const redirectTo = safeRedirect(location.search);
  const hasSocialProviders = capabilities.github || capabilities.google;

  if (!isPending && session?.user) {
    return <Navigate to={redirectTo} replace />;
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSent(false);
    setSubmitting(true);
    try {
      if (method === "magic-link") {
        const result = await authClient.signIn.magicLink({
          callbackURL: redirectTo,
          email: email.trim(),
          errorCallbackURL: authRoute("/sign-in", redirectTo),
          metadata: { locale: i18n.resolvedLanguage ?? i18n.language },
          name: isSignUp ? name.trim() : undefined,
          newUserCallbackURL: redirectTo,
        });
        if (result.error) {
          setError(result.error.message || "Ошибка входа");
          return;
        }
        setSent(true);
        return;
      }

      const result = isSignUp
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(result.error.message || "Неверный email или пароль");
        return;
      }
      navigate(redirectTo, { replace: true });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ошибка авторизации");
    } finally {
      setSubmitting(false);
    }
  };

  const signInWithSocial = async (provider: "github" | "google") => {
    setError("");
    setSocialProvider(provider);
    try {
      const result = await authClient.signIn.social({
        callbackURL: redirectTo,
        errorCallbackURL: authRoute("/sign-in", redirectTo),
        provider,
      });
      if (result.error) {
        setError(result.error.message || "Не удалось войти через соцсеть");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось войти через соцсеть");
    } finally {
      setSocialProvider(null);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-form-card">
        <AuthHeading
          description={
            isSignUp
              ? "Ваше личное рабочее пространство и стартовые бонусы создадутся автоматически."
              : "Войдите в аккаунт, чтобы продолжить работу с ИИ-инструментами."
          }
          eyebrow={isSignUp ? "СОЗДАНИЕ АККАУНТА" : "С ВОЗВРАЩЕНИЕМ"}
          icon={<LockKeyhole size={18} />}
          title={isSignUp ? "Начните бесплатно" : "Вход в AI Мир"}
        />

        {hasSocialProviders && (
          <>
            <div className="auth-provider-grid">
              {capabilities.google && (
                <button
                  className="button button-light auth-provider"
                  disabled={socialProvider !== null}
                  onClick={() => void signInWithSocial("google")}
                  type="button"
                >
                  {socialProvider === "google" ? (
                    <LoaderCircle className="spin" size={17} />
                  ) : (
                    <span className="auth-provider-letter">G</span>
                  )}
                  Google
                </button>
              )}
              {capabilities.github && (
                <button
                  className="button button-light auth-provider"
                  disabled={socialProvider !== null}
                  onClick={() => void signInWithSocial("github")}
                  type="button"
                >
                  {socialProvider === "github" ? (
                    <LoaderCircle className="spin" size={17} />
                  ) : (
                    <span className="auth-provider-letter">GH</span>
                  )}
                  GitHub
                </button>
              )}
            </div>
            <div className="auth-divider">
              <span />
              <small>ИЛИ ЧЕРЕЗ ПОЧТУ</small>
              <span />
            </div>
          </>
        )}

        {capabilities.magicLink && (
          <div className="auth-method-switch" aria-label="Способ входа">
            <button
              className={method === "password" ? "active" : undefined}
              onClick={() => {
                setMethod("password");
                setError("");
                setSent(false);
              }}
              type="button"
            >
              Пароль
            </button>
            <button
              className={method === "magic-link" ? "active" : undefined}
              onClick={() => {
                setMethod("magic-link");
                setError("");
                setSent(false);
              }}
              type="button"
            >
              Ссылка на почту
            </button>
          </div>
        )}

        <form className="auth-form" onSubmit={submit}>
          {isSignUp && (
            <label>
              <span>Ваше имя</span>
              <div>
                <UserRound size={16} />
                <input
                  autoComplete="name"
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Например, Анна"
                  required
                  type="text"
                  value={name}
                />
              </div>
            </label>
          )}
          <label>
            <span>Электронная почта (Email)</span>
            <div>
              <Mail size={16} />
              <input
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                required
                type="email"
                value={email}
              />
            </div>
          </label>
          {method === "password" && (
            <label>
              <span className="auth-label-row">
                <span>Пароль</span>
                {!isSignUp && capabilities.passwordReset && (
0
