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

      <div className="max-w-md mx-auto h-screen flex flex-col bg-gray-50">
        {/* Header */}
        <header className="bg-green-500 text-white p-4 flex justify-between items-center shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-green-500 font-bold text-lg">🤖</span>
            </div>
            <h1 className="text-lg font-semibold">AI Chat Bot</h1>
          </div>
          <button onClick={clearChat} className="p-2 bg-green-600 hover:bg-green-700 rounded-full transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </header>

        {/* Messages Container */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto bg-white p-4 scrollbar-thin">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl">🤖</span>
                  </div>
                  <p className="text-gray-500">AIチャットボットです</p>
                  <p className="text-gray-400 text-sm mt-1">何でもお気軽にお聞きください</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg, index) => (
                  <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-green-500 text-white rounded-br-none' 
                        : msg.error 
                        ? 'bg-red-100 text-red-800 rounded-bl-none border border-red-200' 
                        : 'bg-gray-100 text-gray-800 rounded-bl-none'
                    }`}>
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</div>
                    </div>
                  </div>
                ))}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="max-w-xs bg-gray-100 px-4 py-2 rounded-2xl rounded-bl-none shadow-sm">
                      <div className="flex items-center space-x-2 text-gray-500">
                        <div className="animate-bounce w-2 h-2 bg-gray-400 rounded-full"></div>
                        <div className="animate-bounce w-2 h-2 bg-gray-400 rounded-full" style={{animationDelay: '0.1s'}}></div>
                        <div className="animate-bounce w-2 h-2 bg-gray-400 rounded-full" style={{animationDelay: '0.2s'}}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <div className="bg-white border-t border-gray-200 p-4">
            <form onSubmit={sendMessage} className="flex items-end space-x-3">
              <div className="flex-1 relative">
                <input 
                  type="text" 
                  value={message} 
                  onChange={(e) => setMessage(e.target.value)} 
                  placeholder="メッセージを入力..." 
                  disabled={isLoading} 
                  className="w-full px-4 py-3 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-3xl focus:outline-none focus:bg-white focus:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed text-base border border-transparent focus:border-green-300" 
                />
              </div>
              <button 
                type="submit" 
                disabled={isLoading || !message.trim()} 
                className="w-12 h-12 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-full transition-colors flex items-center justify-center shadow-md"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
