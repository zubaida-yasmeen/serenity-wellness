
'use client';

import { useState, useRef, useEffect } from 'react';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Card, CardContent } from '@/components/ui/card';
import { wellnessChat } from '@/ai/flows/wellness-chat';
import { Send, Bot, User, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

type Message = {
  role: 'user' | 'model';
  content: string;
};

const SAFETY_KEYWORDS = [
  'suicide', 'kill myself', 'end my life', 'hurt myself', 
  'self-harm', 'want to die', 'dying', 'overdose'
];

function WellnessChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSafetyTriggered, setIsSafetyTriggered] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping || isSafetyTriggered) return;

    const lowerInput = input.toLowerCase();
    const hasSafetyRisk = SAFETY_KEYWORDS.some(keyword => lowerInput.includes(lowerInput));

    if (hasSafetyRisk) {
      setIsSafetyTriggered(true);
      const safetyMessage: Message = { role: 'user', content: input };
      setMessages([...messages, safetyMessage]);
      return;
    }

    const userMessage: Message = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    try {
      const result = await wellnessChat({
        history: messages,
        message: input
      });
      setMessages([...newMessages, { role: 'model', content: result.response }]);
    } catch (error) {
      console.error('Chat failed:', error);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 flex flex-col p-6 overflow-hidden">
        <div className="max-w-4xl mx-auto w-full flex flex-col h-full space-y-4">
          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 italic">Serenity AI Guide</h1>
              <p className="text-sm text-slate-500">A supportive space for wellness guidance.</p>
            </div>
            <div className="p-2 bg-sky-100 rounded-full text-sky-600">
              <Sparkles className="w-5 h-5" />
            </div>
          </header>

          <Card className="flex-1 overflow-hidden flex flex-col shadow-sm border-slate-200 bg-white rounded-[2rem]">
            <CardContent className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                  <div className="w-16 h-16 bg-sky-50 rounded-full flex items-center justify-center text-sky-500">
                    <Bot className="w-10 h-10" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-lg font-medium text-slate-900">Hello, I'm Serenity AI.</p>
                    <p className="text-sm text-slate-500 max-w-xs">
                      How are you feeling today? I'm here to listen, offer wellness tips, or just chat.
                    </p>
                  </div>
                </div>
              )}
              {messages.map((msg, i) => (
                <div key={i} className={cn(
                  "flex gap-4",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}>
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                    msg.role === 'user' ? "bg-sky-500 text-white" : "bg-slate-100 text-slate-500"
                  )}>
                    {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                  </div>
                  <div className={cn(
                    "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                    msg.role === 'user' 
                      ? "bg-sky-500 text-white rounded-tr-none shadow-sm" 
                      : "bg-slate-50 text-slate-800 rounded-tl-none border border-slate-100 shadow-sm"
                  )}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isSafetyTriggered && (
                <div className="flex flex-col items-center gap-4 p-6 bg-rose-50 border border-rose-100 rounded-[2rem] animate-in fade-in zoom-in duration-300">
                  <div className="p-3 bg-rose-500 rounded-2xl text-white">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="font-bold text-rose-900">It sounds like you're going through a lot.</p>
                    <p className="text-sm text-rose-700 max-w-sm">
                      Your safety is our priority. Serenity is an AI tool and cannot provide emergency help. Please reach out to a professional who can support you right now.
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button asChild className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl px-6 font-bold">
                      <Link href="/emergency">Get Immediate Support</Link>
                    </Button>
                  </div>
                </div>
              )}
              {isTyping && (
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl rounded-tl-none border border-slate-100">
                    <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                  </div>
                </div>
              )}
            </CardContent>
            <div className="p-4 border-t border-slate-100 bg-white">
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={isSafetyTriggered ? "Please seek support above..." : "Tell me how you're feeling..."}
                  disabled={isSafetyTriggered}
                  className="flex-1 p-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-sky-500 outline-none transition-all disabled:opacity-50"
                />
                <button 
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping || isSafetyTriggered}
                  className="p-3 bg-sky-500 text-white rounded-xl hover:bg-sky-600 disabled:opacity-50 transition-all shadow-sm"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default withAuth(WellnessChat);
