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
import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authClient } from "../auth-client";
import { LanguageSwitcher } from "../components/language-switcher";

type AuthMode = "sign-in" | "sign-up";

function safeRedirect(search: string) {
  const candidate = new URLSearchParams(search).get("redirect");
  return candidate?.startsWith("/") && !candidate.startsWith("//") ? candidate : "/app/new";
}

function authRoute(path: string, redirectTo: string) {
  return `${path}?redirect=${encodeURIComponent(redirectTo)}`;
}

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {" "}
      <style>{`
        .auth-page {
          min-height: 100dvh;
          background: radial-gradient(ellipse at 80% 20%, rgba(125,84,218,.22), transparent 36%), linear-gradient(135deg, #080b20 0%, #11132f 55%, #0a1026 100%) !important;
          color: #f8f7ff !important;
        }
         .auth-story {
          background: linear-gradient(145deg, rgba(255,255,255,.09), rgba(255,255,255,.025)) !important;
          color: #f8f7ff !important;
          border-bottom: 1px solid rgba(205,196,255,.16) !important;
          padding: 20px 20px 24px !important;
          min-height: auto !important;
        }

        .auth-story h1,
        .auth-story p,
        .auth-story .mir-brand-name {
          color: #f8f7ff !important;
        }
        .auth-story .eyebrow,
        .auth-form-card .eyebrow {
          color: #c5aaff !important;
        }
       .auth-story select,
        .auth-story button {
          color: #f8f7ff !important;
          background: rgba(255, 255, 255, 0.07) !important;
          border: 1px solid rgba(211,202,255,.2) !important;
        }

         .auth-proof span {
          background: rgba(255, 255, 255, 0.06) !important;
          color: #e8e1ff !important;
          border: 1px solid rgba(205,196,255,.18) !important;
        }
          .auth-proof span {
          background: rgba(255, 255, 255, 0.06) !important;
          color: #e8e1ff !important;
          border: 1px solid rgba(205,196,255,.18) !important;
        }
        .auth-form-panel {
          background: transparent !important;
          padding: 16px 16px 28px !important;
          align-items: center !important;
        }


        .auth-form-card {
          background: linear-gradient(145deg, rgba(255,255,255,.10), rgba(255,255,255,.035)) !important;
          border: 1px solid rgba(205,196,255,.2) !important;
          box-shadow: 0 18px 50px rgba(3,6,21,.3), inset 0 1px 0 rgba(255,255,255,.08) !important;
          color: #f8f7ff !important;
        }
        .auth-lock {
          background: linear-gradient(145deg, #9778f4, #527edb) !important;
          color: #c5aaff !important;
        }
        .auth-form-card .button {
          background: linear-gradient(105deg, #8c69f5, #6487ff 55%, #cb78db) !important;
          color: #ffffff !important;
          border: none !important;
        }
        .auth-switch a,
        .auth-label-row a {
          color: #c5aaff !important;
        }
        .auth-form-card h2,
        .auth-form-card p,
        .auth-form-card small,
        .auth-form-card label,
        .auth-form-card label > span {
          color: #f8f7ff !important;
        }
        .auth-form-card p { color: #b9bad0 !important; line-height: 1.65; }
        .auth-form-card .auth-form label > div {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 48px;
          padding: 0 13px;
          border: 1px solid rgba(205,196,255,.2);
          border-radius: 12px;
          background: rgba(7,10,30,.42);
          color: #bba7ff;
        }
        .auth-form-card .auth-form label > div:focus-within {
          border-color: rgba(174,148,255,.72);
          box-shadow: 0 0 0 3px rgba(140,105,245,.13);
        }
        .auth-form-card .auth-form input {
          width: 100%;
          min-width: 0;
          border: 0 !important;
          outline: 0 !important;
          background: transparent !important;
          color: #fff !important;
          font: inherit;
        }
        .auth-form-card .auth-form input::placeholder { color: #8588a8 !important; }
        .auth-form-card .auth-form input:-webkit-autofill,
        .auth-form-card .auth-form input:-webkit-autofill:hover,
        .auth-form-card .auth-form input:-webkit-autofill:focus {
          -webkit-text-fill-color: #fff !important;
          box-shadow: 0 0 0 1000px #171936 inset !important;
          caret-color: #fff;
        }
        .auth-form-card .auth-submit {
          min-height: 48px;
          border-radius: 12px;
          box-shadow: 0 8px 28px rgba(134,102,239,.28);
        }
        .auth-form-card .auth-submit:disabled { opacity: .65; cursor: wait; }
        .auth-form-card .auth-error,
        .auth-form-card .auth-success,
        .auth-form-card .auth-notice {
          border-radius: 12px;
          padding: 12px 14px;
          line-height: 1.5;
        }
        .auth-form-card .auth-error {
          color: #ffd0dc !important;
          border: 1px solid rgba(255,119,155,.28);
          background: rgba(190,54,94,.12);
        }
        .auth-form-card .auth-success {
          color: #c9f7e3 !important;
          border: 1px solid rgba(104,220,168,.26);
          background: rgba(48,158,111,.12);
        }
        .auth-lock { box-shadow: 0 0 28px rgba(138,104,255,.28); }
        @media (min-width: 760px) {
          .auth-page {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(420px, .9fr);
            align-items: stretch;
          }
          .auth-story {
            display: flex;
            flex-direction: column;
            justify-content: center;
            gap: 24px;
            min-height: 100dvh !important;
            padding: clamp(32px, 6vw, 88px) !important;
            border-right: 1px solid rgba(205,196,255,.16) !important;
            border-bottom: 0 !important;
          }
          .auth-story-copy { max-width: 560px; }
          .auth-story h1 { font-size: clamp(34px, 4vw, 58px); line-height: 1.08; }
          .auth-form-panel { min-height: 100dvh; padding: 36px !important; }
          .auth-form-card { width: min(100%, 460px); padding: 34px !important; border-radius: 24px !important; }
        }
        @media (max-width: 759px) {
          .auth-story { padding: 18px 16px 20px !important; }
          .auth-story-copy { margin-top: 18px; }
          .auth-story h1 { font-size: clamp(27px, 7vw, 36px); line-height: 1.12; }
          .auth-proof { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 16px; }
          .auth-proof span { font-size: 11px; padding: 7px 9px; }
          .auth-form-panel { padding: 18px 14px 32px !important; }
          .auth-form-card { width: 100%; max-width: 460px; padding: 22px 18px !important; border-radius: 20px !important; }
        }
      `}</style>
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
            <span className="eyebrow">КНИГА СЕМЬИ</span>
            <h1>Сохраните тёплые истории вашей семьи</h1>
            <p>
              Умный собеседник бережно запишет ваши воспоминания голосом или текстом и соберёт их в
              настоящую книгу.
            </p>
          </div>
          <div className="auth-proof">
            <span>Живая беседа голосом</span>
            <span>Бесплатный старт</span>
            <span>Приватность историй</span>
          </div>
        </section>
        <section className="auth-form-panel">{children}</section>
      </main>
    </>
  );
}

