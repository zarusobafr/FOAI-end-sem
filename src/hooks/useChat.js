import { useState, useCallback, useRef, useEffect } from 'react';
import { sendChatMessage, buildSystemPrompt } from '../services/aiService';
import { ls } from '../utils/helpers';
import { STORAGE_KEYS, CHAT_MAX_MESSAGES } from '../constants';
import { useDashboard } from '../context/DashboardContext';

export function useChat() {
  const { issData, rawArticles, astronauts } = useDashboard();
  const [messages, setMessages] = useState(() =>
    ls.get(STORAGE_KEYS.CHAT_MESSAGES, [])
  );
  const [input, setInput]       = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError]       = useState(null);
  const abortRef                = useRef(null);

  // Persist messages
  useEffect(() => {
    ls.set(STORAGE_KEYS.CHAT_MESSAGES, messages.slice(-CHAT_MAX_MESSAGES));
  }, [messages]);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isTyping) return;
    setError(null);

    const userMsg = { role: 'user', content: text.trim(), id: Date.now() };
    const updatedMessages = [...messages, userMsg].slice(-CHAT_MAX_MESSAGES);
    setMessages(updatedMessages);
    setInput('');
    setIsTyping(true);

    try {
      const token = import.meta.env.VITE_AI_TOKEN || '';
      const issContext = issData
        ? { ...issData, astronautCount: astronauts.count, astronauts: astronauts.people }
        : null;
      const systemPrompt = buildSystemPrompt(issContext, rawArticles);
      const reply = await sendChatMessage(updatedMessages, systemPrompt, token);

      const botMsg = { role: 'assistant', content: reply, id: Date.now() + 1 };
      setMessages((prev) => [...prev, botMsg].slice(-CHAT_MAX_MESSAGES));
    } catch (err) {
      const errMsg = err.response?.status === 503
        ? 'Model is loading, please wait 20 seconds and try again.'
        : err.message || 'Failed to get response.';
      setError(errMsg);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `⚠️ ${errMsg}`, id: Date.now() + 1, isError: true },
      ].slice(-CHAT_MAX_MESSAGES));
    } finally {
      setIsTyping(false);
    }
  }, [messages, isTyping, issData, rawArticles, astronauts]);

  const clearChat = useCallback(() => {
    setMessages([]);
    ls.remove(STORAGE_KEYS.CHAT_MESSAGES);
  }, []);

  return { messages, input, setInput, isTyping, error, sendMessage, clearChat };
}
