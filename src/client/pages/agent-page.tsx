import { useAgentChat } from "@cloudflare/ai-chat/react";
import { getToolName, isToolUIPart, type UIMessage } from "ai";
import {
  ArrowUp,
  AudioLines,
  BookOpen,
  Camera,
  Check,
  CircleStop,
  Copy,
  Download,
  ImagePlus,
  Keyboard,
  LogOut,
  Menu,
  MessageSquare,
  Mic,
  Plus,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
  Volume2,
  Wrench,
  X,
} from "lucide-react";
import { useAgent } from "agents/react";
import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import { apiRequest } from "../lib/api";
import { useWorkspace } from "../workspace";

type ChatDetail = {
  id: string;
  title: string;
  status: "active" | "archived";
  updatedAt: string;
  agentId: string;
  agentName: string;
  agentDescription: string;
  model: string;
  creditCost: number;
};

type ChatSummary = {
  id: string;
  title: string;
  updatedAt?: string;
};

type Attachment = {
  id: string;
  name: string;
  contentType: string;
  size: number;
};

const suggestions = [
  "Вспомним тёплую историю из детства",
  "Запишем рассказ о родителях или бабушке",
  "Собери мои ответы в красивую главу книги",
];

function MessagePart({ part, isUser }: { part: UIMessage["parts"][number]; isUser: boolean }) {
  if (part.type === "text") {
    return (
      <div
        style={
          isUser
            ? {
                background: "#ffffff",
                color: "#18181b",
                padding: "12px 16px",
                borderRadius: "20px 20px 4px 20px",
                boxShadow: "0 2px 10px rgba(30, 58, 138, 0.06)",
                fontSize: "15.5px",
                lineHeight: 1.5,
                maxWidth: "82%",
                alignSelf: "flex-end",
                whiteSpace: "pre-wrap",
              }
            : {
                background: "transparent",
                color: "#111827",
                padding: "4px 2px",
                fontSize: "16px",
                lineHeight: 1.6,
                whiteSpace: "pre-wrap",
              }
        }
      >
        {part.text}
      </div>
    );
  }
  if (isToolUIPart(part)) {
    return (
      <div className="tool-card">
        <span>
          <Wrench size={14} /> {getToolName(part)}
        </span>
        <strong>{part.state === "output-available" ? "Готово" : "Выполняется"}</strong>
      </div>
    );
  }
  return null;
}

