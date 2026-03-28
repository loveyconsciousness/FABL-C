import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { 
  MessageCircle, 
  X, 
  Send, 
  ChevronRight, 
  Heart, 
  Sun, 
  Zap, 
  Users, 
  Globe,
  Menu,
  ArrowRight,
  Sparkles,
  Infinity as InfinityIcon
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { CONTENT } from './constants';

// --- Sacred Geometry Components ---

const SacredSymbol = ({ type, className }: { type: 'flower' | 'seed' | 'metatron', className?: string }) => {
  if (type === 'seed') {
    return (
      <svg viewBox="0 0 100 100" className={className}>
        <circle cx="50" cy="50" r="20" fill="none" stroke="currentColor" strokeWidth="0.5" />
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <circle 
            key={angle}
            cx={50 + 20 * Math.cos((angle * Math.PI) / 180)}
            cy={50 + 20 * Math.sin((angle * Math.PI) / 180)}
            r="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.5"
          />
        ))}
      </svg>
    );
  }
  return null;
};

const FloatingGeometry = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ 
            opacity: [0.05, 0.15, 0.05],
            scale: [1, 1.2, 1],
            rotate: [0, 360],
            x: [Math.random() * 100, Math.random() * 100],
            y: [Math.random() * 100, Math.random() * 100]
          }}
          transition={{ 
            duration: 20 + Math.random() * 10, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="absolute text-gold/20"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${100 + Math.random() * 300}px`
          }}
        >
          <SacredSymbol type="seed" className="w-full h-full" />
        </motion.div>
      ))}
    </div>
  );
};

// --- Components ---

const Navbar = ({ lang, setLang }: { lang: 'pt' | 'en', setLang: (l: 'pt' | 'en') => void }) => {
  const t = CONTENT[lang].nav;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 px-6 py-4 flex justify-between items-center transition-all duration-500 ${scrolled ? 'bg-white/80 backdrop-blur-lg py-3 shadow-sm' : 'bg-transparent'}`}>
      <div className="flex items-center gap-3">
        <motion.div 
          whileHover={{ rotate: 180 }}
          transition={{ duration: 0.8 }}
          className="w-10 h-10 rounded-full border border-gold flex items-center justify-center bg-white"
        >
          <Sun className="w-6 h-6 text-gold" />
        </motion.div>
        <span className="font-serif text-xl tracking-widest text-lavender uppercase">LOVE & consciousness</span>
      </div>
      
      <div className="hidden md:flex items-center gap-10 text-[11px] uppercase tracking-[0.2em] font-medium text-lavender/60">
        <a href="#" className="hover:text-gold transition-colors">{t.home}</a>
        <a href="#about" className="hover:text-gold transition-colors">{t.about}</a>
        <a href="#offers" className="hover:text-gold transition-colors">{t.offerings}</a>
        <a href="#community" className="hover:text-gold transition-colors">{t.community}</a>
      </div>

      <div className="flex items-center gap-6">
        <button 
          onClick={() => setLang(lang === 'pt' ? 'en' : 'pt')}
          className="text-[10px] font-bold tracking-widest border border-gold/20 px-3 py-1 rounded-full hover:bg-gold hover:text-white transition-all"
        >
          {lang.toUpperCase()}
        </button>
        <button className="md:hidden text-lavender">
          <Menu className="w-6 h-6" />
        </button>
      </div>
    </nav>
  );
};

