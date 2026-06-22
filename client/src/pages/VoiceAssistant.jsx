import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Send, Volume2, Bot, User, VolumeX, Sparkles } from 'lucide-react';

export default function VoiceAssistant() {
  const { language, t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Setup Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      
      recognition.onstart = () => {
        setIsListening(true);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognition.onerror = (e) => {
        console.error('Speech Recognition Error:', e.error);
        setIsListening(false);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputText(transcript);
          handleSendQuery(transcript);
        }
      };

      recognitionRef.current = recognition;
    }

    // Fetch initial chat history
    const fetchChatHistory = async () => {
      try {
        const res = await api.voice.getHistory();
        if (res.success) {
          const formatted = res.history.flatMap(chat => [
            { id: `q-${chat._id}`, text: chat.userQuery, sender: 'user' },
            { id: `r-${chat._id}`, text: chat.botResponse, sender: 'bot', lang: chat.language }
          ]);
          setMessages(formatted);
        }
      } catch (err) {
        console.warn('Failed to load chat history:', err.message);
      }
    };

    fetchChatHistory();
  }, []);

  // Scroll to bottom when messages list updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle TTS Text-To-Speech playback
  const speakText = (text, lang) => {
    if (!speechEnabled) return;
    
    // Stop any ongoing voice synthesis
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Map standard language parameters to voice locales
    if (lang === 'hi') {
      utterance.lang = 'hi-IN';
    } else if (lang === 'mr') {
      utterance.lang = 'mr-IN'; // Marathi India
    } else {
      utterance.lang = 'en-IN'; // English India
    }

    // Adjust rate for clear comprehension by rural users
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      // Set language locale dynamically based on navbar selection
      if (language === 'hi') {
        recognitionRef.current.lang = 'hi-IN';
      } else if (language === 'mr') {
        recognitionRef.current.lang = 'mr-IN';
      } else {
        recognitionRef.current.lang = 'en-IN';
      }
      
      recognitionRef.current.start();
    }
  };

  const handleSendQuery = async (queryText) => {
    const textToSend = queryText || inputText;
    if (!textToSend.trim()) return;

    setInputText('');
    const userMessageId = `user-${Date.now()}`;
    const botMessageId = `bot-${Date.now()}`;

    // Add user message to state
    setMessages(prev => [...prev, { id: userMessageId, text: textToSend, sender: 'user' }]);
    setLoading(true);

    try {
      const res = await api.voice.chat(textToSend, language);
      if (res.success) {
        const botText = res.report ? res.report.botResponse : res.chat.botResponse;
        
        // Add response to messages
        setMessages(prev => [...prev, { id: botMessageId, text: botText, sender: 'bot', lang: language }]);
        
        // Automatically speak response
        speakText(botText, language);
      }
    } catch (e) {
      setMessages(prev => [...prev, { id: botMessageId, text: 'Connection failed, please check your network.', sender: 'bot', lang: 'en' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-4xl mx-auto flex flex-col h-[calc(100vh-6rem)]">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white font-sans flex items-center">
            <Sparkles size={24} className="text-primary-500 mr-2 animate-pulse" />
            <span>{t('voiceTitle')}</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-xs">{t('voiceSubtitle')}</p>
        </div>

        {/* TTS Toggle */}
        <button
          onClick={() => {
            setSpeechEnabled(!speechEnabled);
            window.speechSynthesis.cancel();
          }}
          className={`flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-2xl border transition-all duration-150 self-start sm:self-auto
            ${speechEnabled ? 'text-primary-600 bg-primary-50 border-primary-100 dark:bg-primary-950/20 dark:border-primary-900/30' : 'text-gray-500 bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-800'}
          `}
        >
          {speechEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{speechEnabled ? 'Speech Active' : 'Speech Muted'}</span>
        </button>
      </div>

      {/* Chat Display Box */}
      <div className="flex-1 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-sm p-4 md:p-6 overflow-y-auto space-y-4 min-h-0 flex flex-col">
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 py-16">
            <div className="bg-primary-50 dark:bg-primary-950/30 p-4 rounded-full text-primary-500">
              <Bot size={44} className="animate-bounce" />
            </div>
            <h4 className="font-bold text-gray-800 dark:text-gray-200">How can I help you today?</h4>
            <p className="text-xs text-gray-400 max-w-xs">
              "Maine pichle saal gehu ugaya tha, ab kya ugau?" (I grew wheat last year, what should I grow now?)
            </p>
          </div>
        ) : (
          <div className="space-y-4 flex-1">
            {messages.map((msg) => {
              const isBot = msg.sender === 'bot';
              return (
                <div 
                  key={msg.id}
                  className={`flex items-start gap-3.5 max-w-[85%] ${isBot ? 'mr-auto text-left' : 'ml-auto flex-row-reverse text-right'}`}
                >
                  {/* Icon Avatar */}
                  <div className={`p-2 rounded-xl shrink-0
                    ${isBot ? 'bg-primary-100 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400' : 'bg-earth-100 dark:bg-earth-950/30 text-earth-600 dark:text-earth-400'}
                  `}>
                    {isBot ? <Bot size={16} /> : <User size={16} />}
                  </div>

                  {/* Bubble body */}
                  <div className="space-y-1">
                    <div className={`px-4 py-3 rounded-2xl text-xs leading-relaxed shadow-sm
                      ${isBot ? 'bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-none' : 'bg-primary-600 text-white rounded-tr-none'}
                    `}>
                      <p>{msg.text}</p>
                    </div>

                    {/* Speech Playback Trigger */}
                    {isBot && (
                      <button
                        onClick={() => speakText(msg.text, msg.lang)}
                        className="flex items-center space-x-1 px-2 py-1 hover:bg-gray-50 dark:hover:bg-gray-800 text-[10px] text-gray-400 hover:text-primary-500 rounded-lg transition-all"
                        title={t('speakResponse')}
                      >
                        <Volume2 size={12} />
                        <span>Listen</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
            
            {/* Loading placeholder bubble */}
            {loading && (
              <div className="flex items-start gap-3.5 mr-auto text-left max-w-[85%]">
                <div className="p-2 rounded-xl bg-primary-100 dark:bg-primary-950/30 text-primary-600 shrink-0">
                  <Bot size={16} />
                </div>
                <div className="px-4 py-3 rounded-2xl rounded-tl-none bg-gray-50 dark:bg-gray-800 text-xs text-gray-400 flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input panel (Voice button + text box) */}
      <div className="flex items-center space-x-2 shrink-0">
        
        {/* Voice Microphone Trigger */}
        <button
          onClick={toggleListening}
          className={`p-4 rounded-full text-white shadow-lg transition-all duration-300 relative
            ${isListening ? 'bg-red-500 pulse-active' : 'bg-primary-600 hover:bg-primary-700 glow-green'}
          `}
          title={t('micTap')}
        >
          {isListening ? <MicOff size={24} /> : <Mic size={24} />}
        </button>

        {/* Text Box */}
        <div className="flex-1 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-full p-1.5 flex items-center shadow-sm">
          <input
            type="text"
            placeholder={isListening ? t('micListening') : t('typePlaceholder')}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => { if(e.key === 'Enter') handleSendQuery(); }}
            className="flex-1 px-4 py-2 text-xs bg-transparent focus:outline-none dark:text-white"
            disabled={isListening}
          />
          <button
            onClick={() => handleSendQuery()}
            disabled={!inputText.trim() || isListening || loading}
            className="p-3 bg-primary-600 disabled:bg-gray-200 dark:disabled:bg-gray-800 text-white rounded-full transition-all duration-150 hover:bg-primary-700"
          >
            <Send size={14} />
          </button>
        </div>

      </div>

    </div>
  );
}
