"use client";

import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format, isSameDay, parseISO } from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { 
  Sparkles, 
  Send, 
  User, 
  Bot, 
  ArrowDown, 
  MessageCircle, 
  TrendingUp,
  Zap,
  Brain,
  Lightbulb,
  BarChart3,
  X
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

async function fetchChatHistory() {
  const res = await fetch("/api/ai-chat");
  return res.json();
}

async function sendMessage(question) {
  const res = await fetch("/api/ai-chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  return res.json();
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1a1a1f] text-white p-3 rounded-xl shadow-2xl border border-[#2a2a2f] backdrop-blur-sm">
        <div className="font-semibold text-blue-400">{format(parseISO(label), "MMM dd, yyyy")}</div>
        <div className="flex items-center gap-2 mt-1">
          <MessageCircle className="h-4 w-4 text-green-400" />
          <span className="text-sm">Questions: <span className="font-bold text-blue-400">{payload[0].value}</span></span>
        </div>
      </div>
    );
  }
  return null;
}

// Function to convert paragraph text to bullet points
function formatResponseToBullets(text) {
  // Split by common sentence endings and filter out empty strings
  const sentences = text
    .split(/[.!?]+/)
    .map(sentence => sentence.trim())
    .filter(sentence => sentence.length > 10); // Filter out very short fragments
  
  return sentences;
}

