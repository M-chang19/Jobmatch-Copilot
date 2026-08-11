// In your chat page component
import { useState } from "react";
import ModelSwitcher from "@/components/ModelSwitcher";

export default function ChatPage() {
    const [provider, setProvider] = useState("openai");
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");

    const sendMessage = async () => {
        const newMessages = [...messages, { role: "user", content: input }];
        setMessages(newMessages);
        setInput("");

        const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: newMessages, provider }),
        });

        const data = await res.json();
        setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    };

    return (
        <div>
            <ModelSwitcher provider={provider} onChange={setProvider} />
            {/* your existing chat UI */}
        </div>
    );
}