export function AgentPage() {
  const { chatId = "" } = useParams();
  const [chat, setChat] = useState<ChatDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setError("");
    void apiRequest<{ data: ChatDetail }>(`/api/chats/${encodeURIComponent(chatId)}`)
      .then(({ data }) => {
        if (active) setChat(data);
      })
      .catch((caught) => {
        if (active) setError(caught instanceof Error ? caught.message : "Не удалось открыть беседу");
      });
    return () => {
      active = false;
    };
  }, [chatId]);

  if (error) {
    return (
      <div className="route-state" style={{ background: "linear-gradient(180deg, #e8f4ff 0%, #f3efff 100%)", minHeight: "100vh" }}>
        <strong>Беседа недоступна</strong>
        <p>{error}</p>
        <Link className="button button-dark" to="/">
          На главную
        </Link>
      </div>
    );
  }
  if (!chat) {
    return (
      <div className="route-state" style={{ background: "linear-gradient(180deg, #e8f4ff 0%, #f3efff 100%)", minHeight: "100vh" }}>
        <span className="route-loader" />
        <strong>Открываем беседу…</strong>
        <p>Подключаем личного помощника</p>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="route-state" style={{ background: "linear-gradient(180deg, #e8f4ff 0%, #f3efff 100%)", minHeight: "100vh" }}>
          <span className="route-loader" />
          <strong>Открываем беседу…</strong>
        </div>
      }
    >
      <AgentConversation key={chat.id} chat={chat} />
    </Suspense>
  );
}
function AgentConversation({ chat }: { chat: ChatDetail }) {
  const { user, refreshWorkspace, signOut } = useWorkspace();
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const initialQueryRef = useRef(searchParams.get("q") ?? "");
  const initialVoiceRef = useRef(searchParams.get("voice") === "1");
  const autoSentRef = useRef(false);

  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState("");
  const [savedMessageId, setSavedMessageId] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [selectedAttachmentIds, setSelectedAttachmentIds] = useState<string[]>([]);
  const [uploadedPhotoName, setUploadedPhotoName] = useState("");
  const [showPlusMenu, setShowPlusMenu] = useState(false);

  // Боковое меню (Личный кабинет) и окно описания
  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatSummary[]>([]);

  // Книга (Холст) и режим автозаписи
  const [bookOpen, setBookOpen] = useState(false);
  const [bookMode, setBookMode] = useState(false);
  const [bookChapters, setBookChapters] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`family_book_${chat.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Голосовой звонок (режим без рук)
  const [voiceCallOpen, setVoiceCallOpen] = useState(() => initialVoiceRef.current);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [callBanner, setCallBanner] = useState("");

  const voiceCallRef = useRef(voiceCallOpen);
  const bookModeRef = useRef(bookMode);
  const recognitionRef = useRef<any>(null);
  const wakeLockRef = useRef<any>(null);
  const lastSpokenIdRef = useRef("");
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const previousStatus = useRef<string>("ready");

  useEffect(() => {
    bookModeRef.current = bookMode;
  }, [bookMode]);

  useEffect(() => {
    try {
      localStorage.setItem(`family_book_${chat.id}`, JSON.stringify(bookChapters));
    } catch {}
  }, [bookChapters, chat.id]);

  // Загружаем список всех бесед для бокового меню
  useEffect(() => {
    if (!menuOpen) return;
    void apiRequest<{ data: ChatSummary[] }>("/api/chats")
      .then(({ data }) => setChatHistory(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [menuOpen]);

  const addToBook = useCallback((text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setBookChapters((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
  }, []);

  const agent = useAgent({
    agent: "MonetizedAgent",
    name: chat.id,
    onOpen: useCallback(() => setConnected(true), []),
    onClose: useCallback(() => setConnected(false), []),
  });

  const { messages, sendMessage, clearHistory, stop, status, error } = useAgentChat({
    agent,
    experimental_throttle: 80,
  });
  const isStreaming = status === "streaming" || status === "submitted";

  const getMessageText = (message: UIMessage) =>
    message.parts
      .filter((part): part is Extract<typeof part, { type: "text" }> => part.type === "text")
      .map((part) => part.text)
      .join("\n");

  const handleVoiceOrTextCommand = useCallback(
    (spokenText: string) => {
      const lower = spokenText.toLowerCase();
      if (lower.includes("выключи режим книги") || lower.includes("останови запись") || lower.includes("хватит записывать")) {
        setBookMode(false);
        return;
      }
      if (lower.includes("включи режим книги") || lower.includes("записывай в книгу") || lower.includes("начни книгу")) {
        setBookMode(true);
      }
      if (
        lower.includes("сохрани это в книгу") ||
        lower.includes("запиши это в книгу") ||
        lower.includes("сохрани для книги") ||
        lower.includes("добавь в книгу")
      ) {
        const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
        if (lastAssistant) {
          addToBook(getMessageText(lastAssistant));
        }
        setBookMode(true);
      }
    },
    [addToBook, messages]
  );

  const startListening = useCallback(() => {
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) return;
    try {
      recognitionRef.current?.stop();
      const rec = new SpeechRec();
      rec.lang = "ru-RU";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
      rec.onerror = () => setIsListening(false);
      rec.onresult = (event: any) => {
        const spoken = event.results?.[0]?.[0]?.transcript?.trim();
        if (spoken) {
          handleVoiceOrTextCommand(spoken);
          const promptText = bookModeRef.current
            ? `[Режим записи в книгу — красиво оформи воспоминание для главы книги и задай тёплый уточняющий вопрос]: ${spoken}`
            : spoken;
          void sendMessage({ role: "user", parts: [{ type: "text", text: promptText }] });
        }
      };
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
    }
  }, [handleVoiceOrTextCommand, sendMessage]);

  const speakText = useCallback(
    (text: string, autoListenAfter = false) => {
      if (!("speechSynthesis" in window) || !text) return;
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*#_`]/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "ru-RU";
      utterance.rate = 0.96;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        if (autoListenAfter && voiceCallRef.current) {
          startListening();
        }
      };
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [startListening]
  );
  useEffect(() => {
    voiceCallRef.current = voiceCallOpen;
    if (!voiceCallOpen) {
      window.speechSynthesis?.cancel();
      recognitionRef.current?.stop();
      setIsListening(false);
      setIsSpeaking(false);
      wakeLockRef.current?.release().catch(() => {});
      return;
    }

    setCallSeconds(0);
    if ("wakeLock" in navigator) {
      (navigator as any).wakeLock?.request("screen").then((lock: any) => {
        wakeLockRef.current = lock;
      }).catch(() => {});
    }

    if (messages.length === 0) {
      speakText("Привет! Рад тебя слышать. Можем просто поболтать, или скажи «запиши в книгу» — и я соберу твои истории в главы.", true);
    } else {
      startListening();
    }

    const timer = window.setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [voiceCallOpen]);

  const closeVoiceCall = () => {
    const mins = String(Math.floor(callSeconds / 60)).padStart(2, "0");
    const secs = String(callSeconds % 60).padStart(2, "0");
    setCallBanner(`Голосовой чат закончился (${mins}:${secs})`);
    setVoiceCallOpen(false);
  };

  useEffect(() => {
    if (!connected || autoSentRef.current) return;
    const q = initialQueryRef.current.trim();
    if (!q) return;
    autoSentRef.current = true;
    handleVoiceOrTextCommand(q);
    void sendMessage({ role: "user", parts: [{ type: "text", text: q }] });
  }, [connected, handleVoiceOrTextCommand, sendMessage]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, status]);

  useEffect(() => {
    if (previousStatus.current !== "ready" && status === "ready") {
      void refreshWorkspace();
      const last = messages[messages.length - 1];
      if (last && last.role === "assistant" && last.id !== lastSpokenIdRef.current) {
        lastSpokenIdRef.current = last.id;
        const text = getMessageText(last);
        if (bookModeRef.current && text) {
          addToBook(text);
        }
        if (voiceCallRef.current && text) {
          speakText(text, true);
        }
      }
    }
    previousStatus.current = status;
  }, [addToBook, messages, refreshWorkspace, speakText, status]);

  const copyMessage = async (message: UIMessage) => {
    const text = getMessageText(message);
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedMessageId(message.id);
    window.setTimeout(() => setCopiedMessageId(""), 1800);
  };

  const handleSaveToBookButton = (message: UIMessage) => {
    const text = getMessageText(message);
    if (!text) return;
    addToBook(text);
    setSavedMessageId(message.id);
    window.setTimeout(() => setSavedMessageId(""), 1800);
  };

  const handlePhotoPick = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploadedPhotoName(file.name);
    setShowPlusMenu(false);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch(`/api/chats/${encodeURIComponent(chat.id)}/attachments`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (response.ok) {
        const result = (await response.json()) as { data?: Attachment };
        if (result.data) {
          setAttachments((prev) => [result.data!, ...prev]);
          setSelectedAttachmentIds((prev) => [...prev, result.data!.id]);
        }
      }
    } catch {}
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if ((!trimmed && selectedAttachmentIds.length === 0) || isStreaming) return;
    handleVoiceOrTextCommand(trimmed);
    const attachmentNote =
      selectedAttachmentIds.length > 0
        ? `\n[Прикреплено фото: ${attachments
            .filter((item) => selectedAttachmentIds.includes(item.id))
            .map((item) => item.name)
            .join(", ")}]`
        : "";
    const baseText = `${trimmed}${attachmentNote}`.trim();
    const finalText = bookModeRef.current
      ? `[Режим записи в книгу — красиво оформи воспоминание для главы книги]: ${baseText}`
      : baseText;
    setInput("");
    setSelectedAttachmentIds([]);
    setUploadedPhotoName("");
    await sendMessage({
      role: "user",
      parts: [{ type: "text", text: finalText }],
    });
  };

  const downloadBookFile = () => {
    const content = bookChapters.join("\n\n— • —\n\n");
    const blob = new Blob([`КНИГА ВОСПОМИНАНИЙ\n\n${content}`], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Моя_книга_воспоминаний.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const formattedTimer = `${String(Math.floor(callSeconds / 60)).padStart(2, "0")}:${String(callSeconds % 60).padStart(2, "0")}`;

  if (voiceCallOpen) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(180deg, #dff0ff 0%, #ede9fe 55%, #ffffff 100%)",
          color: "#111827",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "20px 18px 34px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button
            type="button"
            onClick={() => setBookMode((prev) => !prev)}
            style={{
              border: "none",
              borderRadius: "999px",
              padding: "9px 14px",
              background: bookMode ? "#172554" : "rgba(255,255,255,0.85)",
              color: bookMode ? "#ffffff" : "#1e293b",
              fontSize: "13px",
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              cursor: "pointer",
            }}
          >
            <BookOpen size={15} />
            {bookMode ? "Запись в книгу: ВКЛ" : "Запись в книгу: ВЫКЛ"}
          </button>

          <button
            type="button"
            onClick={closeVoiceCall}
            title="Переключиться на текст"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              border: "none",
              background: "rgba(255,255,255,0.85)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <Keyboard size={18} />
          </button>
        </div>

        <div style={{ textAlign: "center", padding: "0 12px" }}>
          <div
            style={{
              width: "120px",
              height: "120px",
              borderRadius: "50%",
              margin: "0 auto 22px",
              background: isSpeaking
                ? "radial-gradient(circle, #60a5fa 0%, #a78bfa 100%)"
                : isListening
                ? "radial-gradient(circle, #34d399 0%, #3b82f6 100%)"
                : "radial-gradient(circle, #93c5fd 0%, #ddd6fe 100%)",
              boxShadow: "0 16px 40px rgba(99, 102, 241, 0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
            }}
          >
            <AudioLines size={44} />
          </div>

          <h2 style={{ margin: "0 0 8px", fontSize: "22px", fontWeight: 700 }}>
            {isSpeaking ? "Помощник отвечает…" : isListening ? "Слушаю вас…" : "Готов к разговору"}
          </h2>
          <p style={{ margin: "0 0 6px", fontSize: "14px", color: "#4b5563" }}>
            Можете положить телефон рядом и говорить свободно. Скажите «запиши в книгу», чтобы сохранить историю.
          </p>
          <span style={{ fontSize: "13px", color: "#64748b" }}>{formattedTimer}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "18px" }}>
          <button
            type="button"
            onClick={() => {
              window.speechSynthesis?.cancel();
              startListening();
            }}
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              border: "none",
              background: "#ffffff",
              color: "#1e293b",
              boxShadow: "0 6px 20px rgba(15, 23, 42, 0.1)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
            title="Сказать сейчас"
          >
            <Mic size={24} />
          </button>

          <button
            type="button"
            onClick={closeVoiceCall}
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              border: "none",
              background: "#ef4444",
              color: "#ffffff",
              boxShadow: "0 8px 24px rgba(239, 68, 68, 0.35)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
            title="Завершить звонок"
          >
            <X size={28} />
          </button>
        </div>
      </div>
    );
  }
