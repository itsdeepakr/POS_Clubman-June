import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useRaktix, orderTotals, inr } from "@/lib/raktix-store";
import { Sparkles, Send, TrendingUp, Trash2, Tag, ChefHat } from "lucide-react";
import { askStatefulAgent } from "@/lib/ai-service";

export const Route = createFileRoute("/app/ai")({
  component: AICopilot,
});

type Msg = { role: "user" | "ai"; text: string };

function AICopilot() {
  const { orders, menu, inventory } = useRaktix();
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "ai",
      text: "Hi! I'm your RAKTIX AI Copilot. Ask me about sales, waste, top items, low stock, or pricing. Try the suggestions below ↓",
    },
  ]);
  const [q, setQ] = useState("");

  const paid = orders.filter((o) => o.status === "paid");
  const totalRev = paid.reduce((s, o) => s + orderTotals(o, menu).total, 0);
  const itemSales: Record<string, number> = {};
  paid.forEach((o) =>
    o.items.forEach((it) => {
      itemSales[it.itemId] = (itemSales[it.itemId] || 0) + it.qty;
    }),
  );
  const top = Object.entries(itemSales).sort((a, b) => b[1] - a[1])[0];
  const topItem = top ? menu.find((m) => m.id === top[0]) : null;
  const low = inventory.filter((i) => i.stock <= i.reorder);

  // explainable insights
  const insights = [
    {
      icon: TrendingUp,
      tone: "primary",
      title: "Top performer this week",
      body: topItem
        ? `${topItem.emoji} ${topItem.name} sold ${top![1]} units. Margin ~ ${Math.round((1 - topItem.cost / topItem.price) * 100)}%. Push as a combo with Butter Naan to increase ticket size by ~₹120.`
        : "Not enough data yet.",
    },
    {
      icon: Trash2,
      tone: "warning",
      title: "Waste prediction (next 24h)",
      body: `Based on ${paid.length} bills, predicted prep waste is ~${Math.max(2, paid.length * 0.4).toFixed(1)} kg. Reduce paneer prep batch by 15% on Mondays — historic Monday demand is 22% lower.`,
    },
    {
      icon: Tag,
      tone: "accent",
      title: "Margin guard alert",
      body: `Tomato cost rose 12% this week. Veg Manchurian effective margin dropped to 58%. Suggest +₹15 price bump or recipe swap to maintain 62% target margin.`,
    },
    {
      icon: ChefHat,
      tone: "success",
      title: "Demand sensing",
      body: `Friday 7–9pm shows 1.7× average ticket volume. Schedule 1 extra captain and pre-prep 8kg biryani rice + 3kg butter chicken gravy.`,
    },
  ];

  const localAnswer = (text: string): string => {
    let reply =
      "I couldn't find data for that. Try asking about revenue, top sellers, low stock, or margins.";
    const t = text.toLowerCase();
    if (t.includes("revenue") || t.includes("sales") || t.includes("today")) {
      reply = `Total revenue across ${paid.length} bills is ${inr(totalRev)}. Average bill: ${inr(paid.length ? Math.round(totalRev / paid.length) : 0)}.`;
    } else if (t.includes("top") || t.includes("best") || t.includes("popular")) {
      reply = topItem
        ? `Your bestseller is ${topItem.emoji} ${topItem.name} with ${top![1]} units sold. It contributes the highest gross margin in the Mains category.`
        : "No sales data yet.";
    } else if (t.includes("stock") || t.includes("inventory") || t.includes("low")) {
      reply = low.length
        ? `${low.length} items are at or below reorder point: ${low.map((i) => `${i.name} (${i.stock}${i.unit})`).join(", ")}. I recommend raising a PO this evening to avoid Friday shortfalls.`
        : "All inventory levels are healthy. No reorder needed today.";
    } else if (t.includes("waste") || t.includes("prep")) {
      reply = `Predicted prep waste for the next 24h is around ${Math.max(2, paid.length * 0.4).toFixed(1)} kg. The biggest contributor historically is over-prepped paneer on weekday lunches — try 15% smaller batches.`;
    } else if (t.includes("price") || t.includes("margin")) {
      reply =
        "Two items have margins below the 60% target: Veg Manchurian (58%) and Dal Makhani (61%). I can simulate a price change — say 'simulate +₹15 on manchurian'.";
    } else if (t.includes("hi") || t.includes("hello")) {
      reply =
        "Hello! I can answer questions about sales, inventory, margins, waste, and customers. Where shall we start?";
    }
    return reply;
  };

  const ask = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Msg = { role: "user" as const, text };
    setMsgs((m) => [...m, userMsg]);
    setQ("");

    try {
      const history = msgs.map((m) => ({
        id: "m-" + Date.now(),
        role: m.role,
        text: m.text,
        at: Date.now(),
      }));
      const res = await askStatefulAgent({ data: { prompt: text, history } });
      let reply = res.reply;
      if (res.status === "fallback") {
        reply = localAnswer(text);
      }
      setMsgs((m) => [...m, { role: "ai" as const, text: reply }]);
    } catch (e) {
      const reply = localAnswer(text);
      setMsgs((m) => [...m, { role: "ai" as const, text: reply }]);
    }
  };

  const suggestions = [
    "What's today's revenue?",
    "Show low stock items",
    "Which item has best margin?",
    "Predict waste tomorrow",
  ];
  const toneBg: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    warning: "bg-warning/15 text-warning-foreground",
    accent: "bg-accent/15 text-accent-foreground",
    success: "bg-success/15 text-success",
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1400px] space-y-6">
      <header>
        <h1 className="text-3xl font-display font-bold flex items-center gap-2">
          <Sparkles className="w-7 h-7 text-primary" />
          AI Copilot
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Explainable insights · Editable recommendations · Traceable to your data
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((i, idx) => (
          <div key={idx} className="bg-card border border-border rounded-xl p-5 shadow-soft">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-lg grid place-items-center ${toneBg[i.tone]}`}>
                <i.icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-bold">{i.title}</h3>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{i.body}</p>
                <div className="mt-3 flex gap-2">
                  <button className="text-xs px-3 py-1.5 rounded-md bg-primary text-primary-foreground font-semibold">
                    Apply
                  </button>
                  <button className="text-xs px-3 py-1.5 rounded-md bg-muted font-semibold">
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="bg-card border border-border rounded-xl shadow-soft flex flex-col h-[400px] lg:h-[500px]">
        <div className="p-5 border-b border-border">
          <h2 className="font-display font-bold">Manager Copilot Chat</h2>
          <p className="text-xs text-muted-foreground">
            Ask anything about your restaurant in natural language
          </p>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-muted rounded-bl-sm"}`}
              >
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t border-border space-y-3">
          <div className="flex gap-2 flex-wrap">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => ask(s)}
                className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-primary/10 hover:text-primary transition"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(q);
            }}
            className="flex gap-2"
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ask about sales, stock, margins…"
              className="flex-1 px-4 py-2.5 rounded-md bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button className="px-4 rounded-md bg-primary-gradient text-primary-foreground">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
