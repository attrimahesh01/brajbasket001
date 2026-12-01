import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import {
  X,
  Sparkles,
  Send,
  ShoppingBag,
  Plus,
  Bot,
  User,
  Zap,
  Tag,
  CheckCircle2,
} from 'lucide-react';
import { ChatMessage, Product } from '../types';

export const AIShoppingAssistant: React.FC = () => {
  const {
    isAiModalOpen,
    setIsAiModalOpen,
    products,
    addToCart,
    language,
    currentLocation,
    showToast,
  } = useApp();

  const [inputPrompt, setInputPrompt] = useState('');
  const [budgetInput, setBudgetInput] = useState('');
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text:
        language === 'hi'
          ? 'राधे राधे! मैं बृज बास्केट का AI सहायक हूँ। मथुरा के कृष्णा नगर, होली गेट आदि में 5 किमी के भीतर 25 मिनट में केवल 100% सीलबंद पैकेटबंद खाद्य व दैनिक उपयोग का सामान पहुंचाने के लिए तैयार हूँ। आप किसी बजट या नाश्ते के लिए पूछ सकते हैं!'
          : 'Radhe Radhe! I am Brij AI, your hyper-local shopping assistant for Mathura. I can build packaged grocery baskets within your budget, compare brands, and recommend items eligible for strict 5 km delivery in under 30 mins.',
      suggestedProductIds: ['prod-haldirams-bhujia', 'prod-tata-tea-gold'],
      timestamp: 'Just now',
    },
  ]);

  if (!isAiModalOpen) return null;

  const quickPrompts = [
    { en: 'Evening tea snacks under ₹200', hi: 'शाम की चाय के लिए ₹200 में नाश्ता' },
    { en: 'Breakfast cereal & milk combo', hi: 'नाश्ते के लिए कॉर्नफ्लेक्स व दूध' },
    { en: 'Bathroom & kitchen cleaning kit under ₹500', hi: 'सफाई के लिए डिटर्जेंट व डिशवॉश' },
    { en: 'Cooking essentials: Atta, Oil & Salt', hi: 'रसोई का सामान: आटा, तेल व नमक' },
  ];

  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputPrompt;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: 'Now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setLoading(true);

    const budget = budgetInput ? Number(budgetInput) : undefined;
    const res = await api.askAiAssistant(textToSend, language, budget);

    setLoading(false);
    const botMsg: ChatMessage = {
      id: `msg-bot-${Date.now()}`,
      sender: 'assistant',
      text: res.reply,
      suggestedProductIds: res.suggestedProductIds,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, botMsg]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-gradient-to-r from-emerald-800 to-teal-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-amber-300 border border-white/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base">Brij AI Assistant</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-700/80 text-emerald-200 px-1.5 py-0.5 rounded">
                  Gemini 3.8
                </span>
              </div>
              <p className="text-[11px] text-emerald-200">
                Mathura 5 KM Hyperlocal Packaged Grocery Guide
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAiModalOpen(false)}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50/50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'assistant' && (
                <div className="h-7 w-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 text-xs font-bold shadow-xs">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed space-y-2.5 shadow-xs ${
                  msg.sender === 'user'
                    ? 'bg-emerald-700 text-white rounded-tr-none'
                    : 'bg-white text-stone-800 border border-stone-200/90 rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>

                {/* Direct Add to Basket Suggestions */}
                {msg.suggestedProductIds && msg.suggestedProductIds.length > 0 && (
                  <div className="pt-2 border-t border-stone-100 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                      Recommended From Live Inventory:
                    </span>
                    <div className="grid grid-cols-1 gap-1.5">
                      {msg.suggestedProductIds.map((pId) => {
                        const prod = products.find((p) => p.id === pId);
                        if (!prod) return null;
                        return (
                          <div
                            key={prod.id}
                            className="flex items-center justify-between gap-2 p-2 rounded-xl bg-stone-50 border border-stone-200"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="h-8 w-8 object-cover rounded-md shrink-0 border border-stone-200"
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-stone-900 truncate text-[11px]">{prod.name}</p>
                                <p className="text-[10px] text-stone-500 font-medium">₹{prod.price} • {prod.sellingUnit}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                addToCart(prod, 1);
                                showToast(`Added ${prod.name.slice(0, 20)}... to basket`);
                              }}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg shrink-0 flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Plus className="h-3 w-3" />
                              <span>Add</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="h-7 w-7 rounded-lg bg-stone-700 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 items-center text-xs text-stone-400 pl-10">
              <Sparkles className="h-4 w-4 animate-spin text-emerald-600" />
              <span>Brij AI is searching verified packaged stock in Mathura...</span>
            </div>
          )}
        </div>

        {/* Quick Suggestion Pills */}
        <div className="px-4 py-2 bg-stone-100/70 border-t border-stone-200 flex items-center gap-2 overflow-x-auto scrollbar-none text-[11px]">
          <span className="text-[10px] uppercase font-bold text-stone-400 shrink-0">Try:</span>
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              onClick={() => handleSend(language === 'hi' ? qp.hi : qp.en)}
              className="px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-stone-700 font-medium whitespace-nowrap hover:bg-emerald-50 hover:border-emerald-300 transition-colors cursor-pointer"
            >
              {language === 'hi' ? qp.hi : qp.en}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-stone-200 bg-white space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={budgetInput}
              onChange={(e) => setBudgetInput(e.target.value)}
              placeholder="Budget ₹ (optional)"
              className="w-28 text-xs px-2.5 py-2 bg-stone-50 rounded-xl border border-stone-200 outline-none focus:border-emerald-500"
            />
            <div className="relative flex-1 flex items-center">
              <input
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={
                  language === 'hi'
                    ? 'पूछें: ₹250 में शाम का नाश्ता या डिटर्जेंट...'
                    : 'Ask: Need breakfast snacks and soap under ₹300...'
                }
                className="w-full text-xs pl-3 pr-10 py-2 bg-stone-50 rounded-xl border border-stone-200 outline-none focus:border-emerald-500"
              />
              <button
                onClick={() => handleSend()}
                disabled={loading || !inputPrompt.trim()}
                className="absolute right-1.5 p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
