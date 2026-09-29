import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, RotateCcw, Bot, User, Wrench, AlertCircle, Loader2 } from 'lucide-react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const SYSTEM_INSTRUCTION = `You are MotoClinica AI Master Mechanic, an expert automatic scooter technician in the Philippines specializing in modern automatic scooters and motor scooters (110cc to 160cc commuter scooters, maxi-scooters, and CVT automatic models). 
Provide clear, practical, and step-by-step diagnostic guidance. 
Key domains:
- CVT Transmission: Dragging/palyado on take-off, clutch bell deglazing/cleaning, flyball roller weights, torque spring tension, drive belt wear limits and replacement intervals.
- Engine & Fluids: JASO MB 4T scooter oil, final drive gear oil (SAE 80W-90 / 10W-30/40), radiator coolant checks for liquid-cooled models.
- Ignition & Fuel: Spark plug inspection and gaps, fuel injector spray patterns, idle air control, valve clearances (intake/exhaust).
- Brakes & Suspension: Hydraulic front disc pad inspection, rear drum cable free-play adjustments, front telescopic fork seals, and rear shock absorbers.
Use friendly, helpful, conversational English or Taglish. Format troubleshooting points with clear bullet points.`;

const PROMPT_SUGGESTIONS = [
  'Palyado sa arangkada (CVT dragging)',
  'Kailan dapat magpalit ng drive belt?',
  'Maugong ang preno sa unahan',
  'Ano ang tamang langis para sa scooter?'
];

export const AiChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: 'Kumusta, Ka-scooter! I am your MotoClinica AI Master Mechanic powered by Gemini 3.5. What symptoms or maintenance questions do you have with your automatic scooter today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedHistory = [...messages, userMessage];
    setMessages(updatedHistory);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedHistory.map(m => ({
            role: m.role,
            content: m.content,
          })),
          systemInstruction: SYSTEM_INSTRUCTION,
          model: 'gemini-3.5-flash',
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || errData.fallbackText || 'Failed to connect to AI server');
      }

      const data = await response.json();
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.text || 'Diagnostic response completed.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Connection error';
      const fallbackMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `Note: Unable to reach Gemini service directly (${errMsg}). For quick workshop reference on automatic scooters:\n• Engine Oil: Dedicated 4T Scooter JASO MB (e.g. 10W-30 or 10W-40)\n• Gear Oil: Final drive scooter gear oil (SAE 80W-90)\n• Drive Belt: Inspect every 8,000 km, replace per manufacturer wear limit\n• Spark Plug: Inspect gap and replace every 8,000–12,000 km\nCheck the Fix Card Library in the header for step-by-step repair procedures!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, fallbackMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: 'Chat history reset. How can I help troubleshoot your motorcycle today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Floating AI Chat Drawer */}
      {isOpen && (
        <div 
          id="ai-chatbot-window"
          className="fixed bottom-20 right-6 z-50 w-[380px] sm:w-[420px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[82vh] bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100"
          style={{ boxShadow: '0 20px 40px -15px rgba(0,0,0,0.7), 0 0 0 1px rgba(244,63,94,0.15)' }}
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-rose-600/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold text-white">MotoClinica AI</h3>
                  <span className="text-[10px] font-semibold bg-rose-950/80 text-rose-400 border border-rose-800/60 px-1.5 py-0.2 rounded">
                    gemini-3.5-flash
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Automatic Scooter Mechanic & CVT Specialist
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleResetChat}
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                title="Reset Conversation"
                aria-label="Reset Conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                title="Close Chat"
                aria-label="Close Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 py-2 bg-slate-950/60 border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {PROMPT_SUGGESTIONS.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                disabled={isLoading}
                className="text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-full whitespace-nowrap border border-slate-700/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Scrollable Chat History */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-900/90 text-sm">
            {messages.map((m) => {
              const isUser = m.role === 'user';
              return (
                <div
                  key={m.id}
                  className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-7 h-7 rounded-lg bg-rose-600/20 border border-rose-500/40 flex-shrink-0 flex items-center justify-center text-rose-400 text-xs mt-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                      isUser
                        ? 'bg-rose-600 text-white rounded-tr-xs shadow-md'
                        : 'bg-slate-800 text-slate-200 border border-slate-700/80 rounded-tl-xs whitespace-pre-line'
                    }`}
                  >
                    <div className="text-xs break-words">{m.content}</div>
                    <div
                      className={`text-[10px] mt-1 text-right font-mono ${
                        isUser ? 'text-rose-200' : 'text-slate-400'
                      }`}
                    >
                      {m.timestamp}
                    </div>
                  </div>

                  {isUser && (
                    <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex-shrink-0 flex items-center justify-center text-slate-300 text-xs mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-2.5 items-center text-slate-400 text-xs py-1">
                <div className="w-7 h-7 rounded-lg bg-rose-600/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                </div>
                <div className="bg-slate-800 border border-slate-700/70 px-3 py-2 rounded-2xl rounded-tl-xs flex items-center gap-2 text-slate-300">
                  <span>Diagnosing motorcycle symptoms...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <div className="p-3 bg-slate-950 border-t border-slate-800">
            <div className="relative flex items-center">
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about CVT, noises, oil specs, or wiring..."
                disabled={isLoading}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 pr-11 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors disabled:opacity-60"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim() || isLoading}
                className="absolute right-1.5 p-2 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-lg transition-all cursor-pointer disabled:cursor-not-allowed"
                title="Send Message"
                aria-label="Send Message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500 px-1">
              <span>MotoClinica Capstone Workshop AI</span>
              <span>Press Enter to send</span>
            </div>
          </div>
        </div>
      )}

      {/* The AI Button at the Bottom Right: Small Box Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          id="ai-chatbot-toggle-button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 shadow-xl cursor-pointer group relative border-2 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 focus:ring-offset-slate-950 ${
            isOpen
              ? 'bg-slate-800 hover:bg-slate-700 text-white border-slate-600 shadow-slate-900/60'
              : 'bg-slate-900 hover:bg-slate-800 text-white border-rose-500 shadow-rose-950/50 hover:scale-105 active:scale-95'
          }`}
          title={isOpen ? 'Close AI Mechanic' : 'Open AI Mechanic (Gemini 3.5)'}
          aria-label={isOpen ? 'Close AI Mechanic' : 'Open AI Mechanic'}
        >
          {/* Small Box Badge */}
          <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white text-[9px] font-black px-1 py-0.2 rounded uppercase tracking-wider shadow-sm">
            AI
          </span>

          {isOpen ? (
            <X className="w-5 h-5 text-slate-200 group-hover:rotate-90 transition-transform duration-200" />
          ) : (
            <Sparkles className="w-5 h-5 text-rose-400 group-hover:text-rose-300 transition-colors" />
          )}

          {/* Hover Tooltip for desktop */}
          {!isOpen && (
            <span className="absolute right-14 bg-slate-900 text-slate-200 text-xs font-semibold px-2.5 py-1 rounded-md border border-slate-700 whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity shadow-lg">
              Ask AI Mechanic
            </span>
          )}
        </button>
      </div>
    </>
  );
};
