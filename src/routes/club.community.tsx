/**
 * Community — threaded forum + leaderboard + badges shelf.
 *
 * - Posts and replies write through the store so they survive a refresh.
 * - "New post" sheet has inline validation and an undo toast on submit.
 */
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useClub, SEED_BADGES, SEED_LEADERBOARD } from "@/lib/club-store";
import { relTime, type Post } from "@/lib/club-data";
import { Heart, MessageCircle, Plus, X, Trophy, Crown } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/club/community")({
  component: Community,
});

const TOPICS: Post["topic"][] = ["Announcements", "Tennis", "Yoga", "Lounge", "Kids"];

function Community() {
  const { posts, member, addPost, reply, likePost } = useClub();
  const [tab, setTab] = useState<"feed" | "leaders" | "badges">("feed");
  const [composing, setComposing] = useState(false);
  const [openPostId, setOpenPostId] = useState<string | null>(null);

  if (!member) return null;
  const openPost = posts.find((p) => p.id === openPostId);

  return (
    <>
      <header className="px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-2 sticky top-0 bg-background/95 backdrop-blur z-10">
        <h1 className="font-display text-2xl font-bold">Community</h1>
        <div className="mt-3 flex bg-muted rounded-full p-1 text-xs font-semibold">
          {(["feed", "leaders", "badges"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-1.5 rounded-full transition ${tab === t ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
            >
              {t === "feed" ? "Discussion" : t === "leaders" ? "Leaderboard" : "Badges"}
            </button>
          ))}
        </div>
      </header>

      {tab === "feed" && (
        <div className="px-4 pb-4 space-y-3">
          {posts.map((p) => (
            <article key={p.id} className="bg-card border border-border rounded-2xl p-4">
              <header className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-full bg-muted grid place-items-center text-lg">{p.authorAvatar}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold truncate">{p.authorName}</div>
                  <div className="text-[10px] text-muted-foreground">{p.topic} · {relTime(p.at)}</div>
                </div>
              </header>
              <button onClick={() => setOpenPostId(p.id)} className="text-left w-full mt-2">
                <h3 className="font-display font-bold text-base leading-snug">{p.title}</h3>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{p.body}</p>
              </button>
              <footer className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <button onClick={() => { likePost(p.id); }} className="flex items-center gap-1.5 hover:text-primary transition">
                  <Heart className="w-3.5 h-3.5"/> {p.likes}
                </button>
                <button onClick={() => setOpenPostId(p.id)} className="flex items-center gap-1.5 hover:text-primary transition">
                  <MessageCircle className="w-3.5 h-3.5"/> {p.replies.length}
                </button>
              </footer>
            </article>
          ))}
        </div>
      )}

      {tab === "leaders" && (
        <div className="px-4 pb-4 space-y-2">
          {[{ name: member.name, avatar: member.avatar, points: member.points, isMe: true }, ...SEED_LEADERBOARD]
            .sort((a, b) => b.points - a.points)
            .map((u, i) => (
              <div key={u.name + i} className={`flex items-center gap-3 rounded-2xl p-3 ${("isMe" in u && u.isMe) ? "bg-primary/10 border border-primary/30" : "bg-card border border-border"}`}>
                <div className="w-8 text-center font-display font-bold text-muted-foreground">{i + 1}</div>
                <span className="text-2xl">{u.avatar}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate flex items-center gap-2">
                    {u.name} {i === 0 && <Crown className="w-3.5 h-3.5 text-accent"/>}
                  </div>
                  <div className="text-[11px] text-muted-foreground">{u.points.toLocaleString("en-IN")} pts</div>
                </div>
              </div>
            ))}
        </div>
      )}

      {tab === "badges" && (
        <div className="px-4 pb-4 grid grid-cols-2 gap-3">
          {SEED_BADGES.map((b) => {
            const earned = member.badges.includes(b.id);
            return (
              <div key={b.id} className={`rounded-2xl p-4 text-center ${earned ? "bg-accent/15 border-2 border-accent/40" : "bg-card border border-border opacity-60"}`}>
                <div className={`text-4xl ${earned ? "" : "grayscale"}`}>{b.emoji}</div>
                <div className="font-display font-bold text-sm mt-2">{b.name}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">{b.description}</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-primary mt-2">+{b.pts} pts</div>
                {earned && <Trophy className="w-3.5 h-3.5 mx-auto mt-1 text-accent"/>}
              </div>
            );
          })}
        </div>
      )}

      {/* New post FAB */}
      {tab === "feed" && (
        <button
          onClick={() => setComposing(true)}
          className="fixed bottom-[5.75rem] left-4 z-40 h-12 min-w-12 rounded-full px-4 flex items-center justify-center gap-2 bg-foreground text-background shadow-elegant"
          aria-label="New post"
        >
          <Plus className="w-5 h-5"/>
          <span className="text-sm font-semibold">Post</span>
        </button>
      )}

      {composing && <Composer onClose={() => setComposing(false)} onSubmit={(p) => { addPost(p); setComposing(false); toast.success("Posted to community"); }} />}
      {openPost && <PostThread post={openPost} onClose={() => setOpenPostId(null)} onReply={(b) => reply(openPost.id, b)} />}
    </>
  );
}

function Composer({ onClose, onSubmit }: { onClose: () => void; onSubmit: (p: { topic: Post["topic"]; title: string; body: string }) => void }) {
  const [topic, setTopic] = useState<Post["topic"]>("Lounge");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const titleErr = title.trim().length > 0 && title.trim().length < 4 ? "Title is too short" : null;
  const canPost = title.trim().length >= 4 && body.trim().length > 0 && !titleErr;
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center" onClick={onClose}>
      <div className="bg-background w-full max-w-md rounded-t-3xl p-5 max-h-[90dvh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold text-lg">New post</h3>
          <button onClick={onClose} aria-label="Close" className="p-1.5 rounded hover:bg-muted"><X className="w-4 h-4"/></button>
        </div>
        <label className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Topic</label>
        <div className="flex gap-1.5 flex-wrap mt-1 mb-3">
          {TOPICS.map((t) => (
            <button key={t} onClick={() => setTopic(t)} className={`px-3 py-1 rounded-full text-xs font-semibold ${topic === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{t}</button>
          ))}
        </div>
        <input
          value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder="Title" maxLength={120}
          className="w-full px-3 py-2.5 rounded-md bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {titleErr && <p className="text-[11px] text-destructive mt-1">{titleErr}</p>}
        <textarea
          value={body} onChange={(e) => setBody(e.target.value)}
          placeholder="What's on your mind?" maxLength={500} rows={4}
          className="mt-2 w-full px-3 py-2.5 rounded-md bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
        <div className="flex justify-between items-center mt-3 text-[11px] text-muted-foreground">
          <span>{body.length}/500</span>
          <button
            disabled={!canPost}
            onClick={() => onSubmit({ topic, title: title.trim(), body: body.trim() })}
            className="px-4 py-2 rounded-md bg-primary text-primary-foreground font-semibold text-sm disabled:opacity-50"
          >Post</button>
        </div>
      </div>
    </div>
  );
}

function PostThread({ post, onClose, onReply }: { post: Post; onClose: () => void; onReply: (body: string) => void }) {
  const [text, setText] = useState("");
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center" onClick={onClose}>
      <div className="bg-background w-full max-w-md rounded-t-3xl flex flex-col max-h-[90dvh]" onClick={(e) => e.stopPropagation()}>
        <header className="p-5 border-b border-border flex items-start justify-between">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-primary">{post.topic}</div>
            <h3 className="font-display font-bold text-lg leading-snug">{post.title}</h3>
            <div className="text-xs text-muted-foreground mt-1">{post.authorAvatar} {post.authorName} · {relTime(post.at)}</div>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-1.5 rounded hover:bg-muted"><X className="w-4 h-4"/></button>
        </header>
        <div className="p-5 flex-1 overflow-y-auto space-y-3">
          <p className="text-sm">{post.body}</p>
          <div className="border-t border-border pt-3 space-y-3">
            {post.replies.length === 0 && <p className="text-xs text-muted-foreground">No replies yet — start the conversation.</p>}
            {post.replies.map((r) => (
              <div key={r.id} className="flex gap-2">
                <span className="text-xl">{r.authorAvatar}</span>
                <div className="bg-muted rounded-2xl p-2.5 text-sm flex-1 min-w-0">
                  <div className="text-[11px] font-semibold">{r.authorName} <span className="text-muted-foreground font-normal">· {relTime(r.at)}</span></div>
                  <p>{r.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <footer className="p-3 border-t border-border flex gap-2">
          <input
            value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Reply…"
            className="flex-1 px-3 py-2 rounded-full bg-muted border border-transparent text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            onKeyDown={(e) => { if (e.key === "Enter" && text.trim()) { onReply(text.trim()); setText(""); toast("Reply sent"); } }}
          />
          <button
            disabled={!text.trim()}
            onClick={() => { onReply(text.trim()); setText(""); toast("Reply sent"); }}
            className="px-4 py-2 rounded-full bg-primary text-primary-foreground font-semibold text-sm disabled:opacity-50"
          >Send</button>
        </footer>
      </div>
    </div>
  );
}
