import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Send, X, Bot, User, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import type { ChatMessage } from "@/types/course";

const MENTOR_RESPONSES: Record<string, string> = {
  default: `I'm here to help you learn! 🎓

**Simple Explanation:** I can break down any concept into easy-to-understand pieces.

**How I Can Help:**
- Answer your questions about the course material
- Explain concepts in multiple ways
- Provide real-world examples and analogies
- Help you understand your mistakes

What would you like to learn about today?`,
  
  help: `Of course! I'm your AI learning mentor. Here's how I explain things:

1. **Simple Explanation** - Easy to understand overview
2. **Technical Details** - The deeper mechanics
3. **Code Example** - Practical implementation (if applicable)
4. **Real-World Analogy** - Relatable comparison
5. **Common Mistakes** - What to avoid
6. **Check Question** - To verify understanding

Just ask me anything about your course! 💡`,

  stuck: `Don't worry, getting stuck is part of learning! 🌟

**Let's work through this together:**

First, can you tell me:
- What concept are you struggling with?
- What have you tried so far?
- Where exactly does it get confusing?

Remember: Every expert was once a beginner. You've got this! 💪`,
};

export function AIMentorChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: MENTOR_RESPONSES.default,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const lowerInput = input.toLowerCase();
      let response = `Great question! Let me help you understand this better.

**Simple Explanation:**
${input.length > 20 ? "This is an interesting topic" : "Let me clarify"}. The key concept here involves understanding the fundamentals and building from there.

**Technical Explanation:**
From a technical perspective, this involves several interconnected components working together to achieve the desired outcome.

**Real-World Analogy:**
Think of it like building blocks - each piece supports the next, and together they create something greater.

**Common Mistakes to Avoid:**
- Don't rush through the basics
- Make sure to practice regularly
- Always test your understanding

**Check Your Understanding:**
Can you explain this concept back to me in your own words?

Keep up the great work! 🌟`;

      if (lowerInput.includes("help")) {
        response = MENTOR_RESPONSES.help;
      } else if (lowerInput.includes("stuck") || lowerInput.includes("confused")) {
        response = MENTOR_RESPONSES.stuck;
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Button
              variant="hero"
              size="xl"
              className="rounded-full w-16 h-16 p-0 shadow-xl"
              onClick={() => setIsOpen(true)}
            >
              <MessageCircle className="w-7 h-7" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[400px] max-w-[calc(100vw-3rem)]"
          >
            <Card variant="elevated" className="overflow-hidden shadow-2xl">
              {/* Header */}
              <div className="p-4 bg-gradient-to-r from-primary to-[hsl(280,75%,55%)] text-primary-foreground">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">AI Learning Mentor</h3>
                      <p className="text-xs text-primary-foreground/70">Always here to help</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-primary-foreground hover:bg-white/20"
                    onClick={() => setIsOpen(false)}
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <div className="h-[400px] overflow-y-auto p-4 space-y-4 bg-muted/30">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-gradient-to-br from-primary to-[hsl(280,75%,55%)] text-primary-foreground"
                      }`}
                    >
                      {message.role === "user" ? (
                        <User className="w-4 h-4" />
                      ) : (
                        <Bot className="w-4 h-4" />
                      )}
                    </div>
                    <div
                      className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground rounded-tr-md"
                          : "bg-card shadow-sm rounded-tl-md"
                      }`}
                    >
                      <div className="whitespace-pre-wrap prose prose-sm max-w-none [&>*]:my-1 [&>ul]:ml-4 [&>ol]:ml-4">
                        {message.content.split("\n").map((line, i) => {
                          if (line.startsWith("**") && line.endsWith("**")) {
                            return (
                              <p key={i} className="font-semibold text-foreground">
                                {line.replace(/\*\*/g, "")}
                              </p>
                            );
                          }
                          if (line.startsWith("- ")) {
                            return (
                              <p key={i} className="pl-2">
                                • {line.substring(2)}
                              </p>
                            );
                          }
                          return line ? <p key={i}>{line}</p> : <br key={i} />;
                        })}
                      </div>
                    </div>
                  </motion.div>
                ))}

                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-3"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-[hsl(280,75%,55%)] flex items-center justify-center">
                      <Bot className="w-4 h-4 text-primary-foreground" />
                    </div>
                    <div className="bg-card shadow-sm rounded-2xl rounded-tl-md p-3 flex items-center gap-1">
                      <motion.span
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1, repeat: Infinity }}
                        className="w-2 h-2 bg-muted-foreground rounded-full"
                      />
                      <motion.span
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                        className="w-2 h-2 bg-muted-foreground rounded-full"
                      />
                      <motion.span
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                        className="w-2 h-2 bg-muted-foreground rounded-full"
                      />
                    </div>
                  </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t bg-card">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex gap-2"
                >
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask me anything..."
                    className="flex-1"
                    disabled={isTyping}
                  />
                  <Button type="submit" size="icon" disabled={!input.trim() || isTyping}>
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
