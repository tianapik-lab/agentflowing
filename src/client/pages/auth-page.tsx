        <span className="eyebrow">ВОССТАНОВЛЕНИЕ ДОСТУПА</span>
        <h2>Сброс пароля</h2>
        <p>Введите ваш email, и мы отправим ссылку для сброса пароля.</p>
        {sent ? (
          <div className="auth-success auth-notice">
            Если аккаунт с таким email существует, мы уже отправили на него инструкцию.
          </div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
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
            {error && <div className="auth-error">{error}</div>}
            <button className="button button-dark auth-submit" disabled={submitting} type="submit">
              {submitting ? <LoaderCircle className="spin" size={17} /> : <Send size={17} />}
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
  const invalidToken = !token || parameters.has("error");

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
        {invalidToken ? (
          <div className="auth-error auth-notice">
            Эта ссылка недействительна или её срок действия истёк.
          </div>
        ) : complete ? (
          <div className="auth-success auth-notice">Ваш пароль успешно изменён!</div>
        ) : (
          <form className="auth-form" onSubmit={submit}>
            <label>
              <span>Новый пароль</span>
              <div>
                <LockKeyhole size={16} />
                <input
                  autoComplete="new-password"
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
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
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Введите пароль ещё раз"
                  required
                  type="password"
                  value={confirmPassword}
                />
              </div>
            </label>
            {error && <div className="auth-error">{error}</div>}
            <button className="button button-dark auth-submit" disabled={submitting} type="submit">
              {submitting ? <LoaderCircle className="spin" size={17} /> : <ArrowRight size={17} />}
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
