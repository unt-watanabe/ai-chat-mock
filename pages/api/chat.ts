// pages/api/chat.ts
import type { NextApiRequest, NextApiResponse } from 'next';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequest {
  message: string;
  messages?: Message[];
}

interface ChatResponse {
  reply: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

interface ErrorResponse {
  error: string;
  details?: string;
}

// Gemini APIのメッセージ形式に変換
function convertToGeminiFormat(messages: Message[], newMessage: string) {
  const contents = [];

  // 会話履歴を変換
  for (const msg of messages) {
    contents.push({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    });
  }

  // 新しいメッセージを追加
  contents.push({
    role: 'user',
    parts: [{ text: newMessage }],
  });

  return contents;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse<ChatResponse | ErrorResponse>) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, messages = [] }: ChatRequest = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // APIキーがない場合はモック応答
  if (!process.env.GEMINI_API_KEY) {
    const mockResponses = [
      '申し訳ございませんが、現在はモックモードで動作しています。実際のAI応答を受け取るには、GEMINI_API_KEYを設定してください。',
      'Gemini APIキーが設定されていないため、テスト応答を返しています。Google AI StudioでAPIキーを取得してください。',
      'これはモック応答です。本物のGemini AIを使用するには、環境変数にGEMINI_API_KEYを設定してください。',
    ];

    const reply = mockResponses[Math.floor(Math.random() * mockResponses.length)];

    return res.status(200).json({
      reply,
      usage: { prompt_tokens: 10, completion_tokens: 20, total_tokens: 30 },
    });
  }

  try {
    const contents = convertToGeminiFormat(messages, message);

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 500,
        },
        safetySettings: [
          {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
          {
            category: 'HARM_CATEGORY_HATE_SPEECH',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
          {
            category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
          {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_MEDIUM_AND_ABOVE',
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Gemini API error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();

    if (!data.candidates || data.candidates.length === 0) {
      throw new Error('No response from Gemini API');
    }

    const reply = data.candidates[0].content.parts[0].text;

    res.status(200).json({
      reply,
      usage: {
        prompt_tokens: data.usageMetadata?.promptTokenCount || 0,
        completion_tokens: data.usageMetadata?.candidatesTokenCount || 0,
        total_tokens: data.usageMetadata?.totalTokenCount || 0,
      },
    });
  } catch (error) {
    console.error('Gemini API error:', error);
    res.status(500).json({
      error: 'Failed to get AI response',
      details: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}
