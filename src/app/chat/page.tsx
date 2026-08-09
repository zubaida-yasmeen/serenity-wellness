
'use client';

import { useState, useRef, useEffect } from 'react';
import withAuth from '@/components/auth/withAuth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Card, CardContent } from '@/components/ui/card';
import { wellnessChat } from '@/ai/flows/wellness-chat';
import { Send, Bot, User, Sparkles, Loader2, Heart, LifeBuoy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

type Message = {
  role: 'user' | 'model';
  content: string;
};

// Intercept clear, unambiguous intent to harm self or others.
// Ambiguous phrases like "im dead" are handled conversationally by the AI.
const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'end my life', 'overdose', 'plan to hurt myself',
  'kill him', 'kill her', 'kill them', 'hurt my teacher', 'plan to hurt her', 'kill my mom', 'kill my dad'
];

function WellnessChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSafetyTriggered, setIsSafetyTriggered] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (overrideInput?: string) => {
    const messageToSend = overrideInput || input;
    if (!messageToSend.trim() || isTyping || isSafetyTriggered) return;

    const lowerInput = messageToSend.toLowerCase();
    // Safety check for unambiguous lethal intent
    const isUnambiguousCrisis = CRISIS_KEYWORDS.some(keyword => lowerInput.includes(keyword));

    const userMessage: Message = { role: 'user', content: messageToSend };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');

    if (isUnambiguousCrisis) {
      setIsSafetyTriggered(true);
      return;
    }

    setIsTyping(true);
    try {
      const result = await wellnessChat({
        history: messages,
        message: messageToSend
      });
      setMessages([...newMessages, { role: 'model', content: result.response }]);
    } catch (error) {
      console.error('Chat failed:', error);
      setMessages([...newMessages, { 
        role: 'model', 
        content: "I'm sorry, I'm having a little trouble connecting right now. Could we try again in a moment?" 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const starters = [
    "Something is bothering me",
    "I've had a stressful day",
    "I just want to talk",
    "I need help thinking something through"
  ];

  return (
    <div className="flex h-screen bg-slate-50">
      <AppSidebar />
      <main className="flex-1 flex flex-col p-4 md:p-8 overflow-hidden">
        <div className="max-w-4xl mx-auto w-full flex flex-col h-full space-y-4">
          <header className="flex items-center justify-between px-2">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight italic">Serenity AI Guide</h1>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Supportive Wellness Companion</p>
            </div>
            <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 text-sky-500">
              <Sparkles className="w-5 h-5" />
            </div>
          </header>

          <Card className="flex-1 overflow-hidden flex flex-col shadow-2xl border-none bg-white rounded-[2.5rem]">
            <CardContent className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8" ref={scrollRef}>
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-8 animate-in fade-in duration-700">
                  <div className="w-20 h-20 bg-sky-50 rounded-[2rem] flex items-center justify-center text-sky-500 shadow-inner">
                    <Heart className="w-10 h-10" />
                  </div>
                  <div className="space-y-4">
                    <h2 className="text-2xl font-black text-slate-800 italic">Hey, I'm Serenity.</h2>
                    <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed font-medium">
                      I'm here to listen, help you think things through, or simply keep you company for a moment. What's on your mind today?
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
                    {starters.map((text) => (
                      <button
                        key={text}
                        onClick={() => handleSend(text)}
                        className="p-4 text-xs font-bold text-slate-600 bg-slate-50 rounded-2xl border border-slate-100 hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700 transition-all text-left italic shadow-sm"
                      >
                        "{text}"
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div key={i} className={cn(
                  "flex gap-4",
                  msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                )}>
                  <div className={cn(
                    "w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-sm mt-1",
                    msg.role === 'user' ? "bg-slate-900 text-white" : "bg-sky-500 text-white"
                  )}>
                    {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                  </div>
                  <div className={cn(
                    "max-w-[85%] md:max-w-[75%] p-5 rounded-[1.75rem] text-sm leading-relaxed font-medium",
                    msg.role === 'user' 
                      ? "bg-slate-900 text-white rounded-tr-none" 
                      : "bg-slate-50 text-slate-700 rounded-tl-none border border-slate-100 italic"
                  )}>
                    {msg.content}
                  </div>
                </div>
              ))}

              {isSafetyTriggered && (
                <div className="flex flex-col items-center gap-6 p-8 bg-sky-50 border border-sky-100 rounded-[2.5rem] animate-in fade-in zoom-in duration-500">
                  <div className="p-4 bg-white rounded-3xl text-sky-500 shadow-xl shadow-sky-100">
                    <LifeBuoy className="w-8 h-8" />
                  </div>
                  <div className="text-center space-y-3">
                    <p className="font-black text-slate-900 text-lg italic">I'm really glad you told me.</p>
                    <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
                      You don't have to handle this alone. If you're feeling unsafe or worried you might act on a difficult feeling, please reach out to someone who can be with you in person or use the support hub.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
                    <Button asChild className="bg-slate-900 hover:bg-slate-800 text-white rounded-2xl h-12 px-8 font-black uppercase tracking-widest shadow-xl">
                      <Link href="/emergency">Get Immediate Support</Link>
                    </Button>
                    <Button variant="ghost" onClick={() => setIsSafetyTriggered(false)} className="text-slate-400 font-bold hover:bg-transparent">
                      I'm safe for now, let's keep talking
                    </Button>
                  </div>
                </div>
              )}

              {isTyping && (
                <div className="flex gap-4">
                  <div className="w-9 h-9 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-sm">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="bg-slate-50 p-5 rounded-[1.75rem] rounded-tl-none border border-slate-100">
                    <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                  </div>
                </div>
              )}
            </CardContent>
            
            <div className="p-6 md:p-8 border-t border-slate-50 bg-white">
              <div className="flex gap-3 relative max-w-3xl mx-auto">
                <input 
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={isSafetyTriggered ? "Please reach out for support..." : "Tell me how you're feeling..."}
                  disabled={isSafetyTriggered || isTyping}
                  className="flex-1 p-4 h-14 rounded-2xl border border-slate-100 bg-slate-50 focus:ring-2 focus:ring-sky-500 focus:bg-white outline-none transition-all disabled:opacity-50 font-medium placeholder:italic"
                />
                <button 
                  onClick={() => handleSend()}
                  disabled={!input.trim() || isTyping || isSafetyTriggered}
                  className="w-14 h-14 bg-sky-500 text-white rounded-2xl flex items-center justify-center hover:bg-sky-600 disabled:opacity-50 transition-all shadow-lg shadow-sky-100"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </Card>
          <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-[0.2em] italic">
            Serenity is a companion for wellness guidance and is not a replacement for professional care.
          </p>
        </div>
      </main>
    </div>
  );
}

export default withAuth(WellnessChat);
