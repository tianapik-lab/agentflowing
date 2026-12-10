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
    <div style={{ maxWidth: "820px", margin: "0 auto", padding: "20px 16px 150px" }}>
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
                onClick={() => fileInputRef.current?.click()}
                className="button button-light"
                style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}
              >
                <ImagePlus size={17} /> Прикрепить фото
              </button>
            </div>
          ) : (
            <div />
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
