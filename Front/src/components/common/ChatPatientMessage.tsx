import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Bot, X, Send } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { askPatientInfo } from "@/services/patients.service";
import type { ChatMessage, PatientChatWidgetProps } from "@/types/patient";

const markdownComponents: Components = {
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-bold">{children}</strong>,
  ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">{children}</ol>,
  li: ({ children }) => <li>{children}</li>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-hp-green underline">
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="mb-2 overflow-x-auto">
      <table className="w-full border-collapse text-xs">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border border-border px-2 py-1 text-left font-semibold">{children}</th>,
  td: ({ children }) => <td className="border border-border px-2 py-1 align-top">{children}</td>,
};

export default function PatientChatWidget({ patientId }: PatientChatWidgetProps) {

  const [isChatOpen, setIsChatOpen] = useState(false);

  const [question, setQuestion] = useState<string>("");

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  //ref al final de la lista de mensajes, para hacer auto scroll
  const bottomRef = useRef<HTMLDivElement>(null);

  //mutation para preguntar a la IA y guardar el par pregunta respuesta
  const askMutation = useMutation({
    mutationFn: (question: string) => askPatientInfo(patientId, question),
    onSuccess: (answer, question) => {
      setChatMessages((prevMessages) => [...prevMessages, { question, answer }]);
      setQuestion("");
    },
  });

  //cada vez que cambian los mensajes o el estado de carga, scrolleo al fondo
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, askMutation.isPending]);

  //dispara la pregunta si el input no esta vacio
  function handleAskQuestion() {
    if (question.trim() === "") {
      return;
    }
    askMutation.mutate(question);
  }

  //permite enviar con la tecla Enter
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      handleAskQuestion();
    }
  }

  return (
    <>
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="group fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-2xl bg-hp-green text-white shadow-xl shadow-hp-green/30 hover:bg-hp-green-dark"
          aria-label="Open Healthper A.I"
          title="Healthper A.I"
        >
          <Bot size={26} className="transition-transform group-hover:rotate-6" />
        </button>
      )}

      {isChatOpen && (
        <div className="card fixed bottom-6 right-6 z-50 flex h-[620px] max-h-[80vh] w-[90vw] max-w-[380px] animate-pop flex-col overflow-hidden rounded-2xl shadow-2xl">
          <div className="flex items-center justify-between bg-hp-green-dark px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="rounded-lg bg-white/10 p-2">
                <Bot size={20} className="text-white" />
              </span>
              <div>
                <p className="text-lg font-semibold leading-tight">Healthper A.I</p>
                <p className="text-[13px] text-hp-mint">Answers come from this patient's history</p>
              </div>
            </div>
            <button onClick={() => setIsChatOpen(false)} className="rounded-full p-1.5 text-hp-mint-light hover:bg-white/10 hover:text-white" aria-label="Close chat">
              <X size={18} />
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto bg-hp-paper p-4">
            {chatMessages.length === 0 && !askMutation.isPending && (
              <div className="my-auto px-4 text-center">
                <p className="section-title">What do you want to know?</p>
                <p className="mt-1 text-sm text-hp-ink-2">Ask about past visits, medications or why a treatment changed.</p>
              </div>
            )}

            {chatMessages.map((msg, index) => (
              <div key={index} className="flex animate-pop flex-col gap-3">
                <p className="max-w-[85%] self-end rounded-2xl rounded-br-xs bg-hp-green px-4 py-3 text-sm text-white">{msg.question}</p>
                <div className="card max-w-[90%] self-start rounded-2xl rounded-bl-xs px-4 py-3 text-sm">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                    {msg.answer}
                  </ReactMarkdown>
                </div>
              </div>
            ))}

            {askMutation.isPending && (
              <div className="card flex items-center gap-1.5 self-start rounded-2xl rounded-bl-xs px-4 py-4" aria-label="Looking for the answer">
                {[0, 200, 400].map((delay) => (
                  <span key={delay} className="h-2 w-2 animate-dot rounded-full bg-hp-green" style={{ animationDelay: `${delay}ms` }} />
                ))}
              </div>
            )}

            {askMutation.isError && <p className="alert-error text-center">Something went wrong. Please try again.</p>}

            <div ref={bottomRef} />
          </div>

          <div className="flex items-center gap-2 border-t border-border p-3">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Why did we change the medication?"
              className="field mt-0 rounded-full px-4"
            />
            <button
              onClick={handleAskQuestion}
              disabled={askMutation.isPending || !question.trim()}
              className="btn-primary w-11 shrink-0 px-0"
              aria-label="Send question"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
