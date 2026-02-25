import { Message } from "@/types/chat";
import { Bot, User, AlertCircle } from "lucide-react";

// Markdown parser funksiyasi
function parseMarkdown(text: string) {
  const parts: { type: 'text' | 'bold'; content: string }[] = [];
  const regex = /\*\*(.*?)\*\*/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Oddiy text qo'shish
    if (match.index > lastIndex) {
      parts.push({
        type: 'text',
        content: text.slice(lastIndex, match.index)
      });
    }
    
    // Bold text qo'shish
    parts.push({
      type: 'bold',
      content: match[1]
    });
    
    lastIndex = regex.lastIndex;
  }
  
  // Oxirgi qism
  if (lastIndex < text.length) {
    parts.push({
      type: 'text',
      content: text.slice(lastIndex)
    });
  }
  
  return parts.length > 0 ? parts : [{ type: 'text' as const, content: text }];
}

// Formatted text komponenti
function FormattedText({ content, isUser }: { content: string; isUser: boolean }) {
  const parts = parseMarkdown(content);
  
  return (
    <p className="text-sm leading-relaxed whitespace-pre-wrap">
      {parts.map((part, index) => (
        part.type === 'bold' ? (
          <strong key={index} className={isUser ? "font-bold" : "font-bold text-gray-900"}>
            {part.content}
          </strong>
        ) : (
          <span key={index}>{part.content}</span>
        )
      ))}
    </p>
  );
}

export default function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  const isSystem = message.role === "system";

  if (isSystem) {
    return (
      <div className="flex justify-center my-4 animate-fadeIn">
        <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-2 rounded-full text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>{message.content}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} animate-fadeIn`}>
      <div className={`flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0 ${
        isUser 
          ? 'bg-gradient-to-br from-gray-700 to-gray-900' 
          : 'bg-gradient-to-br from-blue-500 to-purple-600'
      }`}>
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-white" />
        )}
      </div>
      <div className={`rounded-2xl px-4 py-3 max-w-xl ${
        isUser 
          ? 'bg-gradient-to-br from-gray-700 to-gray-900 text-white rounded-tr-sm' 
          : 'bg-gray-100 text-gray-900 rounded-tl-sm'
      }`}>
        <FormattedText content={message.content} isUser={isUser} />
      </div>
    </div>
  );
}