export default function AIChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chartData, setChartData] = useState([]);
  const [atBottom, setAtBottom] = useState(true);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const chatEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    fetchChatHistory().then((data) => {
      setMessages(data.messages || []);
      setChartData(
        (data.messages || []).reduce((acc, msg) => {
          const date = format(new Date(msg.createdAt), "yyyy-MM-dd");
          const found = acc.find((d) => d.date === date);
          if (found) found.count += 1;
          else acc.push({ date, count: 1 });
          return acc;
        }, [])
      );
    });
  }, []);

  useEffect(() => {
    if (atBottom) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, atBottom]);

  // Scroll handler for floating button
  useEffect(() => {
    const handleScroll = () => {
      if (!chatContainerRef.current) return;
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      setAtBottom(scrollTop + clientHeight >= scrollHeight - 10);
    };
    const ref = chatContainerRef.current;
    if (ref) ref.addEventListener("scroll", handleScroll);
    return () => ref && ref.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await sendMessage(input);
      if (res.success) {
        setMessages(res.messages);
        setChartData(
          res.messages.reduce((acc, msg) => {
            const date = format(new Date(msg.createdAt), "yyyy-MM-dd");
            const found = acc.find((d) => d.date === date);
            if (found) found.count += 1;
            else acc.push({ date, count: 1 });
            return acc;
          }, [])
        );
        setInput("");
        setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      } else {
        setError(res.error || "Failed to get answer");
      }
    } catch (err) {
      setError("Failed to get answer");
    } finally {
      setLoading(false);
    }
  };

  // Group messages by day for day dividers
  const groupedMessages = [];
  let lastDate = null;
  messages.forEach((msg) => {
    const msgDate = format(new Date(msg.createdAt), "yyyy-MM-dd");
    if (msgDate !== lastDate) {
      groupedMessages.push({ type: "divider", date: msgDate });
      lastDate = msgDate;
    }
    groupedMessages.push({ type: "message", ...msg });
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#1a1a1f] to-[#0f0f14] py-10 px-2 md:px-0 flex flex-col items-center">
      {/* Enhanced Header Card */}
      <Card className="w-full max-w-4xl bg-gradient-to-r from-[#1a1a1f] to-[#1f1f24] border border-[#2a2a2f] mb-8 shadow-2xl backdrop-blur-sm">
        <CardHeader className="text-center pb-4">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-lg opacity-30 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 p-3 rounded-full">
                <Brain className="h-8 w-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-3xl bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent font-bold">
              AI Career Assistant
            </CardTitle>
          </div>
          <p className="text-gray-400 text-lg">Your intelligent companion for career growth and insights</p>
        </CardHeader>
      </Card>

      {/* Main Chat Interface */}
      <Card className="w-full max-w-4xl bg-gradient-to-br from-[#1a1a1f] to-[#1f1f24] border border-[#2a2a2f] mb-8 shadow-2xl backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-400 font-semibold">AI Assistant Online</span>
            </div>
            <div className="flex-1"></div>
            <div className="flex items-center gap-2 text-gray-400">
              <MessageCircle className="h-4 w-4" />
              <span className="text-sm">{messages.length} conversations</span>
            </div>
            {/* AI Analysis Button */}
            <Button
              onClick={() => setShowAnalysis(true)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-xl px-4 py-2 shadow-lg border border-purple-400/30 backdrop-blur-sm transition-all duration-200 hover:scale-105"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              AI Analysis
            </Button>
          </div>

          {/* Enhanced Chat Container */}
          <div 
            ref={chatContainerRef} 
            className="h-[500px] overflow-y-auto bg-gradient-to-b from-[#15151a] to-[#1a1a1f] rounded-2xl p-6 border border-[#2a2a2f] mb-6 shadow-inner relative scrollbar-thin scrollbar-thumb-[#2a2a2f] scrollbar-track-transparent"
          >
            {groupedMessages.length === 0 && (
              <div className="text-center mt-20">
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-xl"></div>
                  <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 p-6 rounded-full w-24 h-24 mx-auto flex items-center justify-center">
                    <Lightbulb className="h-12 w-12 text-white" />
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Start Your AI Journey</h3>
                <p className="text-gray-400 max-w-md mx-auto">
                  Ask me anything about your career, skills development, industry trends, or professional growth strategies.
                </p>
                <div className="mt-6 flex flex-wrap gap-2 justify-center">
                  {[
                    "How can I improve my resume?",
                    "What skills are trending in tech?",
                    "Career advice for beginners",
                    "Interview preparation tips"
                  ].map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => setInput(suggestion)}
                      className="px-4 py-2 bg-[#2a2a2f] hover:bg-[#3a3a3f] text-gray-300 rounded-full text-sm transition-all duration-200 hover:scale-105"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {groupedMessages.map((item, idx) => {
              if (item.type === "divider") {
                return (
                  <div key={"divider-" + item.date} className="flex items-center my-6">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#2a2a2f] to-transparent" />
                    <span className="mx-4 text-xs text-gray-500 bg-[#1a1a1f] px-4 py-2 rounded-full border border-[#2a2a2f] shadow-lg">
                      {format(parseISO(item.date), "EEEE, MMM dd, yyyy")}
                    </span>
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#2a2a2f] to-transparent" />
                  </div>
                );
              }

              // Format AI response into bullet points
              const aiResponseBullets = formatResponseToBullets(item.answer);

              return (
                <div key={item.id} className="mb-8 animate-fade-in">
                  {/* User Message */}
                  <div className="flex items-end gap-3 mb-4">
                    <div className="flex-shrink-0">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full blur-sm opacity-50"></div>
                        <div className="relative bg-gradient-to-r from-blue-500 to-blue-600 w-10 h-10 flex items-center justify-center rounded-full shadow-lg">
                          <User className="h-5 w-5 text-white" />
                        </div>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="bg-gradient-to-r from-blue-600/20 to-blue-700/20 backdrop-blur-sm border border-blue-500/30 text-blue-100 px-6 py-4 rounded-2xl rounded-bl-md shadow-lg max-w-[85%]">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs text-blue-300 font-medium">You</span>
                          <span className="text-xs text-gray-500">•</span>
                          <span className="text-xs text-gray-500">{format(new Date(item.createdAt), "HH:mm")}</span>
                        </div>
                        <p className="text-white leading-relaxed">{item.question}</p>
                      </div>
                    </div>
                  </div>

                  {/* AI Message with Bullet Points */}
                  <div className="flex items-end gap-3 justify-end">
                    <div className="flex-1 flex justify-end">
                      <div className="bg-gradient-to-r from-[#2a2a2f] to-[#1f1f24] backdrop-blur-sm border border-[#3a3a3f] text-gray-100 px-6 py-4 rounded-2xl rounded-br-md shadow-lg max-w-[85%]">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-xs text-purple-300 font-medium">AI Assistant</span>
                          <span className="text-xs text-gray-500">•</span>
                          <span className="text-xs text-gray-500">{format(new Date(item.createdAt), "HH:mm")}</span>
                        </div>
                        <div className="space-y-2">
                          {aiResponseBullets.map((bullet, bulletIdx) => (
                            <div key={bulletIdx} className="flex items-start gap-3">
                              <div className="flex-shrink-0 w-2 h-2 bg-purple-400 rounded-full mt-2"></div>
                              <p className="text-white leading-relaxed text-sm">{bullet}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full blur-sm opacity-50"></div>
                        <div className="relative bg-gradient-to-r from-purple-500 to-pink-600 w-10 h-10 flex items-center justify-center rounded-full shadow-lg">
                          <Bot className="h-5 w-5 text-white" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Enhanced Scroll to Bottom Button */}
            {!atBottom && (
              <button
                className="fixed bottom-32 right-8 z-10 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white p-3 rounded-full shadow-2xl animate-bounce border border-blue-400/30 backdrop-blur-sm"
                onClick={() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" })}
                title="Scroll to bottom"
              >
                <ArrowDown className="h-5 w-5" />
              </button>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Enhanced Input Form */}
          <form onSubmit={handleSend} className="relative">
            <div className="flex gap-3 items-end">
              <div className="flex-1 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-sm"></div>
                <Input
                  className="relative bg-[#1a1a1f] text-white border border-[#2a2a2f] focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-2xl px-6 py-4 text-base shadow-lg backdrop-blur-sm placeholder-gray-500"
                  placeholder="Ask me anything about your career, skills, or industry trends..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  autoFocus
                />
              </div>
              <Button 
                type="submit" 
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-2xl px-8 py-4 text-base shadow-2xl border border-blue-400/30 backdrop-blur-sm transition-all duration-200 hover:scale-105" 
                disabled={loading || !input.trim()}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Thinking...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Send className="h-5 w-5" />
                    <span>Send</span>
                  </div>
                )}
              </Button>
            </div>
            {error && (
              <div className="mt-3 p-3 bg-red-900/20 border border-red-500/30 text-red-400 rounded-xl text-sm flex items-center gap-2">
                <Zap className="h-4 w-4" />
                {error}
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* AI Analysis Popup Dialog */}
      <Dialog open={showAnalysis} onOpenChange={setShowAnalysis}>
        <DialogContent className="bg-gradient-to-br from-[#1a1a1f] to-[#1f1f24] border border-[#2a2a2f] max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-white flex items-center gap-3">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-2 rounded-xl">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              AI Interaction Analytics
            </DialogTitle>
            <Button
              onClick={() => setShowAnalysis(false)}
              variant="ghost"
              className="text-gray-400 hover:text-white hover:bg-[#2a2a2f] rounded-full p-2"
            >
              <X className="h-5 w-5" />
            </Button>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Analytics Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-r from-blue-600/20 to-blue-700/20 border border-blue-500/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MessageCircle className="h-5 w-5 text-blue-400" />
                  <span className="text-blue-400 font-semibold">Total Conversations</span>
                </div>
                <div className="text-2xl font-bold text-white">{messages.length}</div>
              </div>
              
              <div className="bg-gradient-to-r from-purple-600/20 to-purple-700/20 border border-purple-500/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-purple-400" />
                  <span className="text-purple-400 font-semibold">Active Days</span>
                </div>
                <div className="text-2xl font-bold text-white">{chartData.length}</div>
              </div>
              
              <div className="bg-gradient-to-r from-green-600/20 to-green-700/20 border border-green-500/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Brain className="h-5 w-5 text-green-400" />
                  <span className="text-green-400 font-semibold">AI Insights</span>
                </div>
                <div className="text-2xl font-bold text-white">{messages.filter(m => m.answer).length}</div>
              </div>
            </div>

            {/* Enhanced Chart */}
            <div className="bg-gradient-to-br from-[#15151a] to-[#1a1a1f] rounded-2xl p-6 border border-[#2a2a2f]">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-2 rounded-xl">
                  <TrendingUp className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">Your Learning Journey</h3>
                  <p className="text-gray-400 text-sm">Track your AI interaction patterns over time</p>
                </div>
              </div>
              
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <defs>
                    <linearGradient id="colorQuestions" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorQuestionsBorder" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#60a5fa" stopOpacity={1}/>
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity={1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2f" opacity={0.5} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#6b7280" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(value) => format(parseISO(value), "MMM dd")}
                  />
                  <YAxis 
                    allowDecimals={false} 
                    stroke="#6b7280" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="top" 
                    height={36} 
                    iconType="circle" 
                    wrapperStyle={{ color: '#60a5fa' }}
                    formatter={(value) => <span className="text-white">{value}</span>}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke="url(#colorQuestionsBorder)" 
                    fillOpacity={1} 
                    fill="url(#colorQuestions)" 
                    strokeWidth={3} 
                    dot={{ 
                      r: 6, 
                      fill: '#3b82f6', 
                      stroke: '#ffffff', 
                      strokeWidth: 2,
                      filter: 'drop-shadow(0 0 6px rgba(59, 130, 246, 0.5))'
                    }}
                    activeDot={{ 
                      r: 8, 
                      fill: '#60a5fa', 
                      stroke: '#ffffff', 
                      strokeWidth: 3 
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
              
              <div className="flex items-center justify-center gap-2 mt-4 text-gray-400">
                <MessageCircle className="h-4 w-4" />
                <span className="text-sm">Questions asked per day • Total: {messages.length} conversations</span>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        .animate-fade-in {
          animation: fadeIn 0.6s ease-out;
        }
        @keyframes fadeIn {
          from { 
            opacity: 0; 
            transform: translateY(20px) scale(0.95); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
          }
        }
        
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
        
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #2a2a2f;
          border-radius: 3px;
        }
        
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #3a3a3f;
        }
      `}</style>
    </div>
  );
} 