const Chatbot = ({ lang }: { lang: 'pt' | 'en' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = CONTENT[lang].chatbot;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = ai.models.getGenerativeModel({ 
        model: "gemini-3-flash-preview",
        systemInstruction: `You are the digital guide for LOVE & consciousness, a brand by Tomás Cavalheiro. 
        Identity: Warm, spiritual, non-formal, deeply human. 
        Philosophy: We are ONE, unity, truth, light. Mindfulness solves everything.
        Offers: 
        - FREE: WhatsApp + Skool community.
        - 9€: Digital products (ebooks, courses).
        - 330€: 1v1 mentoring (33 days).
        - 900€: FULL PACKAGE (Community + Goods + Mentoring) - Primary goal.
        Language: Respond in ${lang === 'pt' ? 'Portuguese' : 'English'}.
        Role: Answer FAQs, guide to products, provide wellness guidance through questions. Never pushy. Lead with truth.`
      });

      const result = await model.generateContent(userMsg);
      const response = await result.response;
      setMessages(prev => [...prev, { role: 'model', text: response.text() }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Desculpa, tive um momento de desconexão. / Sorry, I had a moment of disconnection." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.9 }}
            className="glass-card w-[350px] sm:w-[420px] h-[550px] mb-6 flex flex-col overflow-hidden shadow-2xl border-gold/20"
          >
            <div className="p-6 border-b border-gold/10 flex justify-between items-center bg-gold/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold flex items-center justify-center shadow-inner">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-serif text-lg leading-none">Guia de Luz</h4>
                  <span className="text-[10px] uppercase tracking-widest text-gold font-bold">Online</span>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-lavender/40 hover:text-gold transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-white/30">
              {messages.length === 0 && (
                <div className="text-center py-12 px-4">
                  <Sun className="w-12 h-12 text-gold/20 mx-auto mb-4" />
                  <p className="italic text-sm text-lavender/60 leading-relaxed">
                    {t.welcome}
                  </p>
                </div>
              )}
              {messages.map((m, i) => (
                <motion.div 
                  initial={{ opacity: 0, x: m.role === 'user' ? 20 : -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={i} 
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] p-4 rounded-3xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-gold text-white shadow-md' : 'bg-white border border-gold/10 text-lavender shadow-sm'}`}>
                    {m.text}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gold/10 p-4 rounded-3xl flex gap-1">
                    <span className="w-1.5 h-1.5 bg-gold rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-gold rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-gold rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gold/10 bg-white/50 flex gap-3">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder={t.placeholder}
                className="flex-1 bg-white border border-gold/20 rounded-full px-6 py-3 text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 transition-all"
              />
              <button 
                onClick={handleSend}
                className="w-12 h-12 rounded-full bg-gold text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 rounded-full bg-gold text-white shadow-xl flex items-center justify-center relative z-10"
      >
        <div className="absolute inset-0 rounded-full border border-gold animate-ping opacity-20" />
        {isOpen ? <X className="w-8 h-8" /> : <MessageCircle className="w-8 h-8" />}
      </motion.button>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [lang, setLang] = useState<'pt' | 'en'>('pt');
  const t = CONTENT[lang];
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -100]);

  return (
    <div className="min-h-screen flower-of-life relative">
      <FloatingGeometry />
      <Navbar lang={lang} setLang={setLang} />
      
      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center text-center px-6 pt-20 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="max-w-5xl z-10"
        >
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            className="w-24 h-24 mx-auto mb-10 text-gold/20"
          >
            <SacredSymbol type="seed" className="w-full h-full" />
          </motion.div>
          
          <span className="text-gold uppercase tracking-[0.5em] text-[10px] font-bold mb-8 block">
            {lang === 'pt' ? 'O Despertar da Luz' : 'The Awakening of Light'}
          </span>
          
          <h1 className="text-6xl md:text-9xl font-serif mb-10 leading-[1.1] gold-gradient-text italic font-light">
            {t.hero.title}
          </h1>
          
          <p className="text-lg md:text-2xl font-light text-lavender/60 mb-14 max-w-3xl mx-auto leading-relaxed">
            {t.hero.subtitle}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <motion.a 
              whileHover={{ y: -5 }}
              href="#offers" 
              className="btn-primary sacred-pattern-btn group"
            >
              <span className="relative z-10 flex items-center gap-2">
                {t.hero.cta}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </motion.a>
            <motion.a 
              whileHover={{ y: -5 }}
              href="#community" 
              className="btn-secondary"
            >
              {t.hero.secondaryCta}
            </motion.a>
          </div>
        </motion.div>

        {/* Dynamic Light Background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-gold/5 rounded-full blur-[150px] -z-10 animate-pulse" />
      </section>

      {/* Manifesto Section */}
      <section id="about" className="py-40 px-6 relative overflow-hidden">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2 }}
          >
            <div className="flex justify-center mb-12">
              <div className="relative">
                <Heart className="w-16 h-16 text-gold/20" />
                <Sparkles className="w-6 h-6 text-gold absolute -top-2 -right-2 animate-pulse" />
              </div>
            </div>
            
            <h2 className="text-5xl md:text-7xl font-serif mb-12 italic font-light tracking-tight">
              {t.manifesto.title}
            </h2>
            
            <p className="text-2xl md:text-4xl font-light leading-[1.6] text-lavender/80 italic max-w-4xl mx-auto">
              "{t.manifesto.text}"
            </p>
            
            <div className="mt-16 flex flex-col items-center gap-4">
              <div className="w-16 h-[1px] bg-gold/40" />
              <span className="font-serif text-gold tracking-[0.3em] uppercase text-xs font-bold">Tomás Cavalheiro</span>
            </div>
          </motion.div>
        </div>
        
        {/* Decorative Sacred Geometry */}
        <div className="absolute -left-20 top-1/2 -translate-y-1/2 opacity-5">
          <SacredSymbol type="seed" className="w-[600px] h-[600px] text-gold" />
        </div>
      </section>

      {/* Offers Section */}
      <section id="offers" className="py-40 px-6 bg-gold/[0.02]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
            <span className="text-gold/40 text-[10px] uppercase tracking-[0.4em] font-bold mb-4 block">
              {lang === 'pt' ? 'Nossas Ofertas' : 'Our Offerings'}
            </span>
            <h2 className="text-5xl md:text-8xl font-serif mb-6 italic font-light">{t.offers.title}</h2>
            <div className="w-32 h-[1px] bg-gold mx-auto opacity-20" />
          </div>

          {/* Primary Offer (900€) */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card p-10 md:p-20 mb-16 border-gold/20 relative overflow-hidden group hover:shadow-2xl transition-all duration-700"
          >
            <div className="absolute -top-20 -right-20 w-80 h-80 bg-gold/5 rounded-full blur-3xl group-hover:bg-gold/10 transition-colors" />
            
            <div className="grid lg:grid-cols-2 gap-16 items-center relative z-10">
              <div>
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-gold/10 flex items-center justify-center">
                    <Zap className="w-6 h-6 text-gold" />
                  </div>
                  <span className="text-gold uppercase tracking-[0.2em] text-[11px] font-bold">
                    {lang === 'pt' ? 'Experiência Premium' : 'Premium Experience'}
                  </span>
                </div>
                
                <h3 className="text-5xl md:text-7xl font-serif mb-8 italic font-light leading-tight">
                  {t.offers.full.name}
                </h3>
                
                <p className="text-xl text-lavender/60 mb-12 leading-relaxed">
                  {t.offers.full.desc}
                </p>
                
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
                  {t.offers.full.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-4 group/item">
                      <div className="w-6 h-6 rounded-full border border-gold/30 flex items-center justify-center mt-1 group-hover/item:bg-gold group-hover/item:border-gold transition-all">
                        <ChevronRight className="w-3 h-3 text-gold group-hover/item:text-white" />
                      </div>
                      <span className="text-sm font-medium text-lavender/80">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="flex flex-col items-center lg:items-end">
                <div className="mb-10 text-center lg:text-right">
                  <span className="text-xs uppercase tracking-widest text-lavender/40 block mb-2">Investimento</span>
                  <div className="text-7xl md:text-9xl font-serif text-gold font-light tracking-tighter">
                    {t.offers.full.price}
                  </div>
                </div>
                <button className="btn-primary w-full sm:w-auto text-lg px-16 py-6 sacred-pattern-btn">
                  {t.offers.full.cta}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Secondary Offers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { data: t.offers.mentoring, icon: <InfinityIcon className="w-6 h-6" /> },
              { data: t.offers.digital, icon: <Sun className="w-6 h-6" /> },
              { data: t.offers.free, icon: <Users className="w-6 h-6" />, id: 'community' }
            ].map((offer, idx) => (
              <motion.div 
                key={idx}
                id={offer.id}
                whileHover={{ y: -10 }}
                className="glass-card p-10 flex flex-col justify-between group h-full"
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-gold/5 flex items-center justify-center mb-10 group-hover:bg-gold group-hover:text-white transition-all duration-500">
                    {offer.icon}
                  </div>
                  <h4 className="text-3xl font-serif mb-4 italic font-light">{offer.data.name}</h4>
                  <div className="text-4xl font-serif text-gold mb-6 font-light">{offer.data.price}</div>
                  <p className="text-sm text-lavender/60 mb-10 leading-relaxed">{offer.data.desc}</p>
                </div>
                <button className="btn-secondary w-full py-4 text-sm tracking-widest uppercase">
                  {offer.data.cta}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-32 px-6 border-t border-gold/10 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16 items-center relative z-10">
          <div className="text-center md:text-left">
            <div className="font-serif text-3xl tracking-widest mb-6 uppercase">LOVE & consciousness</div>
            <p className="text-lavender/40 text-xs tracking-widest uppercase">
              © 2026 LOVE & consciousness. <br />
              {lang === 'pt' ? 'Unidade através da luz.' : 'Unity through light.'}
            </p>
          </div>
          
          <div className="flex justify-center gap-10">
            {[Users, Globe, Heart].map((Icon, i) => (
              <motion.a 
                key={i}
                whileHover={{ y: -5, color: '#B8860B' }}
                href="#" 
                className="text-lavender/30 transition-all"
              >
                <Icon className="w-8 h-8" />
              </motion.a>
            ))}
          </div>

          <div className="text-center md:text-right">
            <span className="text-[10px] uppercase tracking-[0.4em] text-lavender/40 block mb-3">
              {lang === 'pt' ? 'Guiado por' : 'Guided by'}
            </span>
            <p className="font-serif text-2xl text-gold italic font-light">Tomás Cavalheiro</p>
          </div>
        </div>
        
        {/* Footer Sacred Geometry */}
        <div className="absolute right-0 bottom-0 opacity-[0.03] translate-x-1/4 translate-y-1/4">
          <SacredSymbol type="seed" className="w-[500px] h-[500px]" />
        </div>
      </footer>

      <Chatbot lang={lang} />
    </div>
  );
}
