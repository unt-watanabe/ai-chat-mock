// pages/index.tsx
import { useState, useRef, useEffect, FormEvent } from 'react';
import Head from 'next/head';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
}

export default function ChatPage() {
  const [message, setMessage] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;

    const userMessage = message;
    setMessage('');
    setIsLoading(true);

    // Add user message immediately
    const newMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          messages: messages, // Send conversation history
        }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const { reply } = await response.json();

      setMessages([...newMessages, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error('Error:', error);
      setMessages([
        ...newMessages,
        {
          role: 'assistant',
          content: 'エラーが発生しました。もう一度お試しください。',
          error: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <>
      <Head>
        <title>AI Chat Mock</title>
        <meta name="description" content="Simple AI Chat Interface" />
      </Head>

      <div className="max-w-4xl mx-auto p-4 h-screen flex flex-col">
        {/* Header */}
        <header className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800">AI Chat Mock</h1>
          <button onClick={clearChat} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg transition-colors">
            Clear Chat
          </button>
        </header>

        {/* Messages Container */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 scrollbar-thin">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500 text-center">メッセージを入力してチャットを開始してください</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, index) => (
                  <div key={index} className={`p-4 rounded-lg border ${msg.role === 'user' ? 'bg-blue-50 border-blue-200 ml-8' : msg.error ? 'bg-red-50 border-red-200 mr-8' : 'bg-white border-gray-200 mr-8'}`}>
                    <div className={`font-semibold mb-2 ${msg.role === 'user' ? 'text-blue-700' : 'text-gray-700'}`}>{msg.role === 'user' ? '🙋‍♂️ You' : '🤖 AI'}</div>
                    <div className={`whitespace-pre-wrap ${msg.error ? 'text-red-600' : 'text-gray-800'}`}>{msg.content}</div>
                  </div>
                ))}

                {isLoading && (
                  <div className="bg-white border border-gray-200 rounded-lg p-4 mr-8">
                    <div className="font-semibold mb-2 text-gray-700">🤖 AI</div>
                    <div className="flex items-center space-x-2 text-gray-500">
                      <div className="animate-spin h-4 w-4 border-2 border-gray-300 border-t-gray-600 rounded-full"></div>
                      <span>回答を生成中...</span>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={sendMessage} className="flex gap-3">
            <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="メッセージを入力..." disabled={isLoading} className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed text-base" />
            <button type="submit" disabled={isLoading || !message.trim()} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium">
              {isLoading ? '送信中...' : '送信'}
            </button>
          </form>

          <div className="mt-4 text-sm text-gray-500 text-center">OpenAI GPT-3.5-turbo を使用</div>
        </div>
      </div>
    </>
  );
}
