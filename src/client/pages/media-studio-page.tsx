import {
  ArrowLeft,
  Camera,
  Download,
  ImagePlus,
  LoaderCircle,
  Pause,
  Play,
  Sparkles,
  Trash2,
  Video,
  Volume2,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";

interface MediaStudioPageProps {
  mode: "photo" | "video" | "voice";
}

export function MediaStudioPage({ mode }: MediaStudioPageProps) {
  const isPhoto = mode === "photo";
  const isVoice = mode === "voice";
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [prompt, setPrompt] = useState("");
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [sourceName, setSourceName] = useState<string>("");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [generating, setGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [resultUrl]);

  const togglePlayAudio = () => {
    if (!resultUrl) return;
    if (!audioRef.current) {
      const audio = new Audio(resultUrl);
      audio.onended = () => setIsPlaying(false);
      audioRef.current = audio;
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      void audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSourceName(file.name);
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
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleGenerate = async (event: FormEvent) => {
    event.preventDefault();
    if (!prompt.trim() && !sourcePreview) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
    setGenerating(true);
    setStatusMessage("");
    setResultUrl(null);

    try {
      const response = await fetch("/api/media/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          prompt: prompt.trim(),
          sourceImage: isVoice ? null : sourcePreview,
        }),
      });
      const payload = (await response.json()) as {
        data?: { url?: string; message?: string };
        error?: { message?: string };
      };
      if (!response.ok || payload.error) {
        setStatusMessage(
          payload.error?.message || "Не удалось выполнить запрос. Попробуйте ещё раз.",
        );
        return;
      }
      if (payload.data?.url) setResultUrl(payload.data.url);
      if (payload.data?.message) setStatusMessage(payload.data.message);
    } catch {
      setStatusMessage("Не удалось связаться с сервером генерации.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div style={{ maxWidth: "820px", margin: "0 auto", padding: "20px 16px 220px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px", gap: "12px" }}>
        <Link to="/" className="button button-light" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <ArrowLeft size={16} /> На главную
        </Link>
        <span className="eyebrow" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
          {isPhoto ? <Camera size={15} /> : isVoice ? <Volume2 size={15} /> : <Video size={15} />}
          {isPhoto ? "СТУДИЯ ИИ ФОТО • 5 КРЕДИТОВ" : isVoice ? "СТУДИЯ ИИ ОЗВУЧКА • 3 КРЕДИТА" : "СТУДИЯ ИИ ВИДЕО • 15 КРЕДИТОВ"}
        </span>
      </div>

      <div
        className="mir-glass-card"
        style={{
          minHeight: "300px",
          borderRadius: "24px",
          border: "1px solid rgba(24, 24, 27, 0.1)",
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
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
            <LoaderCircle className="spin" size={34} />
            <strong>
              {isPhoto ? "Создаём изображение..." : isVoice ? "Озвучиваем текст..." : "Создаём видеоролик..."}
            </strong>
            <span style={{ opacity: 0.7, fontSize: "14px" }}>Это займёт несколько секунд</span>
          </div>
        ) : resultUrl ? (
          <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: "14px" }}>
            {isPhoto ? (
              <img src={resultUrl} alt="Результат ИИ" style={{ maxWidth: "100%", maxHeight: "420px", borderRadius: "16px" }} />
            ) : isVoice ? (
              <button
                type="button"
                onClick={togglePlayAudio}
                className="button button-light"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "14px 26px",
                  fontSize: "16px",
                  borderRadius: "999px",
                  border: "1px solid rgba(24, 24, 27, 0.16)",
                }}
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                {isPlaying ? "Пауза" : "Прослушать озвучку"}
              </button>
            ) : (
              <video src={resultUrl} controls style={{ maxWidth: "100%", maxHeight: "420px", borderRadius: "16px" }} />
            )}
            <a
              href={resultUrl}
              download={isPhoto ? "ai-mir-photo.jpg" : isVoice ? "ai-mir-voice.mp3" : "ai-mir-video.mp4"}
              className="button button-dark"
              style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
            >
              <Download size={16} /> Скачать результат
            </a>
          </div>
        ) : (
          <div style={{ maxWidth: "420px", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
            <div className="mir-card-icon-box" style={{ width: "54px", height: "54px" }}>
              {isPhoto ? <Camera size={26} /> : isVoice ? <Volume2 size={26} /> : <Video size={26} />}
            </div>
            <h2 style={{ margin: "4px 0 0", fontSize: "20px" }}>
              {isPhoto ? "Окно готового изображения" : isVoice ? "Окно готовой озвучки" : "Окно готового видео"}
            </h2>
            <p style={{ margin: 0, opacity: 0.72, fontSize: "14.5px" }}>
              {isPhoto
                ? "Прикрепите своё фото для обработки или опишите внизу, какую картинку нужно создать."
                : isVoice
                  ? "Впишите любой текст в поле ниже — нейросеть озвучит его, и вы сможете прослушать и скачать запись."
                  : "Загрузите исходный кадр или опишите сюжет видеоролика в панели ниже."}
            </p>
            {statusMessage && (
              <div style={{ marginTop: "8px", padding: "10px 14px", borderRadius: "12px", background: "rgba(124, 58, 237, 0.1)", fontSize: "13.5px" }}>
                {statusMessage}
              </div>
            )}
          </div>
        )}
      </div>

      <form
        onSubmit={handleGenerate}
        className="mir-glass-card"
        style={{
          borderRadius: "24px",
          border: "1px solid rgba(24, 24, 27, 0.12)",
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {!isVoice && sourcePreview && (
          <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "8px 12px", borderRadius: "14px", background: "rgba(24, 24, 27, 0.05)" }}>
            <img src={sourcePreview} alt="Исходное фото" style={{ width: "48px", height: "48px", objectFit: "cover", borderRadius: "10px" }} />
            <span style={{ flex: 1, fontSize: "13.5px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {sourceName}
            </span>
            <button type="button" onClick={clearSourceFile} className="button button-light" style={{ padding: "6px 10px" }}>
              <Trash2 size={15} />
            </button>
          </div>
        )}

        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            isPhoto
              ? "Опишите желаемое изображение или что изменить на прикреплённом фото..."
              : isVoice
                ? "Введите текст, который нужно озвучить..."
                : "Опишите сюжет, движение камеры и стиль будущего видео..."
          }
          style={{
            width: "100%",
            border: "none",
            background: "transparent",
            outline: "none",
            resize: "none",
            fontSize: "15.5px",
            fontFamily: "inherit",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
          {!isVoice ? (
            <div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="button button-light"
                style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
              >
                <ImagePlus size={17} /> Прикрепить фото
              </button>
            </div>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={generating || (!prompt.trim() && !sourcePreview)}
            className="button button-dark"
            style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
          >
            <Sparkles size={16} />
            {generating ? "Генерация..." : isPhoto ? "Создать фото" : isVoice ? "Озвучить текст" : "Создать видео"}
          </button>
        </div>
      </form>
    </div>
  );
}
