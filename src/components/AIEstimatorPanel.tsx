import React, { useState } from 'react';
import { Sparkles, Send, CheckCircle2, RotateCcw, AlertCircle } from 'lucide-react';
import { Material, Hardware } from '../types/boq';
import { parseNaturalLanguageQuery } from '../utils/aiEstimator';

interface AIEstimatorPanelProps {
  materials: Material[];
  hardwareList: Hardware[];
  onApplyParsedConfig: (config: any) => void;
}

export default function AIEstimatorPanel({
  materials,
  hardwareList,
  onApplyParsedConfig
}: AIEstimatorPanelProps) {
  const [query, setQuery] = useState('');
  const [parsedResult, setParsedResult] = useState<any | null>(null);
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; parsed?: boolean }>>([
    {
      sender: 'ai',
      text: 'สวัสดีครับ! ผมเป็นผู้ช่วย AI Estimator ของคุณ สามารถพิมพ์ป้อนความต้องการเฟอร์นิเจอร์บิ้วอิน เช่น "ทำตู้เสื้อผ้า 3600 x 2700 x 600 ไม้ HMR สีเทา บานพับ Blum มีลิ้นชัก 6 ช่องและไฟ LED" เพื่อให้ผมคำนวณและตั้งค่า BOQ ให้โดยอัตโนมัติได้ทันทีครับ'
    }
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userText = query;
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setQuery('');

    // Parse the query
    setTimeout(() => {
      try {
        const parsed = parseNaturalLanguageQuery(userText, materials, hardwareList);
        setParsedResult(parsed);
        setMessages(prev => [
          ...prev, 
          { 
            sender: 'ai', 
            text: parsed.feedbackMessage,
            parsed: true
          }
        ]);
      } catch (err) {
        setMessages(prev => [
          ...prev, 
          { 
            sender: 'ai', 
            text: 'ขออภัยครับ ไม่สามารถวิเคราะห์ขนาดตู้ได้ชัดเจน กรุณาระบุรายละเอียด เช่น "ตู้เสื้อผ้า 3000 x 2400 x 600 มม." อีกครั้งครับ' 
          }
        ]);
      }
    }, 450);
  };

  const handleApply = () => {
    if (parsedResult) {
      onApplyParsedConfig(parsedResult);
      setMessages(prev => [
        ...prev, 
        { 
          sender: 'ai', 
          text: 'ดำเนินการซิงโครไนซ์ขนาดตู้เสื้อผ้า อุปกรณ์ฟิตติ้ง และวัสดุลงในแผงควบคุม BOQ เรียบร้อยแล้วครับ! กรุณาตรวจสอบข้อมูลในแท็บถัดไป' 
        }
      ]);
      setParsedResult(null);
    }
  };

  return (
    <div className="bg-white dark:bg-card-dark rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-[500px]">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800/80 bg-gradient-to-r from-accent/10 to-transparent flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-accent/20 flex items-center justify-center border border-accent">
            <Sparkles className="h-4 w-4 text-accent" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">AI Cost Estimator</h3>
            <span className="text-[10px] text-slate-400 font-semibold block -mt-0.5">Natural Language Processing</span>
          </div>
        </div>
        <button 
          onClick={() => {
            setParsedResult(null);
            setMessages([
              {
                sender: 'ai',
                text: 'ระบบรีเซ็ตแล้ว สามารถป้อนคำสั่งจำลองใหม่ได้ทันทีครับ'
              }
            ]);
          }}
          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 dark:text-slate-500 transition-colors"
          title="ล้างแชท"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-grow p-4 overflow-y-auto space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-lg p-3 text-xs leading-relaxed ${
              msg.sender === 'user'
                ? 'bg-slate-900 dark:bg-accent/25 text-white dark:text-accent-light rounded-br-none border border-transparent dark:border-accent/30 shadow'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-200/40 dark:border-slate-800 shadow-sm'
            }`}>
              <pre className="whitespace-pre-wrap font-sans font-medium">{msg.text}</pre>
              
              {/* Action buttons inside the message box for parsed config */}
              {msg.parsed && parsedResult && (
                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/60 flex justify-end gap-2">
                  <button 
                    onClick={handleApply}
                    className="flex items-center gap-1 bg-accent hover:bg-accent-dark text-slate-900 font-bold px-3 py-1.5 rounded-lg text-[10px] shadow transition-all"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> ใช้แบบร่างบิ้วอินนี้
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input box */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/40 rounded-b-xl flex gap-2">
        <input 
          type="text" 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="เช่น ตู้เสื้อผ้า 3600 x 2700 x 600 บานพับ Blum..."
          className="flex-grow bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-accent focus:border-accent focus:outline-none dark:text-white"
        />
        <button 
          type="submit"
          className="bg-primary hover:bg-secondary dark:bg-accent dark:hover:bg-accent-light p-2.5 rounded-lg text-white dark:text-primary transition-all flex items-center justify-center"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
