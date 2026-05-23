import { ChatDemo } from "@/components/chat-demo";
import { PageHeader } from "@/components/page-header";

export default function ChatPage() {
  return (
    <div>
      <PageHeader
        title="AI Chatbot"
        description="Messages go to /api/chat with your OPENAI_API_KEY. Tune the system prompt in that route for your vertical."
      />
      <ChatDemo />
    </div>
  );
}
