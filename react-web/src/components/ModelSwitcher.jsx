// components/ModelSwitcher.jsx
"use client";

export default function ModelSwitcher({ provider, onChange }) {
  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <button
        onClick={() => onChange("openai")}
        style={{
          padding: "6px 12px",
          borderRadius: "8px",
          border: "1px solid #333",
          background: provider === "openai" ? "#43C39B" : "transparent",
          color: provider === "openai" ? "#0B0B0C" : "#DDE1ED",
          cursor: "pointer",
          fontSize: "12.5px",
        }}
      >
        OpenAI
      </button>
      <button
        onClick={() => onChange("deepseek")}
        style={{
          padding: "6px 12px",
          borderRadius: "8px",
          border: "1px solid #333",
          background: provider === "deepseek" ? "#43C39B" : "transparent",
          color: provider === "deepseek" ? "#0B0B0C" : "#DDE1ED",
          cursor: "pointer",
          fontSize: "12.5px",
        }}
      >
        DeepSeek
      </button>
    </div>
  );
}