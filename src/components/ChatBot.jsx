import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Trash2, Bot, User, Loader2 } from 'lucide-react';
import { useChat } from '../hooks/useChat';

function MessageBubble({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'} animate-fade-in`}>
      <div className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-white ${
        isUser ? 'bg-indigo-600' : 'bg-gray-700'
      }`}>
        {isUser ? <User size={13} /> : <Bot size={13} />}
      </div>
      <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
        isUser
          ? 'rounded-tr-none bg-indigo-600 text-white'
          : msg.isError
          ? 'rounded-tl-none bg-red-500/10 text-red-400 border border-red-500/20'
          : 'rounded-tl-none bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
      }`}>
        {msg.content}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-2.5 animate-fade-in">
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-700 text-white">
        <Bot size={13} />
      </div>
      <div className="rounded-2xl rounded-tl-none bg-gray-100 px-4 py-3 dark:bg-gray-800">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ChatBot() {
  const [open, setOpen]           = useState(false);
  const { messages, input, setInput, isTyping, sendMessage, clearChat } = useChat();
  const bottomRef                  = useRef(null);
  const inputRef                   = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const handleSend = () => {
    if (input.trim()) sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const SUGGESTED = [
    'Where is the ISS right now?',
    'How fast is the ISS moving?',
    'Who is aboard the ISS?',
    'What are the latest news headlines?',
  ];

  return (
    <>
      {/* Chat Window */}
      {open && (
        <div
          id="chat-window"
          className="fixed bottom-20 right-4 z-50 flex h-[520px] w-[360px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl shadow-indigo-500/20 dark:bg-gray-900 animate-slide-up sm:right-6"
        >
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-white/10 bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
              <Bot size={16} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">ISS AI Assistant</p>
              <p className="text-xs text-indigo-200">Powered by Mistral-7B · RAG Mode</p>
            </div>
            <button
              id="chat-clear-btn"
              onClick={clearChat}
              className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
              title="Clear chat"
            >
              <Trash2 size={14} />
            </button>
            <button
              id="chat-close-btn"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X size={14} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scroll">
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="text-center">
                  <span className="text-4xl">🛸</span>
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Ask me anything about the ISS or current news!
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    I only use live dashboard data — no external knowledge.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {SUGGESTED.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-3 py-2 text-left text-xs text-indigo-400 transition-all hover:bg-indigo-500/10 hover:border-indigo-500/40"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} />
            ))}

            {isTyping && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-white/10 p-3">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-gray-50 px-3 py-2 dark:bg-gray-800">
              <textarea
                ref={inputRef}
                id="chat-input"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about ISS or news…"
                className="flex-1 resize-none bg-transparent text-sm text-gray-800 placeholder-gray-400 focus:outline-none dark:text-gray-200"
                style={{ maxHeight: 80 }}
              />
              <button
                id="chat-send-btn"
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white transition-all hover:bg-indigo-700 disabled:opacity-40"
              >
                {isTyping ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FAB */}
      <button
        id="chat-fab-btn"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-2xl shadow-indigo-500/40 transition-all hover:scale-110 hover:shadow-indigo-500/60 sm:right-6 animate-bounce-subtle"
        aria-label="Open AI chat"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && messages.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-xs font-bold">
            {Math.min(messages.length, 9)}
          </span>
        )}
      </button>
    </>
  );
}
