import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { submitAnswerTurnApi, startInterviewSessionApi, fetchInterviewSessionApi } from '../services/api';
import { Candidate, ConversationMessage, InterviewState, UserIntentType } from '../types';
import {
  AlertCircle,
  Award,
  Brain,
  CheckCircle2,
  ChevronRight,
  Code2,
  Cpu,
  CornerDownLeft,
  HelpCircle,
  Loader2,
  LogOut,
  MessageSquare,
  RefreshCw,
  Send,
  Sparkles,
  User,
  Zap
} from 'lucide-react';

interface InterviewRoomPageProps {
  sessionId: string;
  activeCandidate: Candidate | null;
  onInterviewCompleted: (sessionId: string) => void;
}

export const InterviewRoomPage: React.FC<InterviewRoomPageProps> = ({
  sessionId,
  activeCandidate,
  onInterviewCompleted
}) => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [currentTopic, setCurrentTopic] = useState<string>('Retrieval-Augmented Generation (RAG)');
  const [difficulty, setDifficulty] = useState<string>('intermediate');
  const [questionCount, setQuestionCount] = useState<number>(0);
  const [candidateInput, setCandidateInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEnding, setIsEnding] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    async function initRoom() {
      if (!sessionId) {
        navigate('/interview/setup');
        return;
      }

      setIsLoading(true);
      try {
        const stateRes = await fetchInterviewSessionApi(sessionId);
        if (stateRes && stateRes.conversationHistory && stateRes.conversationHistory.length > 0) {
          setMessages(stateRes.conversationHistory);
          setCurrentTopic(stateRes.currentTopic || 'RAG');
          setDifficulty((stateRes.difficulty as string) || 'intermediate');
          setQuestionCount(stateRes.questionsAsked || 0);
          setIsLoading(false);
          return;
        }

        const startRes = await startInterviewSessionApi(sessionId, activeCandidate || {
          id: 'CAND-001',
          name: 'Sarah Johnson',
          member: { id: 'CAND-001', name: 'Sarah Johnson', jobRole: 'AI Engineer', yearsExperience: 3, education: 'BS Computer Science', status: 'COMPLETED' }
        });
        if (startRes && startRes.reply) {
          const welcomeMsg: ConversationMessage = {
            role: 'assistant',
            content: startRes.reply,
            intent: 'GREETING',
            timestamp: new Date().toISOString()
          };
          setMessages([welcomeMsg]);
          setCurrentTopic(startRes.data?.topic || 'Retrieval-Augmented Generation (RAG)');
          setQuestionCount(0);
        }
      } catch (err: any) {
        console.warn('Error starting session:', err);
        const fallbackWelcome: ConversationMessage = {
          role: 'assistant',
          content: `Hello ${activeCandidate?.name || 'Candidate'}! 👋 Welcome to your AI technical interview. Ready to get started?`,
          intent: 'GREETING',
          timestamp: new Date().toISOString()
        };
        setMessages([fallbackWelcome]);
      } finally {
        setIsLoading(false);
      }
    }

    initRoom();
  }, [sessionId]);

  const handleSendMessage = async () => {
    const text = candidateInput.trim();
    if (!text || isLoading) return;

    setErrorMsg(null);
    setIsLoading(true);

    const userMessage: ConversationMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setCandidateInput('');

    try {
      const res = await submitAnswerTurnApi(sessionId, text);

      if (res && res.done) {
        onInterviewCompleted(sessionId);
        navigate('/interview/completed');
        return;
      }

      if (res && res.reply) {
        const aiMessage: ConversationMessage = {
          role: 'assistant',
          content: res.reply,
          intent: res.intent || 'TECHNICAL_ANSWER',
          timestamp: new Date().toISOString()
        };

        setMessages([...updatedMessages, aiMessage]);

        if (res.data?.topic) setCurrentTopic(res.data.topic);
        if (res.data?.difficulty) setDifficulty(res.data.difficulty);
        if (res.data?.questionNumber !== undefined) setQuestionCount(res.data.questionNumber);
      }
    } catch (err: any) {
      console.warn('Error sending message:', err);
      const fallbackAiMsg: ConversationMessage = {
        role: 'assistant',
        content: 'Thanks for your input. Let us continue with our technical discussion.',
        timestamp: new Date().toISOString()
      };
      setMessages([...updatedMessages, fallbackAiMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const candidateName = activeCandidate?.name || activeCandidate?.member?.name || 'Candidate';

  const getIntentBadge = (intent?: UserIntentType) => {
    switch (intent) {
      case 'GREETING':
        return { label: 'Greeting', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
      case 'CONFIRMATION':
        return { label: 'Ready', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' };
      case 'TECHNICAL_ANSWER':
        return { label: 'Technical Question', color: 'bg-brand-500/10 text-brand-400 border-brand-500/20' };
      case 'REPEAT_REQUEST':
        return { label: 'Repeat Question', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
      case 'CONFUSION':
      case 'CLARIFICATION_REQUEST':
        return { label: 'Clarification', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' };
      case "DON'T_KNOW":
        return { label: 'Hint Provided', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' };
      case 'TECHNICAL_EXPLANATION_REQUEST':
        return { label: 'Concept Breakdown', color: 'bg-pink-500/10 text-pink-400 border-pink-500/20' };
      case 'THANK_YOU':
        return { label: 'Gratitude', color: 'bg-teal-500/10 text-teal-400 border-teal-500/20' };
      case 'OFF_TOPIC':
        return { label: 'Redirect', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20' };
      default:
        return { label: 'Conversational', color: 'bg-slate-800 text-slate-300 border-slate-700' };
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 flex flex-col h-[calc(100vh-5rem)]">
      
      {/* TOP HEADER */}
      <div className="glass-panel px-5 py-3.5 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-brand-500/20">
              AI
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-950 animate-pulse" />
          </div>
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              Conversational AI Lead Interviewer
              <span className="text-[10px] px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 font-mono">
                Live Chat
              </span>
            </div>
            <div className="text-xs text-slate-400">Evaluating: {candidateName}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300">
            Topic: <span className="text-brand-400 font-bold">{currentTopic}</span>
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300">
            Technical Questions: <span className="text-white font-bold">{questionCount}</span> / 8+
          </div>

          <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono font-semibold text-purple-300 capitalize">
            {difficulty}
          </div>

          <button
            onClick={() => {
              onInterviewCompleted(sessionId);
              navigate('/interview/completed');
            }}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-850 border border-slate-800 transition-colors flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Finish</span>
          </button>
        </div>
      </div>

      {/* CHAT MESSAGES STREAM */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map((msg, idx) => {
          const isAi = msg.role === 'assistant';
          const badge = isAi ? getIntentBadge(msg.intent) : null;

          return (
            <div key={idx} className={`flex items-start gap-3 max-w-3xl ${isAi ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}>
              
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 mt-1 ${isAi ? 'bg-brand-600 text-white' : 'bg-purple-600 text-white'}`}>
                {isAi ? 'AI' : candidateName.charAt(0)}
              </div>

              <div className={`p-4 rounded-2xl border space-y-1.5 shadow-md ${isAi ? 'glass-panel border-slate-800 bg-slate-900/90 text-slate-100' : 'bg-brand-950/40 border-brand-500/30 text-slate-100'}`}>
                
                {isAi && badge && (
                  <div className="flex items-center justify-between text-[11px] pb-1 border-b border-slate-800/80">
                    <span className="font-semibold text-brand-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> Lead AI Interviewer
                    </span>
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-medium ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>
                )}

                <div className="text-sm font-sans leading-relaxed whitespace-pre-wrap">
                  {msg.content}
                </div>
              </div>

            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-3 max-w-md mr-auto">
            <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold text-xs shrink-0 animate-pulse">
              AI
            </div>
            <div className="glass-panel px-4 py-3 rounded-2xl border border-slate-800 flex items-center gap-2 text-xs text-brand-300">
              <Loader2 className="w-4 h-4 animate-spin text-brand-400" />
              <span>Analyzing intent & preparing natural response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* INPUT AREA */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-3 shrink-0">
        
        {errorMsg && (
          <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="relative">
          <textarea
            value={candidateInput}
            onChange={(e) => setCandidateInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Type your message... (Try 'good morning', 'yes', 'can you repeat?', 'what does RAG mean?', or your technical answer)"
            rows={2}
            disabled={isLoading}
            className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-colors font-mono-code resize-none"
          />

          <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
            <span className="text-[11px] text-slate-500 hidden sm:inline">
              Conversational AI Layer active. Respond naturally to the interviewer.
            </span>
            
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !candidateInput.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-md shadow-brand-500/20 disabled:opacity-40 transition-all ml-auto"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>Send Message</span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
