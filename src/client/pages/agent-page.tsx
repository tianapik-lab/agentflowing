import { useAgentChat } from "@cloudflare/ai-chat/react";
import { getToolName, isToolUIPart, type UIMessage } from "ai";
import {
  ArrowUp,
  AudioLines,
  Camera,
  Check,
  CircleStop,
  Copy,
  FileText,
  ImagePlus,
  Keyboard,
  Menu,
  Mic,
  Plus,
  RotateCcw,
  Share2,
  Sparkles,
  Volume2,
  Wrench,
  X,
} from "lucide-react";
import { useAgent } from "agents/react";
import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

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

type Attachment = {
  id: string;
  name: string;
  contentType: string;
  size: number;
};

const suggestions = [
  "Вспомним тёплую историю из детства",
  "Запишем рассказ о родителях или бабушке",
  "Соберём мои ответы в красивую главу книги",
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
              }
            : {
                background: "transparent",
                color: "#111827",
                padding: "4px 2px",
                fontSize: "16px",
                lineHeight: 1.6,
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
      <div className="route-state" style={{ background: "linear-gradient(180deg, #eff8ff 0%, #f5f3ff 100%)", minHeight: "100vh" }}>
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
      <div className="route-state" style={{ background: "linear-gradient(180deg, #eff8ff 0%, #f5f3ff 100%)", minHeight: "100vh" }}>
        <span className="route-loader" />
        <strong>Открываем беседу…</strong>
        <p>Подключаем личного помощника</p>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="route-state" style={{ background: "linear-gradient(180deg, #eff8ff 0%, #f5f3ff 100%)", minHeight: "100vh" }}>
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
  const { refreshWorkspace } = useWorkspace();
  const location = useLocation();
  const initialQueryRef = useRef(new URLSearchParams(location.search).get("q") ?? "");
  const autoSentRef = useRef(false);

  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [selectedAttachmentIds, setSelectedAttachmentIds] = useState<string[]>([]);
  const [uploadedPhotoName, setUploadedPhotoName] = useState("");
  const [showPlusMenu, setShowPlusMenu] = useState(false);

  const [voiceCallOpen, setVoiceCallOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [callBanner, setCallBanner] = useState("");

  const voiceCallRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const wakeLockRef = useRef<any>(null);
  const lastSpokenIdRef = useRef("");
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const previousStatus = useRef<string>("ready");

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
          void sendMessage({ role: "user", parts: [{ type: "text", text: spoken }] });
        }
      };
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setIsListening(false);
    }
  }, [sendMessage]);

  const speakText = useCallback((text: string, autoListenAfter = false) => {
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
  }, [startListening]);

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
      speakText("Привет! Рад тебя слышать, расскажи, о чём мы сегодня запишем историю?", true);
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
    if (connected && !autoSentRef.current && initialQueryRef.current.trim() && messages.length === 0) {
      autoSentRef.current = true;
      const q = initialQueryRef.current.trim();
      initialQueryRef.current = "";
      void sendMessage({ role: "user", parts: [{ type: "text", text: q }] });
    }
  }, [connected, messages.length, sendMessage]);

  useEffect(() => {
    if (!voiceCallOpen || isStreaming || messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg.role !== "assistant" || lastSpokenIdRef.current === lastMsg.id) return;
    const text = lastMsg.parts
      .filter((part): part is Extract<typeof part, { type: "text" }> => part.type === "text")
      .map((part) => part.text)
      .join("\n");
    if (text) {
      lastSpokenIdRef.current = lastMsg.id;
      speakText(text, true);
    }
  }, [voiceCallOpen, isStreaming, messages, speakText]);
  useEffect(() => {
    void apiRequest<{ data: Attachment[] }>("/api/files")
      .then(({ data }) =>
        setAttachments(
          data.filter((item) =>
            ["application/json", "text/csv", "text/markdown", "text/plain"].includes(
              item.contentType,
            ),
          ),
        ),
      )
      .catch(() => setAttachments([]));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, callBanner]);

  useEffect(() => {
    const wasRunning =
      previousStatus.current === "streaming" || previousStatus.current === "submitted";
    if (wasRunning && !isStreaming) void refreshWorkspace();
    previousStatus.current = status;
  }, [isStreaming, refreshWorkspace, status]);

  const handlePhotoPick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadedPhotoName(file.name);
    setShowPlusMenu(false);
  };

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const raw = input.trim();
    if ((!raw && !uploadedPhotoName) || isStreaming) return;
    const text = uploadedPhotoName
      ? `${raw ? `${raw}\n` : ""}[Прикреплено семейное фото: ${uploadedPhotoName}]`
      : raw;
    setInput("");
    setUploadedPhotoName("");
    void sendMessage(
      { role: "user", parts: [{ type: "text", text }] },
      { body: { assetIds: selectedAttachmentIds } },
    );
    setSelectedAttachmentIds([]);
    setShowPlusMenu(false);
  };

  const getMessageText = (message: UIMessage) =>
    message.parts
      .filter((part): part is Extract<typeof part, { type: "text" }> => part.type === "text")
      .map((part) => part.text)
      .join("\n");

  const copyMessage = async (message: UIMessage) => {
    const text = getMessageText(message);
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedMessageId(message.id);
    window.setTimeout(() => setCopiedMessageId(""), 1500);
  };

  const shareMessage = async (message: UIMessage) => {
    const text = getMessageText(message);
    if (!text) return;
    if (navigator.share) {
      await navigator.share({ title: "Книга памяти", text }).catch(() => {});
    } else {
      await copyMessage(message);
    }
  };

  const lastAssistantText =
    [...messages]
      .reverse()
      .find((m) => m.role === "assistant")
      ?.parts.filter((part): part is Extract<typeof part, { type: "text" }> => part.type === "text")
      .map((part) => part.text)
      .join("\n") || "Привет! Рад тебя слышать, как у тебя дела? Расскажи свою историю.";

  if (voiceCallOpen) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(180deg, #98e5fa 0%, #c8f0fc 45%, #ede4ff 100%)",
          color: "#111827",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "24px 20px 32px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center" }}>
          <span
            style={{
              background: "#18181b",
              color: "#ffffff",
              padding: "10px 18px",
              borderRadius: "999px",
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            {isSpeaking ? "Помощник говорит..." : isListening ? "Слушаю тебя..." : "Живой разговор"}
          </span>
        </div>

        <div style={{ maxWidth: "560px", margin: "0 auto", width: "100%", padding: "20px 8px" }}>
          <p style={{ fontSize: "clamp(1.45rem, 5vw, 2rem)", fontWeight: 500, lineHeight: 1.38, margin: 0 }}>
            {lastAssistantText}
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <button
              type="button"
              onClick={closeVoiceCall}
              title="Вернуться к клавиатуре"
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "50%",
                border: "none",
                background: "rgba(255,255,255,0.75)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <Keyboard size={22} />
            </button>

            <button
              type="button"
              onClick={() => startListening()}
              title="Говорить"
              style={{
                width: "92px",
                height: "56px",
                borderRadius: "999px",
                border: isListening ? "2px solid #1d4ed8" : "none",
                background: isListening ? "#ffffff" : "rgba(255,255,255,0.85)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
              }}
            >
              <Mic size={24} />
            </button>

            <button
              type="button"
              onClick={closeVoiceCall}
              title="Завершить разговор"
              style={{
                width: "54px",
                height: "54px",
                borderRadius: "50%",
                border: "none",
                background: "rgba(255,255,255,0.75)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <X size={22} />
            </button>
          </div>
          <small style={{ fontSize: "12px", opacity: 0.65 }}>
            Книга Семьи бережно записывает ваши воспоминания
          </small>
        </div>
      </div>
    );
  }
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #f4f9fd 0%, #eef6fc 55%, #e5e8fb 100%)",
        color: "#111827",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 16px",
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        <Link
          to="/app"
          title="Личный кабинет"
          style={{
            width: "42px",
            height: "42px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.85)",
            boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#18181b",
          }}
        >
          <Menu size={20} />
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Link
            to="/app/new"
            title="Новая беседа"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.85)",
              boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#18181b",
            }}
          >
            <Plus size={19} />
          </Link>
          <button
            type="button"
            onClick={clearHistory}
            title="Очистить чат"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              border: "none",
              background: "rgba(255,255,255,0.85)",
              boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#18181b",
              cursor: "pointer",
            }}
          >
            <RotateCcw size={17} />
          </button>
        </div>
      </header>

      <div style={{ flex: 1, maxWidth: "720px", width: "100%", margin: "0 auto", padding: "8px 16px 24px", display: "flex", flexDirection: "column" }}>
        {messages.length === 0 ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", padding: "24px 8px" }}>
            <h2 style={{ fontSize: "24px", fontWeight: 700, margin: "0 0 8px", color: "#111827" }}>
              Привет! Рад тебя слышать
            </h2>
            <p style={{ fontSize: "15px", color: "#4b5563", maxWidth: "420px", margin: "0 0 24px", lineHeight: 1.5 }}>
              Нажми «Общаться голосом» внизу, чтобы поговорить вслух, или выбери подсказку:
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", width: "100%", maxWidth: "460px" }}>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void sendMessage({ role: "user", parts: [{ type: "text", text: suggestion }] })}
                  style={{
                    background: "rgba(255,255,255,0.85)",
                    border: "1px solid rgba(0,0,0,0.06)",
                    borderRadius: "14px",
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: "14px",
                    color: "#1f2937",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span>{suggestion}</span>
                  <Sparkles size={14} style={{ color: "#3b82f6" }} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "18px", paddingBottom: "16px" }}>
            {messages.map((message) => {
              const isUser = message.role === "user";
              const fullText = getMessageText(message);
              return (
                <div
                  key={message.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: isUser ? "flex-end" : "flex-start",
                    gap: "6px",
                  }}
                >
                  {message.parts.map((part, index) => (
                    <MessagePart key={`${message.id}-${index}`} part={part} isUser={isUser} />
                  ))}
                  {fullText && (
                    <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "2px 4px", color: "#6b7280" }}>
                      {!isUser && (
                        <button type="button" onClick={() => speakText(fullText, false)} title="Прослушать" style={{ border: "none", background: "transparent", cursor: "pointer", color: "inherit", padding: 2 }}>
                          <Volume2 size={17} />
                        </button>
                      )}
                      <button type="button" onClick={() => void copyMessage(message)} title="Копировать" style={{ border: "none", background: "transparent", cursor: "pointer", color: "inherit", padding: 2 }}>
                        {copiedMessageId === message.id ? <Check size={17} /> : <Copy size={17} />}
                      </button>
                      <button type="button" onClick={() => void shareMessage(message)} title="Поделиться" style={{ border: "none", background: "transparent", cursor: "pointer", color: "inherit", padding: 2 }}>
                        <Share2 size={17} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {callBanner && (
              <div style={{ textAlign: "center", fontSize: "12.5px", color: "#6b7280", padding: "4px 0" }}>
                {callBanner}
              </div>
            )}

            {isStreaming && (
              <div style={{ fontSize: "14px", color: "#4b5563" }}>
                Помощник записывает историю…
              </div>
            )}
            {error && <div className="inline-error">{error.message}</div>}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <div style={{ maxWidth: "720px", width: "100%", margin: "0 auto", padding: "0 12px 14px", position: "sticky", bottom: 0 }}>
        {showPlusMenu && (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "20px",
              padding: "16px",
              marginBottom: "10px",
              boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
            }}
          >
            <div style={{ display: "flex", gap: "16px", justifyContent: "space-around", marginBottom: attachments.length > 0 ? "14px" : 0 }}>
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                style={{ border: "none", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px", color: "#111827" }}
              >
                <span style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#f3f4f6", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <ImagePlus size={20} />
                </span>
                <span>Галерея</span>
              </button>

              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                style={{ border: "none", background: "transparent", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "13px", color: "#111827" }}
              >
                <span style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#f3f4f6", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <Camera size={20} />
                </span>
                <span>Камера</span>
              </button>

              <Link
                to="/app/photo"
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", fontSize: "13px", color: "#111827" }}
              >
                <span style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#f3f4f6", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <Sparkles size={20} />
                </span>
                <span>Оживить фото</span>
              </Link>
            </div>

            {attachments.length > 0 && (
              <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: "10px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {attachments.map((asset) => {
                  const selected = selectedAttachmentIds.includes(asset.id);
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() =>
                        setSelectedAttachmentIds((cur) =>
                          cur.includes(asset.id) ? cur.filter((id) => id !== asset.id) : [...cur, asset.id],
                        )
                      }
                      style={{
                        border: selected ? "1px solid #2563eb" : "1px solid #e5e7eb",
                        background: selected ? "#eff6ff" : "#f9fafb",
                        borderRadius: "10px",
                        padding: "5px 10px",
                        fontSize: "12px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        cursor: "pointer",
                      }}
                    >
                      <FileText size={12} /> {asset.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoPick}
          style={{ display: "none" }}
        />

        <form
          onSubmit={submit}
          style={{
            background: "#ffffff",
            borderRadius: "26px",
            padding: "12px 14px",
            boxShadow: "0 6px 24px rgba(15, 23, 42, 0.08)",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          {uploadedPhotoName && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#eff6ff", color: "#1e40af", padding: "4px 10px", borderRadius: "10px", fontSize: "12px", alignSelf: "flex-start" }}>
              <ImagePlus size={13} />
              <span>{uploadedPhotoName}</span>
              <button type="button" onClick={() => setUploadedPhotoName("")} style={{ border: "none", background: "transparent", cursor: "pointer", padding: 0 }}>
                <X size={13} />
              </button>
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              type="button"
              onClick={() => setShowPlusMenu((prev) => !prev)}
              title="Добавить фото или файл"
              style={{
                border: "none",
                background: "transparent",
                color: "#4b5563",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                padding: "4px",
              }}
            >
              <Plus size={22} />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? "Говорите, я слушаю..." : "Спросите или расскажите историю..."}
              style={{
                flex: 1,
                border: "none",
                background: "transparent",
                outline: "none",
                fontSize: "15.5px",
                color: "#111827",
                minWidth: 0,
              }}
            />

            <button
              type="button"
              onClick={() => startListening()}
              title="Надиктовать голосом"
              style={{
                border: "none",
                background: "transparent",
                color: isListening ? "#2563eb" : "#4b5563",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                padding: "4px",
              }}
            >
              <Mic size={21} />
            </button>

            {(input.trim() || uploadedPhotoName || isStreaming) && (
              isStreaming ? (
                <button
                  type="button"
                  onClick={stop}
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    border: "none",
                    background: "#ef4444",
                    color: "#ffffff",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <CircleStop size={18} />
                </button>
              ) : (
                <button
                  type="submit"
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    border: "none",
                    background: "#172554",
                    color: "#ffffff",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <ArrowUp size={18} />
                </button>
              )
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingLeft: "4px" }}>
            <span style={{ fontSize: "12.5px", color: "#6b7280" }}>
              Книга памяти • {connected ? "на связи" : "подключение"}
            </span>

            <button
              type="button"
              onClick={() => setVoiceCallOpen(true)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <span style={{ fontSize: "12px", lineHeight: 1.15, textAlign: "right", color: "#4b5563", fontWeight: 500 }}>
                Общаться<br />голосом
              </span>
              <span
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  background: "#172554",
                  color: "#ffffff",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(23, 37, 84, 0.25)",
                }}
              >
                <AudioLines size={19} />
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
