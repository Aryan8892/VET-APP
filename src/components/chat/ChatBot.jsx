import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import ReactMarkdown from 'react-markdown';

export default function ChatBot({ role = 'owner', externalOpen, onExternalClose }) {
  const [open, setOpen] = useState(false);
  const isOpen = externalOpen !== undefined ? externalOpen : open;
  const handleClose = () => { setOpen(false); onExternalClose?.(); };
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [initializing, setInitializing] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const greeting = role === 'owner' ?
    "Hi there! 🐾 I'm your PawCare Assistant. How can I help you today?" :
    "Hello, Doctor! 🩺 I'm your PawCare Assistant. What do you need?";

  const suggestedQuestions = role === 'owner' ?
    ["Next vaccination date?", "How to book an appointment?", "Pet nutrition tips", "Find a nearby clinic"] :
    ["Today's appointments", "Pending approvals?", "Patient care reminders", "How to update records?"];

  useEffect(() => {
    if (isOpen && !conversation) initConversation();
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initConversation = async () => {
    setInitializing(true);
    const conv = await base44.agents.createConversation({
      agent_name: 'pawcare_assistant',
      metadata: { role, started: new Date().toISOString() }
    });
    setConversation(conv);
    base44.agents.subscribeToConversation(conv.id, (data) => {
      setMessages(data.messages || []);
      setLoading(false);
    });
    setInitializing(false);
  };

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading || !conversation) return;
    setInput('');
    setLoading(true);
    await base44.agents.addMessage(conversation, { role: 'user', content: msg });
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const displayMessages = messages.filter((m) => m.role === 'user' || m.role === 'assistant');

  return (
    <>
      {/* Slide-out chat panel */}
      <AnimatePresence>
        {isOpen &&
          <>
            {/* Backdrop on mobile */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="fixed inset-0 bg-black/30 z-40 lg:hidden" />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed right-0 top-0 bottom-0 z-50 w-[340px] max-w-[95vw] flex flex-col bg-card border-l border-border shadow-2xl">

              {/* Header */}
              <div className="paw-gradient px-5 py-4 flex items-center gap-3 flex-shrink-0">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-lg">🐾</div>
                <div className="flex-1">
                  <p className="font-bold text-white text-sm">PawCare Assistant</p>
                  <p className="text-white/70 text-xs">{role === 'owner' ? 'Pet Owner Support' : 'Clinic Support'}</p>
                </div>
                <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-white/20 transition-colors">
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-background">
                {/* Greeting */}
                <div className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-paw-blue-light flex items-center justify-center flex-shrink-0 mt-0.5 text-sm">🤖</div>
                  <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3 max-w-[85%]">
                    <p className="text-sm text-foreground leading-relaxed">{greeting}</p>
                  </div>
                </div>

                {/* Quick-action suggestion chips */}
                {displayMessages.length === 0 && !initializing &&
                  <div className="ml-9 flex flex-wrap gap-2 mt-1">
                    {suggestedQuestions.map((q) =>
                      <button key={q}
                        onClick={() => sendMessage(q)}
                        className="text-xs text-primary bg-paw-blue-light/60 hover:bg-paw-blue-light border border-primary/20 hover:border-primary/40 rounded-full px-3 py-1.5 transition-all font-medium">
                        {q}
                      </button>
                    )}
                  </div>
                }

                {initializing &&
                  <div className="flex justify-center py-4">
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  </div>
                }

                {displayMessages.map((msg, i) =>
                  <MessageBubble key={i} message={msg} />
                )}

                {loading &&
                  <div className="flex gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-paw-blue-light flex items-center justify-center flex-shrink-0 mt-0.5 text-sm">🤖</div>
                    <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3">
                      <div className="flex gap-1 items-center h-4">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                }
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t border-border bg-card flex-shrink-0">
                <div className="flex gap-2 items-end">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKey}
                    placeholder="Ask me anything..."
                    rows={1}
                    className="flex-1 rounded-xl border border-input bg-background px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 max-h-24"
                    style={{ minHeight: '40px' }} />

                  <button
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || loading || !conversation}
                    className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center disabled:opacity-40 hover:bg-primary/90 transition-colors flex-shrink-0">

                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground text-center mt-1.5">Enter to send · Shift+Enter new line</p>
              </div>
            </motion.div>
          </>
        }
      </AnimatePresence>
    </>);

}

function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  return (
    <div className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>
      {!isUser &&
        <div className="w-7 h-7 rounded-full bg-paw-blue-light flex items-center justify-center flex-shrink-0 mt-0.5 text-sm">🤖</div>
      }
      <div className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
      isUser ? 'bg-primary text-white rounded-tr-sm' : 'bg-card border border-border text-foreground rounded-tl-sm'}`
      }>
        {isUser ?
          <p>{message.content}</p> :

          <ReactMarkdown
            className="prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0"
            components={{
              p: ({ children }) => <p className="my-1">{children}</p>,
              ul: ({ children }) => <ul className="my-1 ml-4 list-disc">{children}</ul>,
              li: ({ children }) => <li className="my-0.5">{children}</li>,
              strong: ({ children }) => <strong className="font-semibold">{children}</strong>
            }}>

            {message.content}
          </ReactMarkdown>
        }
      </div>
    </div>);

}