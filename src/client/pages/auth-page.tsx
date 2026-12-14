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
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { authClient } from "../auth-client";
import { LanguageSwitcher } from "../components/language-switcher";

type AuthMode = "sign-in" | "sign-up";

function safeRedirect(search: string) {
  const candidate = new URLSearchParams(search).get("redirect");
  return candidate?.startsWith("/") && !candidate.startsWith("//") ? candidate : "/app";
}

function authRoute(path: string, redirectTo: string) {
  return `${path}?redirect=${encodeURIComponent(redirectTo)}`;
}

function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {" "}
      <style>{`
.auth-page{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) minmax(360px,.9fr);min-height:100dvh;overflow:hidden;background:radial-gradient(ellipse at 12% 12%,rgba(104,76,220,.24),transparent 38%),radial-gradient(ellipse at 88% 82%,rgba(53,105,224,.20),transparent 42%),linear-gradient(135deg,#080b1b 0%,#11132c 52%,#090d20 100%)!important;color:#f7f6ff!important}
.auth-page:before,.auth-page:after{content:"";position:absolute;z-index:-1;width:420px;height:420px;border-radius:50%;filter:blur(90px);opacity:.22;pointer-events:none}
.auth-page:before{top:-230px;left:18%;background:#8b5cf6}.auth-page:after{right:-220px;bottom:-220px;background:#3978ff}
.auth-story{display:flex;flex-direction:column;justify-content:space-between;gap:36px;min-height:100dvh;padding:clamp(28px,5vw,68px) clamp(24px,6vw,84px)!important;background:linear-gradient(145deg,rgba(25,27,61,.72),rgba(13,18,42,.42))!important;border-right:1px solid rgba(180,170,255,.12)!important;color:#f7f6ff!important;backdrop-filter:blur(18px)}
.auth-brand-row{display:flex;align-items:center;justify-content:space-between;gap:18px}
.auth-story h1,.auth-story p,.auth-story .mir-brand-name{color:#f7f6ff!important}
.auth-story h1{max-width:620px;font-size:clamp(36px,5vw,64px);line-height:1.08;letter-spacing:-.045em;margin:16px 0}
.auth-story p{max-width:540px;color:#b8bdd8!important;font-size:17px;line-height:1.75}
.auth-story .eyebrow,.auth-form-card .eyebrow{color:#b7a4ff!important;font-size:11px;font-weight:800;letter-spacing:.16em}
.auth-story select,.auth-story button{color:#f4f1ff!important;background:rgba(255,255,255,.07)!important;border:1px solid rgba(190,180,255,.2)!important;border-radius:12px}
.auth-proof{display:flex;flex-wrap:wrap;gap:10px}.auth-proof span{padding:9px 13px;border-radius:999px;background:rgba(255,255,255,.055)!important;color:#d8d9ef!important;border:1px solid rgba(190,180,255,.15)!important;font-size:12px}
.auth-form-panel{display:flex;align-items:center!important;justify-content:center;min-width:0;padding:clamp(22px,5vw,64px)!important;background:transparent!important}
.auth-form-card{width:min(100%,460px);padding:clamp(26px,4vw,42px);border-radius:26px;background:linear-gradient(145deg,rgba(31,34,70,.88),rgba(17,22,48,.9))!important;border:1px solid rgba(180,166,255,.22)!important;box-shadow:0 24px 80px rgba(0,0,0,.38),inset 0 1px 0 rgba(255,255,255,.06),0 0 50px rgba(115,83,230,.10)!important;color:#f7f6ff!important;backdrop-filter:blur(22px)}
.auth-form-card h2{color:#fff!important;font-size:clamp(27px,4vw,34px);letter-spacing:-.035em}.auth-form-card p{color:#b8bdd8!important;line-height:1.65}
.auth-lock{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin-bottom:18px;border-radius:14px;background:linear-gradient(135deg,rgba(139,92,246,.28),rgba(59,130,246,.2))!important;color:#c9baff!important;border:1px solid rgba(190,170,255,.22)}
.auth-form{gap:18px}.auth-form label{display:grid;gap:9px;color:#e6e5f5}.auth-form label>div{display:flex;align-items:center;gap:11px;min-height:52px;padding:0 14px;border-radius:13px;border:1px solid rgba(176,181,225,.2);background:rgba(7,11,29,.48);color:#9fa8d2;transition:border-color .2s,box-shadow .2s,background .2s}
.auth-form label>div:focus-within{border-color:rgba(164,132,255,.8);background:rgba(13,17,40,.8);box-shadow:0 0 0 3px rgba(139,92,246,.14)}
.auth-form input{width:100%;min-width:0;color:#fff!important;background:transparent!important;border:0!important;outline:0;box-shadow:none!important}.auth-form input::placeholder{color:#777fa7!important;opacity:1}
.auth-label-row{display:flex;justify-content:space-between;gap:12px}.auth-switch a,.auth-label-row a{color:#b9a5ff!important}
.auth-form-card .button{width:100%;min-height:52px;justify-content:center;border:1px solid rgba(190,170,255,.36)!important;border-radius:14px;background:linear-gradient(100deg,#7652df,#456fe5)!important;color:#fff!important;box-shadow:0 10px 28px rgba(89,76,205,.28)}.auth-form-card .button:disabled{opacity:.65}
.auth-switch{display:block;margin-top:22px;color:#aeb4d0;text-align:center}
.auth-error,.auth-success{padding:12px 14px;border-radius:12px;background:rgba(220,70,100,.12);border:1px solid rgba(248,113,140,.25);color:#ffb5c4}
.auth-success{background:rgba(52,190,135,.1);border-color:rgba(52,190,135,.25);color:#9ce9c7}
@media(max-width:820px){.auth-page{grid-template-columns:1fr}.auth-story{min-height:auto;padding:24px 22px 22px!important;gap:22px;border-right:0!important;border-bottom:1px solid rgba(180,170,255,.12)!important}.auth-story-copy{max-width:620px}.auth-story h1{font-size:clamp(30px,8vw,43px)}.auth-story p{font-size:14px;line-height:1.55}.auth-proof{gap:7px}.auth-proof span{font-size:11px;padding:7px 10px}.auth-form-panel{padding:24px 16px 36px!important}.auth-form-card{max-width:520px}}
@media(max-width:420px){.auth-story{padding:20px 17px!important}.auth-brand-row{align-items:flex-start}.auth-form-panel{padding:18px 12px 28px!important}.auth-form-card{padding:24px 19px;border-radius:21px}}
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

  if (!isPending && session?.user) return <Navigate to={redirectTo} replace />;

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
