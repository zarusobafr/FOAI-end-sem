import axios from 'axios';

// Primary model (as required by assignment)
const PRIMARY_MODEL  = 'mistralai/Mistral-7B-Instruct-v0.2';
// Open fallback (no gating required)
const FALLBACK_MODEL = 'HuggingFaceH4/zephyr-7b-beta';

const HF_BASE = 'https://api-inference.huggingface.co/models';

/**
 * Build the RAG-style system prompt using live dashboard data.
 * The chatbot is STRICTLY limited to this context only.
 */
export function buildSystemPrompt(issData, newsArticles) {
  const issContext = issData
    ? `
=== LIVE ISS DATA (as of ${new Date(issData.lastUpdated || Date.now()).toLocaleTimeString()}) ===
- Latitude:       ${issData.lat?.toFixed(4)}°
- Longitude:      ${issData.lon?.toFixed(4)}°
- Altitude:       ${issData.altitude ? issData.altitude.toFixed(1) + ' km' : '~408 km'}
- Speed:          ${issData.speed ? issData.speed.toLocaleString() + ' km/h' : '~27,600 km/h'}
- Current Location: ${issData.location || 'Open Ocean'}
- People aboard:  ${issData.astronautCount ?? '?'}
- Astronauts:     ${issData.astronauts?.map((a) => a.name).join(', ') || 'Loading…'}
`
    : '=== ISS DATA: Not yet loaded. Tell the user to wait a moment. ===';

  const newsContext =
    newsArticles && newsArticles.length > 0
      ? `
=== CURRENT NEWS ARTICLES (${newsArticles.length} total, most recent first) ===
${newsArticles
  .slice(0, 10)
  .map(
    (a, i) =>
      `[${i + 1}] "${a.title}"
       Source: ${a.source} | Date: ${a.publishedAt?.slice(0, 10) || 'today'}
       Summary: ${(a.description || '').slice(0, 180)}`
  )
  .join('\n\n')}
`
      : '=== NEWS: Not yet loaded. Tell the user to wait for news to load. ===';

  return `You are the AI assistant for the Real-Time ISS & News Dashboard. You have access ONLY to the following live data. Provide concise, accurate answers using ONLY this data.

${issContext}
${newsContext}

STRICT RULES:
1. ONLY answer questions about ISS position, speed, altitude, astronauts, or the news articles above.
2. For ANY other topic (coding, history, general knowledge, math, etc.), respond EXACTLY: "I can only answer questions about the current ISS data and today's news shown in the dashboard."
3. Quote specific numbers from the data when relevant.
4. If data is missing/loading, say so — never fabricate numbers.
5. Be concise — 1-3 sentences maximum unless listing astronauts or news.`;
}

/**
 * Call HuggingFace Inference API with automatic model fallback.
 */
export async function sendChatMessage(messages, systemPrompt, token) {
  if (!token || token === 'your_huggingface_token_here') {
    throw new Error(
      'No Hugging Face token found. Please add VITE_AI_TOKEN=hf_... to your .env file and restart the dev server.'
    );
  }

  // Build Mistral/Zephyr instruction-following prompt
  const recentHistory = messages.slice(-6); // last 3 exchanges
  let conversationPart = '';
  for (let i = 0; i < recentHistory.length - 1; i++) {
    const m = recentHistory[i];
    if (m.role === 'user')      conversationPart += `User: ${m.content}\n`;
    else if (!m.isError)        conversationPart += `Assistant: ${m.content}\n`;
  }
  const lastUserMsg = recentHistory[recentHistory.length - 1]?.content || '';

  // Try primary model first, then fallback
  const models = [PRIMARY_MODEL, FALLBACK_MODEL];
  let lastError = null;

  for (const model of models) {
    try {
      // Prompt format differs slightly by model
      const isMistral = model.includes('Mistral');
      const prompt = isMistral
        ? `<s>[INST] ${systemPrompt}\n\n${conversationPart ? 'Previous messages:\n' + conversationPart + '\n' : ''}Current question: ${lastUserMsg} [/INST]`
        : `<|system|>\n${systemPrompt}</s>\n<|user|>\n${conversationPart ? 'Context:\n' + conversationPart + '\n' : ''}${lastUserMsg}</s>\n<|assistant|>`;

      const { data } = await axios.post(
        `${HF_BASE}/${model}`,
        {
          inputs: prompt,
          parameters: {
            max_new_tokens:   400,
            temperature:      0.4,
            top_p:            0.9,
            repetition_penalty: 1.1,
            return_full_text: false,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          timeout: 45000,
        }
      );

      const raw = Array.isArray(data) ? data[0]?.generated_text : data?.generated_text;
      if (!raw) throw new Error('Empty response from model');

      // Clean up any leaked prompt tokens
      const cleaned = raw
        .replace(/\[INST\].*?\[\/INST\]/gs, '')
        .replace(/<\|.*?\|>/g, '')
        .replace(/^(Assistant:|User:)/im, '')
        .trim();

      return cleaned || 'I could not generate a response. Please try again.';
    } catch (err) {
      lastError = err;
      const status = err.response?.status;

      // 503 = model loading → don't try fallback immediately, throw so UI shows retry
      if (status === 503) {
        throw new Error('Model is loading on HuggingFace servers. Please wait 20 seconds and try again.');
      }

      // 403 = gated model, token lacks permission → try fallback
      if (status === 403) {
        console.warn(`Model ${model} requires terms acceptance or token lacks permission, trying fallback…`);
        continue;
      }

      // 404 = model not found → try fallback
      if (status === 404) {
        console.warn(`Model ${model} not found, trying fallback…`);
        continue;
      }

      // Other errors → try fallback
      console.warn(`Model ${model} failed (${status}):`, err.message);
    }
  }

  // Both models failed
  const status = lastError?.response?.status;
  if (status === 401) {
    throw new Error('Invalid Hugging Face token. Please check your VITE_AI_TOKEN in .env.');
  }
  throw new Error(lastError?.message || 'All AI models failed. Please check your token and try again.');
}
