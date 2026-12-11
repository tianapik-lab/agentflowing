import { useAgentChat } from "@cloudflare/ai-chat/react";
import { getToolName, isToolUIPart, type UIMessage } from "ai";
import {
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  CircleStop,
  Coins,
  Copy,
  FileText,
  Mic,
  MicOff,
  MoreHorizontal,
  Paperclip,
  PanelRight,
  RotateCcw,
  Sparkles,
  Volume2,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { useAgent } from "agents/react";
import { Suspense, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Trans, useTranslation } from "react-i18next";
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
  "Начать книгу воспоминаний о родителях и бабушке",
  "Собрать мои ответы в красивую главу книги",
  "Нарисовать тёплую иллюстрацию к нашей истории",
];

function MessagePart({ part, isUser }: { part: UIMessage["parts"][number]; isUser: boolean }) {
  const { t } = useTranslation();
  if (part.type === "text") {
    return <div className={isUser ? "chat-bubble user" : "chat-bubble assistant"}>{part.text}</div>;
  }
  if (isToolUIPart(part)) {
    return (
      <div className="tool-card">
        <span>
          <Wrench size={14} /> {getToolName(part)}
        </span>
        <strong>{part.state === "output-available" ? t("Completed") : t("Running")}</strong>
      </div>
    );
  }
  return null;
}

export function AgentPage() {
  const { t } = useTranslation();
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
        if (active) setError(caught instanceof Error ? caught.message : t("Could not load chat"));
      });
    return () => {
      active = false;
    };
  }, [chatId, t]);

  if (error) {
    return (
      <div className="route-state">
        <strong>{t("Conversation unavailable")}</strong>
        <p>{error}</p>
        <Link className="button button-light" to="/app">
          {t("Back to dashboard")}
        </Link>
      </div>
    );
  }
  if (!chat) {
    return (
      <div className="route-state">
        <span className="route-loader" />
        <strong>Открываем ваш дневник воспоминаний…</strong>
        <p>Подключаем личного биографа</p>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="route-state">
          <span className="route-loader" />
          <strong>Открываем ваш дневник воспоминаний…</strong>
          <p>Подключаем личного биографа</p>
        </div>
      }
    >
      <AgentConversation key={chat.id} chat={chat} />
    </Suspense>
  );
}
function AgentConversation({ chat }: { chat: ChatDetail }) {
  const { t } = useTranslation();
  const { refreshWorkspace } = useWorkspace();
  const location = useLocation();
  const initialQueryRef = useRef(new URLSearchParams(location.search).get("q") ?? "");
  const autoSentRef = useRef(false);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [selectedAttachmentIds, setSelectedAttachmentIds] = useState<string[]>([]);
  const [showAttachments, setShowAttachments] = useState(false);

  const [handsFree, setHandsFree] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const handsFreeRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const wakeLockRef = useRef<any>(null);
  const lastSpokenIdRef = useRef("");

  useEffect(() => {
    handsFreeRef.current = handsFree;
    if (handsFree) {
      if ("wakeLock" in navigator) {
        (navigator as any).wakeLock?.request("screen").then((lock: any) => {
          wakeLockRef.current = lock;
        }).catch(() => {});
      }
    } else {
      window.speechSynthesis?.cancel();
      recognitionRef.current?.stop();
      setIsListening(false);
      wakeLockRef.current?.release().catch(() => {});
    }
  }, [handsFree]);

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
      rec.onend = () => {
        setIsListening(false);
      };
      rec.onerror = () => {
        setIsListening(false);
      };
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
    utterance.rate = 0.98;
    utterance.onend = () => {
      if (autoListenAfter && handsFreeRef.current) {
        startListening();
      }
    };
    window.speechSynthesis.speak(utterance);
  }, [startListening]);

  useEffect(() => {
    if (connected && !autoSentRef.current && initialQueryRef.current.trim() && messages.length === 0) {
      autoSentRef.current = true;
      const q = initialQueryRef.current.trim();
      initialQueryRef.current = "";
      void sendMessage({ role: "user", parts: [{ type: "text", text: q }] });
    }
  }, [connected, messages.length, sendMessage]);

  useEffect(() => {
    if (!handsFree || isStreaming || messages.length === 0) return;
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
  }, [handsFree, isStreaming, messages, speakText]);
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
  }, [messages]);

  useEffect(() => {
    const wasRunning =
      previousStatus.current === "streaming" || previousStatus.current === "submitted";
    if (wasRunning && !isStreaming) void refreshWorkspace();
    previousStatus.current = status;
  }, [isStreaming, refreshWorkspace, status]);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput("");
    void sendMessage(
      { role: "user", parts: [{ type: "text", text }] },
      { body: { assetIds: selectedAttachmentIds } },
    );
    setSelectedAttachmentIds([]);
    setShowAttachments(false);
  };

  const copyMessage = async (message: UIMessage) => {
    const text = message.parts
      .filter((part): part is Extract<typeof part, { type: "text" }> => part.type === "text")
      .map((part) => part.text)
      .join("\n");
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedMessageId(message.id);
    window.setTimeout(() => setCopiedMessageId(""), 1500);
  };