export function AuthPage({ mode }: { mode: AuthMode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isSignUp = mode === "sign-up";
  const redirectTo = safeRedirect(location.search);

  if (!isPending && session?.user) {
    const signOut = async () => {
      setError("");
      setSubmitting(true);
      try {
        const result = await authClient.signOut();
        if (result.error) {
          setError(result.error.message || "Не удалось выйти из аккаунта");
          return;
        }
        navigate(mode === "sign-up" ? "/sign-up" : "/sign-in", { replace: true });
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Не удалось выйти из аккаунта");
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <AuthLayout>
        <div className="auth-form-card">
          <span className="auth-lock">
            <LockKeyhole size={18} />
          </span>
          <span className="eyebrow">АККАУНТ AI МИР</span>
          <h2>Вы уже вошли</h2>
          <p>
            Сейчас открыт аккаунт: <strong>{session.user.email}</strong>.
          </p>
          <p>
            Чтобы зарегистрировать другой аккаунт или войти под другой почтой, сначала выйдите из
            текущего.
          </p>
          {error && <div className="auth-error">{error}</div>}
          <button
            className="button button-dark auth-submit"
            disabled={submitting}
            onClick={() => void signOut()}
            type="button"
          >
            {submitting ? <LoaderCircle className="spin" size={17} /> : <ArrowRight size={17} />}
            Выйти и продолжить
          </button>
          <button
            className="button auth-submit"
            onClick={() => navigate("/app/new", { replace: true })}
            type="button"
          >
            Открыть книгу семьи
          </button>
        </div>
      </AuthLayout>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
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

  return (
    <AuthLayout>
      <div className="auth-form-card">
        <span className="auth-lock">
          <LockKeyhole size={18} />
        </span>
        <span className="eyebrow">{isSignUp ? "СОЗДАНИЕ АККАУНТА" : "С ВОЗВРАЩЕНИЕМ"}</span>
        <h2>{isSignUp ? "Начните бесплатно" : "Вход в AI Мир"}</h2>
        <p>
          {isSignUp
            ? "Личное рабочее пространство и бонусы создадутся автоматически."
            : "Войдите, чтобы продолжить работу."}
        </p>
        <form className="auth-form" onSubmit={submit}>
          {isSignUp && (
            <label>
              <span>Ваше имя</span>
              <div>
                <UserRound size={16} />
                <input
                  autoComplete="name"
                  onChange={(e) => setName(e.target.value)}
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
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                type="email"
                value={email}
              />
            </div>
          </label>
          <label>
            <span className="auth-label-row">
              <span>Пароль</span>
              {!isSignUp && (
                <Link to={authRoute("/forgot-password", redirectTo)}>Забыли пароль?</Link>
              )}
            </span>
            <div>
              <LockKeyhole size={16} />
              <input
                autoComplete={isSignUp ? "new-password" : "current-password"}
                minLength={8}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Минимум 8 символов"
                required
                type="password"
                value={password}
              />
            </div>
          </label>
          {error && <div className="auth-error">{error}</div>}
          <button className="button button-dark auth-submit" disabled={submitting} type="submit">
            {submitting ? <LoaderCircle className="spin" size={17} /> : <ArrowRight size={17} />}
            {isSignUp ? "Создать аккаунт бесплатно" : "Войти"}
          </button>
        </form>
        <small className="auth-switch">
          {isSignUp ? "Уже есть аккаунт?" : "Впервые в AI Мир?"}{" "}
          <Link to={authRoute(isSignUp ? "/sign-in" : "/sign-up", redirectTo)}>
            {isSignUp ? "Войти" : "Создать аккаунт"}
          </Link>
        </small>
      </div>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const redirectTo = safeRedirect(location.search);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const result = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: "/reset-password",
      });
      if (result.error) {
        setError(result.error.message || "Не удалось отправить письмо");
        return;
      }
      setSent(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось отправить письмо");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-form-card">
        <span className="auth-lock">
          <Mail size={18} />
        </span>
        <span className="eyebrow">ВОССТАНОВЛЕНИЕ ДОСТУПА</span>
        <h2>Сброс пароля</h2>
        <p>Введите ваш email, и мы отправим ссылку для сброса пароля.</p>
        {sent ? (
          <div className="auth-success auth-notice">Инструкция отправлена на вашу почту.</div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
            <label>
              <span>Электронная почта (Email)</span>
              <div>
                <Mail size={16} />
                <input
                  autoComplete="email"
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  type="email"
                  value={email}
                />
              </div>
            </label>
            {error && <div className="auth-error">{error}</div>}
            <button className="button button-dark auth-submit" disabled={submitting} type="submit">
              {submitting ? <LoaderCircle className="spin" size={17} /> : <Send size={17} />}{" "}
              Отправить ссылку
            </button>
          </form>
        )}
        <small className="auth-switch">
          <Link to={authRoute("/sign-in", redirectTo)}>Вернуться ко входу</Link>
        </small>
      </div>
    </AuthLayout>
  );
}
export function ResetPasswordPage() {
  const location = useLocation();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const parameters = new URLSearchParams(location.search);
  const token = parameters.get("token");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }
    if (!token) return;
    setSubmitting(true);
    try {
      const result = await authClient.resetPassword({ newPassword: password, token });
      if (result.error) {
        setError(result.error.message || "Не удалось обновить пароль");
        return;
      }
      setComplete(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось обновить пароль");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-form-card">
        <span className="auth-lock">
          <KeyRound size={18} />
        </span>
        <span className="eyebrow">ВОССТАНОВЛЕНИЕ ДОСТУПА</span>
        <h2>Новый пароль</h2>
        <p>Придумайте новый пароль (минимум 8 символов).</p>
        {!token ? (
          <div className="auth-error auth-notice">Ссылка недействительна или устарела.</div>
        ) : complete ? (
          <div className="auth-success auth-notice">Пароль успешно изменён!</div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
            <label>
              <span>Новый пароль</span>
              <div>
                <LockKeyhole size={16} />
                <input
                  autoComplete="new-password"
                  minLength={8}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 8 символов"
                  required
                  type="password"
                  value={password}
                />
              </div>
            </label>
            <label>
              <span>Повторите пароль</span>
              <div>
                <LockKeyhole size={16} />
                <input
                  autoComplete="new-password"
                  minLength={8}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Повторите пароль"
                  required
                  type="password"
                  value={confirmPassword}
                />
              </div>
            </label>
            {error && <div className="auth-error">{error}</div>}
            <button className="button button-dark auth-submit" disabled={submitting} type="submit">
              {submitting ? <LoaderCircle className="spin" size={17} /> : <ArrowRight size={17} />}{" "}
              Сохранить пароль
            </button>
          </form>
        )}
        <small className="auth-switch">
          <Link to="/sign-in">Перейти ко входу</Link>
        </small>
      </div>
    </AuthLayout>
  );
}
