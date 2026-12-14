import {
  ArrowLeft,
  Camera,
  Download,
  Heart,
  ImagePlus,
  LoaderCircle,
  Mic,
  Pause,
  Play,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";

interface MediaStudioPageProps {
  mode: "photo" | "image" | "video" | "voice";
}

export function MediaStudioPage({ mode }: MediaStudioPageProps) {
  const isImage = mode === "image";
  const isVoice = mode === "voice";
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [prompt, setPrompt] = useState("");
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [sourceName, setSourceName] = useState("");
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [audioDownloadUrl, setAudioDownloadUrl] = useState<string | null>(null);
  const [voiceReady, setVoiceReady] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [generating, setGenerating] = useState(false);
  const [downloadingAudio, setDownloadingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleRussianSpeech = () => {
    if (!("speechSynthesis" in window) || !prompt.trim()) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }
    window.speechSynthesis.cancel();

    // Разбиваем текст по предложениям, чтобы добавить естественные живые паузы
    const sentences = prompt
      .trim()
      .split(/(?<=[.!?…])\s+/)
      .filter(Boolean);

    let idx = 0;
    setIsPlaying(true);

    const speakNext = () => {
      if (idx >= sentences.length) {
        setIsPlaying(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(sentences[idx]);
      utterance.lang = "ru-RU";
      utterance.rate = 0.94;
      utterance.pitch = 1.02;
      utterance.onend = () => {
        idx += 1;
        window.setTimeout(speakNext, 260);
      };
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
    };

    speakNext();
  };

  const handleDownloadAudioFile = async () => {
    if (!prompt.trim() || downloadingAudio) return;
    setDownloadingAudio(true);
    setStatusMessage("");
    try {
      const response = await fetch("/api/media/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "voice",
          prompt: prompt.trim(),
        }),
      });
      const payload = (await response.json()) as {
        data?: { url?: string; message?: string };
        error?: { message?: string };
      };
      if (!response.ok || payload.error || !payload.data?.url) {
        setStatusMessage(payload.error?.message || "Не удалось создать аудиофайл.");
        return;
      }
      setAudioDownloadUrl(payload.data.url);
      setStatusMessage("Аудиофайл готов! Нажмите «Сохранить аудиофайл», чтобы отправить родным.");
    } catch {
      setStatusMessage("Не удалось связаться с сервером.");
    } finally {
      setDownloadingAudio(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSourceName(file.name);
    setSourceFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setSourcePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const clearSourceFile = () => {
    setSourcePreview(null);
    setSourceName("");
    setSourceFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDescribePhoto = async () => {
    if (!sourceFile) return;
    setStatusMessage("ИИ изучает фотографию…");
    const formData = new FormData();
    formData.append("image", sourceFile);
    try {
      const response = await fetch("/api/media/describe", { method: "POST", body: formData });
      const payload = (await response.json()) as {
        data?: { description?: string };
        error?: { message?: string };
      };
      if (!response.ok || !payload.data?.description) {
        setStatusMessage(payload.error?.message || "Не удалось описать фотографию.");
        return;
      }
      setPrompt(payload.data.description);
      setStatusMessage(
        "Описание готово. Его можно изменить и использовать для создания новой иллюстрации.",
      );
    } catch {
      setStatusMessage("Не удалось связаться с сервером.");
    }
  };

  const handleGenerate = async (event: FormEvent) => {
    event.preventDefault();
    if (!prompt.trim()) {
      setStatusMessage(
        mode === "photo"
          ? "Сначала опишите идею или нажмите «Описать фото с ИИ»."
          : "Введите описание изображения.",
      );
      return;
    }

    if (isVoice) {
      setVoiceReady(true);
      setStatusMessage("Предпросмотр готов! Нажмите кнопку ниже, чтобы прослушать с паузами.");
      toggleRussianSpeech();
      return;
    }

    setGenerating(true);
    setStatusMessage("");
    setResultUrl(null);

    try {
      const response = await fetch("/api/media/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "photo",
          prompt: prompt.trim(),
        }),
      });
      const payload = (await response.json()) as {
        data?: { url?: string; message?: string };
        error?: { message?: string };
      };
      if (!response.ok || payload.error) {
        setStatusMessage(payload.error?.message || "Не удалось создать иллюстрацию.");
        return;
      }
      if (payload.data?.url) setResultUrl(payload.data.url);
      if (payload.data?.message) setStatusMessage(payload.data.message);
    } catch {
      setStatusMessage("Не удалось связаться с сервером.");
    } finally {
      setGenerating(false);
    }
  };
  const studioTitle = isVoice
    ? "СТУДИЯ АУДИОКНИГ • ОЗВУЧКА ГЛАВ"
    : isImage
      ? "ГЕНЕРАЦИЯ ИЗОБРАЖЕНИЙ"
      : "AI-ФОТОСТУДИЯ";

  const emptyTitle = isVoice
    ? "Окно готовой аудиоглавы"
    : isImage
      ? "Ваше новое изображение"
      : "Окно AI-фотостудии";

  const emptyHint = isVoice
    ? "Вставьте текст главы вашей книги ниже — вы сможете прослушать её или создать аудиофайл."
    : isImage
      ? "Опишите изображение, которое хотите создать. ИИ подготовит новую иллюстрацию по вашему описанию."
      : "Загрузите фотографию — ИИ сможет составить её описание. По этому описанию можно создать новую иллюстрацию; прямое изменение исходного фото пока не подключено.";

  const inputPlaceholder = isVoice
    ? "Вставьте сюда текст главы для озвучки..."
    : isImage
      ? "Например: кинематографичный пейзаж горного озера на рассвете..."
      : "Опишите, как изменить фотографию или какое изображение создать...";

  const buttonText = generating
    ? "Создаём..."
    : isVoice
      ? "Прослушать бесплатно"
      : isImage
        ? "Создать изображение"
        : "Создать иллюстрацию";

  return (
    <div
      className="aim-studio"
      style={{ maxWidth: "820px", margin: "0 auto", padding: "20px 16px 140px" }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "18px",
          gap: "12px",
        }}
      >
        <Link
          to="/"
          className="button button-light"
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          <ArrowLeft size={16} /> На главную
        </Link>
        <span
          className="eyebrow"
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          {isVoice ? <Volume2 size={15} /> : <Camera size={15} />}
          {studioTitle}
        </span>
      </div>

      <div
        className="mir-glass-card"
        style={{
          minHeight: "240px",
          borderRadius: "24px",
          border: "1px solid rgba(59, 47, 42, 0.12)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
          marginBottom: "20px",
          textAlign: "center",
        }}
      >
        {generating ? (
          <div
            style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}
          >
            <LoaderCircle className="spin" size={34} />
            <strong>Создаём результат...</strong>
          </div>
        ) : isVoice && (voiceReady || prompt.trim()) ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "12px",
              width: "100%",
            }}
          >
            <div
              style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px" }}
            >
              <button
                type="button"
                onClick={toggleRussianSpeech}
                className="button button-dark"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 22px",
                  fontSize: "15px",
                }}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                {isPlaying ? "Остановить" : "Слушать с паузами (Бесплатно)"}
              </button>

              <button
                type="button"
                disabled={downloadingAudio}
                onClick={() => void handleDownloadAudioFile()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "12px 22px",
                  borderRadius: "12px",
                  border: "none",
                  background: "#e5c185",
                  color: "#2c221e",
                  fontSize: "14.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                <Download size={17} />
                {downloadingAudio ? "Готовим файл..." : "Создать аудиофайл • 3 кредита"}
              </button>
            </div>

            {audioDownloadUrl && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "10px",
                  marginTop: "8px",
                  width: "100%",
                }}
              >
                <audio
                  src={audioDownloadUrl}
                  controls
                  style={{ width: "100%", maxWidth: "420px" }}
                />
                <a
                  href={audioDownloadUrl}
                  download="kniga-semi-audio.wav"
                  className="button button-dark"
                  style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
                >
                  <Download size={16} /> Сохранить аудиофайл в телефон
                </a>
              </div>
            )}

            {statusMessage && (
              <span style={{ fontSize: "13.5px", opacity: 0.8 }}>{statusMessage}</span>
            )}
          </div>
        ) : resultUrl ? (
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <img
              src={resultUrl}
              alt="Иллюстрация к книге"
              style={{ maxWidth: "100%", maxHeight: "420px", borderRadius: "16px" }}
            />
            <a
              href={resultUrl}
              download="kniga-semi-illustration.jpg"
              className="button button-dark"
              style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
            >
              <Download size={16} /> Скачать иллюстрацию
            </a>
          </div>
        ) : (
          <div
            style={{
              maxWidth: "440px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <div className="mir-card-icon-box" style={{ width: "54px", height: "54px" }}>
              {isVoice ? <Volume2 size={26} /> : <Camera size={26} />}
            </div>
            <h2 style={{ margin: "4px 0 0", fontSize: "20px" }}>{emptyTitle}</h2>
            <p style={{ margin: 0, opacity: 0.75, fontSize: "14.5px", lineHeight: 1.5 }}>
              {emptyHint}
            </p>
          </div>
        )}
      </div>

      <form
        onSubmit={handleGenerate}
        className="mir-glass-card"
        style={{
          borderRadius: "24px",
          border: "1px solid rgba(59, 47, 42, 0.14)",
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          marginBottom: "28px",
        }}
      >
        {!isVoice && sourcePreview && (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <img
              src={sourcePreview}
              alt="Предпросмотр"
              style={{ width: "48px", height: "48px", borderRadius: "8px", objectFit: "cover" }}
            />
            <span style={{ flex: 1, fontSize: "13px" }}>{sourceName}</span>
            {mode === "photo" && (
              <button
                type="button"
                onClick={() => void handleDescribePhoto()}
                className="button button-light"
              >
                Описать фото с ИИ
              </button>
            )}
            <button type="button" onClick={clearSourceFile} className="icon-button">
              <Trash2 size={15} />
            </button>
          </div>
        )}

        <textarea
          rows={4}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={inputPlaceholder}
          style={{
            width: "100%",
            border: "none",
            background: "transparent",
            outline: "none",
            resize: "none",
            fontSize: "15.5px",
            fontFamily: "inherit",
            color: "#3b2f2a",
          }}
        />
        {statusMessage && (
          <p className="aim-studio-status" role="status">
            {statusMessage}
          </p>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
          }}
        >
          {!isVoice ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="button button-light"
                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                <ImagePlus size={17} /> Прикрепить фото
              </button>
            </div>
          ) : (
            <span style={{ fontSize: "12.5px", opacity: 0.7 }}>
              Совет: ставьте точки и многоточия для тёплых пауз
            </span>
          )}

          <button
            type="submit"
            disabled={generating || !prompt.trim()}
            className="button button-dark"
            style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
          >
            <Sparkles size={16} />
            {buttonText}
          </button>
        </div>
      </form>

      <div className="aim-studio-note">
        <Sparkles size={17} />
        <span>
          Новые инструменты AI Мир будут появляться здесь. Сейчас доступны создание изображений,
          описание загруженного фото и озвучивание текста.
        </span>
      </div>
    </div>
  );
}