const getMessageText = (message: UIMessage) =>
    message.parts
      .filter((part): part is Extract<typeof part, { type: "text" }> => part.type === "text")
      .map((part) => part.text)
      .join("\n");

  return (
   
  <div className="agent-workspace">
      <header className="agent-header">
         
          
        <BookOpen size={18} />
          <div>
            <h1>{chat.agentName}</h1>
            <span>
              <i className={connected ? "online" : ""} />
              {connected ? "На связи" : "Подключение..."}
            </span>
          </div>
          <button type="button">
            <ChevronDown size={15} />
          </button>
      
        <div className="agent-header-actions">
          <button
            type="button"
            onClick={() => setHandsFree((prev) => !prev)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 12px",
              borderRadius: "999px",
              border: handsFree ? "1px solid #9c7a54" : "1px solid rgba(59,47,42,0.2)",
              background: handsFree ? "#3b2f2a" : "#ffffff",
              color: handsFree ? "#e5c185" : "#3b2f2a",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
            title="Разговаривать голосом без рук, как с Алисой"
          >
            {handsFree ? <Mic size={14} /> : <MicOff size={14} />}
            <span>{handsFree ? (isListening ? "Слушаю вас..." : "Беседа вкл") : "Живая беседа"}</span>
          </button>
          <button
            className="icon-button"
            onClick={clearHistory}
            type="button"
            title={t("Clear conversation")}
          >
            <RotateCcw size={17} />
          </button>
          <button className="icon-button" type="button" title={t("Toggle inspector")}>
            <PanelRight size={17} />
          </button>
          <button className="icon-button" type="button">
            <MoreHorizontal size={18} />
          </button>
        </div>
      </header>
      <div className="agent-content">
        <section className="chat-stage">
          <div className="chat-scroll">
            <div className="chat-inner">
              {messages.length === 0 ? (
                <div className="chat-empty">
                  <span className="chat-empty-icon">
                    <BookOpen size={28} />
                  </span>
                  <span className="eyebrow">КНИГА СЕМЬИ • ЛИЧНЫЙ БИОГРАФ</span>
                  <h2>Расскажите историю — я превращу её в книгу</h2>
                  <p>Нажмите «Живая беседа» сверху, чтобы говорить вслух без рук, или выберите тему ниже.</p>

                  <div className="suggestion-list">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => {
                          void sendMessage({ role: "user", parts: [{ type: "text", text: suggestion }] });
                        }}
                        type="button"
                      >
                        <Sparkles size={14} /> {suggestion}
                        <ArrowUp size={14} />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="message-list">
                  {messages.map((message) => {
                    const isUser = message.role === "user";
                    const fullText = getMessageText(message);
                    return (
                      <div className={isUser ? "message-row user" : "message-row assistant"} key={message.id}>
                        {!isUser && (
                          <span className="message-avatar">
                            <BookOpen size={15} />
                          </span>
                        )}
                        <div className="message-stack">
                          {message.parts.map((part, index) => (
                            <MessagePart
                              key={`${message.id}-${index}`}
                              part={part}
                              isUser={isUser}
                            />
                          ))}
                          {!isUser && fullText && (
                            <div className="message-actions" style={{ display: "flex", gap: "6px" }}>
                              <button
                                onClick={() => speakText(fullText, false)}
                                type="button"
                                title="Прослушать на русском"
                              >
                                <Volume2 size={14} />
                              </button>
                              <button
                                onClick={() => void copyMessage(message)}
                                type="button"
                                title={t("Copy response")}
                              >
                                {copiedMessageId === message.id ? (
                                  <Check size={14} />
                                ) : (
                                  <Copy size={14} />
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {isStreaming && (
                    <div className="streaming-indicator">
                      <span />
                      <span />
                      <span /> Биограф записывает…
                    </div>
                  )}
                  {error && <div className="inline-error">{error.message}</div>}
                  <div ref={endRef} />
                </div>
              )}
            </div>
          </div>

          <form className="agent-composer" onSubmit={submit}>
            {selectedAttachmentIds.length > 0 && (
              <div className="selected-attachments">
                {selectedAttachmentIds.map((id) => {
                  const asset = attachments.find((item) => item.id === id);
                  if (!asset) return null;
                  return (
                    <span key={asset.id}>
                      <FileText size={12} /> {asset.name}
                      <button
                        aria-label={t("Remove attachment")}
                        onClick={() =>
                          setSelectedAttachmentIds((current) =>
                            current.filter((item) => item !== id),
                          )
                        }
                        type="button"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
            <div className="agent-composer-box">
              <textarea
                aria-label={t("Message")}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    submit();
                  }
                }}
                placeholder={isListening ? "Говорите, я внимательно слушаю..." : "Напишите ответ или нажмите микрофон..."}
              />
              <div className="composer-footer">
                <div>
                  <button
                    className={showAttachments ? "icon-button active" : "icon-button"}
                    onClick={() => setShowAttachments((current) => !current)}
                    type="button"
                    title="Прикрепить фото или заметки"
                  >
                    <Paperclip size={17} />
                  </button>
                  <button
                    className={isListening ? "icon-button active" : "icon-button"}
                    onClick={() => startListening()}
                    type="button"
                    title="Надиктовать голосом"
                  >
                    <Mic size={17} />
                  </button>
                  <span
                    title={t(
                      "Each continuation reserves and settles credits on the durable agent.",
                    )}
                  >
                    <Zap size={13} /> {chat.creditCost}{" "}
                    {t(chat.creditCost === 1 ? "credit" : "credits")}
                  </span>
                </div>
                {isStreaming ? (
                  <button className="send-button stop" onClick={stop} type="button">
                    <CircleStop size={18} />
                  </button>
                ) : (
                  <button
                    className="send-button"
                    disabled={!input.trim()}
                    type="submit"
                  >
                    <ArrowUp size={18} />
                  </button>
                )}
              </div>
            </div>
            {showAttachments && (
              <div className="attachment-tray">
                <div>
                  <strong>{t("Workspace documents")}</strong>
                  <small>{t("Select up to four files for this turn.")}</small>
                </div>
                <div className="attachment-grid">
                  {attachments.map((asset) => {
                    const selected = selectedAttachmentIds.includes(asset.id);
                    return (
                      <button
                        className={selected ? "attachment-item selected" : "attachment-item"}
                        key={asset.id}
                        onClick={() =>
                          setSelectedAttachmentIds((current) => {
                            if (current.includes(asset.id)) {
                              return current.filter((item) => item !== asset.id);
                            }
                            return [...current, asset.id].slice(0, 4);
                          })
                        }
                        type="button"
                      >
                        <FileText size={14} />
                        <span>
                          <strong>{asset.name}</strong>
                          <small>{Math.max(1, Math.round(asset.size / 1024))} KB</small>
                        </span>
                        {selected && <Check size={14} />}
                      </button>
                    );
                  })}
                  {attachments.length === 0 && (
                    <p>
                      <Trans
                        components={{ settings: <Link to="/app/settings" /> }}
                        i18nKey="Upload files in <settings>Settings</settings> first."
                      />
                    </p>
                  )}
                </div>
              </div>
            )}
            <small>Книга Семьи бережно сохраняет ваши воспоминания в закрытом архиве.</small>
          </form>
        </section>

        <aside className="run-inspector">
          <div className="inspector-heading">
            <span className="eyebrow">{t("Execution trace")}</span>
            <button className="icon-button" type="button">
              <MoreHorizontal size={17} />
            </button>
          </div>
          <div className="inspector-section">
            <h3>{t("Current run")}</h3>
            <div className="run-status">
              <span className={isStreaming ? "pulse" : ""}>
                <Zap size={15} />
              </span>
              <div>
                <strong>{isStreaming ? t("Streaming response") : t("Ready")}</strong>
                <small>
                  {isStreaming ? t("Streaming live tokens…") : t("Waiting for next prompt")}
                </small>
              </div>
            </div>
          </div>
          <div className="inspector-section">
            <h3>{t("Usage")}</h3>
            <div>
              <span>
                <Coins size={14} /> {t("Messages")}
              </span>
              <strong>{messages.filter((message) => message.role === "user").length}</strong>
            </div>
            <div>
              <span>
                <Zap size={14} /> {t("Model")}
              </span>
              <strong>{chat.model.split("/").at(-1)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
