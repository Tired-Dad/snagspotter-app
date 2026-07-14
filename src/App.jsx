import React, { useState, useEffect } from "react";
import { MapPin, Flame, Users, Plus, X, ChevronUp, Award, Clock, Loader2 } from "lucide-react";
import { supabase } from "./supabaseClient";

const COLORS = {
  base: "#1B1815",
  baseLine: "#2E2924",
  surface: "#F6E9D8",
  ink: "#2A211A",
  inkFaint: "#8A7D6D",
  mustard: "#E8A33D",
  sauce: "#C1401F",
  onion: "#6B8F5A",
  chalk: "#EDE6D9",
};

const STATUS_STYLE = {
  SIZZLING: { bg: COLORS.sauce, label: "SIZZLING NOW", icon: Flame },
  QUEUE: { bg: COLORS.mustard, label: "BIG QUEUE", icon: Users },
  "SOLD OUT": { bg: COLORS.inkFaint, label: "SOLD OUT", icon: X },
};

function timeAgo(ts) {
  const mins = Math.round((Date.now() - new Date(ts).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  return `${hrs}h ago`;
}

function Stamp({ status }) {
  const s = STATUS_STYLE[status];
  const Icon = s.icon;
  return (
    <div
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm border-2 shrink-0"
      style={{
        background: s.bg, borderColor: COLORS.ink,
        color: status === "QUEUE" ? COLORS.ink : "#fff",
        transform: "rotate(-2deg)", fontFamily: "'JetBrains Mono', monospace",
        fontWeight: 700, fontSize: "0.7rem", letterSpacing: "0.05em",
      }}
    >
      <Icon size={12} strokeWidth={2.5} />
      {s.label}
    </div>
  );
}

function TicketCard({ snag, voted, onUpvote }) {
  return (
    <div className="relative rounded-lg overflow-hidden shadow-lg" style={{ background: COLORS.surface, border: `1px solid ${COLORS.inkFaint}33` }}>
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 style={{ fontFamily: "'Anton', sans-serif", color: COLORS.ink }} className="text-xl leading-tight truncate">{snag.store}</h3>
            {snag.suburb && (
              <div className="flex items-center gap-1 mt-1" style={{ color: COLORS.inkFaint }}>
                <MapPin size={12} className="shrink-0" />
                <span className="text-xs truncate" style={{ fontFamily: "'Inter', sans-serif" }}>{snag.suburb}</span>
              </div>
            )}
          </div>
          <Stamp status={snag.status} />
        </div>
      </div>

      <div className="relative h-0 flex items-center px-2" aria-hidden="true">
        <div className="w-full" style={{ borderTop: `2px dashed ${COLORS.inkFaint}66` }} />
        <div className="absolute -left-2.5 w-5 h-5 rounded-full" style={{ background: COLORS.base, top: "-10px" }} />
        <div className="absolute -right-2.5 w-5 h-5 rounded-full" style={{ background: COLORS.base, top: "-10px" }} />
      </div>

      <div className="p-4 pt-4 flex items-end justify-between gap-2">
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex items-baseline gap-2">
            <span style={{ fontFamily: "'JetBrains Mono', monospace", color: COLORS.ink }} className="text-2xl font-bold">{snag.price}</span>
            <span className="text-[0.65rem] px-1.5 py-0.5 rounded shrink-0" style={{
              background: snag.onion ? `${COLORS.onion}22` : `${COLORS.sauce}22`,
              color: snag.onion ? COLORS.onion : COLORS.sauce, fontFamily: "'Inter', sans-serif", fontWeight: 600,
            }}>
              {snag.onion ? "ONIONS ✓" : "NO ONIONS"}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs truncate" style={{ color: COLORS.inkFaint, fontFamily: "'Inter', sans-serif" }}>
            <span className="flex items-center gap-1 shrink-0"><Clock size={11} />{timeAgo(snag.created_at)}</span>
            <span className="truncate">@{snag.reporter}</span>
          </div>
          {snag.organiser && (
            <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded" style={{ background: `${COLORS.mustard}22` }}>
              <Award size={11} style={{ color: COLORS.mustard }} />
              <span className="text-xs truncate" style={{ color: COLORS.ink, fontFamily: "'Inter', sans-serif", fontWeight: 600 }}>
                Supporting {snag.organiser}
              </span>
            </div>
          )}
        </div>

        <button
          onClick={() => onUpvote(snag.id, snag.upvotes)}
          disabled={voted}
          className="flex flex-col items-center justify-center px-3 py-2 rounded-md transition-all active:scale-95 shrink-0"
          style={{
            background: voted ? COLORS.ink : "transparent", border: `1.5px solid ${COLORS.ink}`,
            color: voted ? COLORS.surface : COLORS.ink, opacity: voted ? 0.85 : 1,
            cursor: voted ? "default" : "pointer",
          }}
        >
          <ChevronUp size={16} strokeWidth={2.5} />
          <span style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-xs font-bold">{snag.upvotes}</span>
        </button>
      </div>
    </div>
  );
}

function ReportModal({ open, onClose, onSubmit }) {
  const [store, setStore] = useState("");
  const [suburb, setSuburb] = useState("");
  const [status, setStatus] = useState("SIZZLING");
  const [price, setPrice] = useState("");
  const [organiser, setOrganiser] = useState("");
  const [onion, setOnion] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;
  const canSubmit = store.trim().length > 0 && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    await onSubmit({ store: store.trim(), suburb: suburb.trim().toUpperCase(), status, price: price.trim() || "—", organiser: organiser.trim(), onion });
    setSubmitting(false);
    setStore(""); setSuburb(""); setStatus("SIZZLING"); setPrice(""); setOrganiser(""); setOnion(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6" style={{ background: "rgba(0,0,0,0.6)" }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl p-6" style={{ background: COLORS.surface, borderTop: `4px solid ${COLORS.mustard}` }}>
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ fontFamily: "'Anton', sans-serif", color: COLORS.ink }} className="text-2xl">Report a Snag</h2>
          <button onClick={onClose} style={{ color: COLORS.inkFaint }}><X size={20} /></button>
        </div>

        <label className="block text-xs font-semibold mb-1.5" style={{ color: COLORS.inkFaint, fontFamily: "'Inter', sans-serif" }}>WHERE'S THE SIZZLE?</label>
        <input value={store} onChange={(e) => setStore(e.target.value)} placeholder="e.g. Bunnings Chullora, Coles carpark, local school fete"
          className="w-full px-3 py-2.5 rounded-md mb-3 outline-none text-sm"
          style={{ background: COLORS.chalk, border: `1.5px solid ${COLORS.inkFaint}44`, color: COLORS.ink, fontFamily: "'Inter', sans-serif" }} />

        <label className="block text-xs font-semibold mb-1.5" style={{ color: COLORS.inkFaint, fontFamily: "'Inter', sans-serif" }}>STATE</label>
        <input value={suburb} onChange={(e) => setSuburb(e.target.value)} placeholder="e.g. NSW"
          maxLength={3}
          className="w-full px-3 py-2.5 rounded-md mb-4 outline-none text-sm uppercase"
          style={{ background: COLORS.chalk, border: `1.5px solid ${COLORS.inkFaint}44`, color: COLORS.ink, fontFamily: "'Inter', sans-serif" }} />

        <label className="block text-xs font-semibold mb-1.5" style={{ color: COLORS.inkFaint, fontFamily: "'Inter', sans-serif" }}>STATUS</label>
        <div className="flex gap-2 mb-4">
          {Object.entries(STATUS_STYLE).map(([key, s]) => (
            <button key={key} onClick={() => setStatus(key)}
              className="flex-1 py-2 rounded-md text-xs font-bold border-2 transition-colors"
              style={{ borderColor: COLORS.ink, background: status === key ? COLORS.ink : "transparent", color: status === key ? COLORS.surface : COLORS.ink, fontFamily: "'JetBrains Mono', monospace" }}>
              {s.label}
            </button>
          ))}
        </div>

        <label className="block text-xs font-semibold mb-1.5" style={{ color: COLORS.inkFaint, fontFamily: "'Inter', sans-serif" }}>PRICE</label>
        <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="$3.50"
          className="w-full px-3 py-2.5 rounded-md mb-4 outline-none text-sm"
          style={{ background: COLORS.chalk, border: `1.5px solid ${COLORS.inkFaint}44`, color: COLORS.ink, fontFamily: "'JetBrains Mono', monospace" }} />

        <button onClick={() => setOnion(!onion)} className="w-full flex items-center justify-between px-3 py-2.5 rounded-md mb-4"
          style={{ background: COLORS.chalk, border: `1.5px solid ${COLORS.inkFaint}44` }}>
          <span className="text-sm" style={{ color: COLORS.ink, fontFamily: "'Inter', sans-serif" }}>Onions available</span>
          <div className="w-10 h-5 rounded-full relative transition-colors" style={{ background: onion ? COLORS.onion : COLORS.inkFaint }}>
            <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all" style={{ left: onion ? "22px" : "2px" }} />
          </div>
        </button>

        <label className="block text-xs font-semibold mb-1.5" style={{ color: COLORS.inkFaint, fontFamily: "'Inter', sans-serif" }}>WHO'S RUNNING IT? (optional)</label>
        <input value={organiser} onChange={(e) => setOrganiser(e.target.value)} placeholder="e.g. Chullora Rotary Club"
          className="w-full px-3 py-2.5 rounded-md mb-5 outline-none text-sm"
          style={{ background: COLORS.chalk, border: `1.5px solid ${COLORS.inkFaint}44`, color: COLORS.ink, fontFamily: "'Inter', sans-serif" }} />

        <button onClick={handleSubmit} disabled={!canSubmit}
          className="w-full py-3 rounded-md font-bold text-sm active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
          style={{ background: COLORS.sauce, color: "#fff", fontFamily: "'Inter', sans-serif", opacity: canSubmit ? 1 : 0.6 }}>
          {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
          {submitting ? "Submitting..." : "Submit Report"}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [votedIds, setVotedIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("voted-ids") || "[]"); } catch { return []; }
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    loadReports();

    // Realtime: live-update the feed when anyone submits or upvotes
    const channel = supabase
      .channel("reports-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "reports" }, () => {
        loadReports();
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  async function loadReports() {
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      setError("Couldn't load the feed. Check your connection.");
    } else {
      setReports(data);
      setError(null);
    }
    setLoading(false);
  }

  async function handleSubmit({ store, suburb, status, price, organiser, onion }) {
    const { error } = await supabase.from("reports").insert({
      store, suburb, status, price, organiser: organiser || null, onion, reporter: "Anonymous",
    });
    if (error) {
      setError("Couldn't submit — try again.");
    } else {
      setModalOpen(false);
    }
  }

  async function handleUpvote(id, currentUpvotes) {
    if (votedIds.includes(id)) return;
    const { error } = await supabase.from("reports").update({ upvotes: currentUpvotes + 1 }).eq("id", id);
    if (!error) {
      const newVoted = [...votedIds, id];
      setVotedIds(newVoted);
      localStorage.setItem("voted-ids", JSON.stringify(newVoted));
    }
  }

  return (
    <div className="min-h-screen w-full" style={{ background: COLORS.base }}>
      <div className="px-5 pt-8 pb-6" style={{ background: `linear-gradient(180deg, ${COLORS.base} 0%, ${COLORS.baseLine} 100%)`, borderBottom: `3px solid ${COLORS.mustard}` }}>
        <div className="flex items-center justify-between mb-1">
          <h1 style={{ fontFamily: "'Anton', sans-serif", color: COLORS.chalk }} className="text-3xl">
            SNAG<span style={{ color: COLORS.mustard }}>SPOTTER</span>
          </h1>
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full" style={{ background: `${COLORS.onion}22` }}>
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: COLORS.onion }} />
            <span style={{ color: COLORS.onion, fontFamily: "'JetBrains Mono', monospace" }} className="text-xs font-bold">LIVE</span>
          </div>
        </div>
        <p style={{ color: COLORS.inkFaint, fontFamily: "'Inter', sans-serif" }} className="text-sm">
          Community-reported snags near you — Bunnings, Coles, servos, wherever. No onion, no worries.
        </p>
      </div>

      <div className="px-5 py-5 flex flex-col gap-4 max-w-md mx-auto pb-28">
        {error && (
          <div className="rounded-md px-3 py-2 text-xs" style={{ background: `${COLORS.sauce}22`, color: COLORS.sauce, fontFamily: "'Inter', sans-serif" }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16" style={{ color: COLORS.inkFaint }}>
            <Loader2 size={24} className="animate-spin" />
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-16" style={{ color: COLORS.inkFaint, fontFamily: "'Inter', sans-serif" }}>
            No snags spotted yet. Be the first!
          </div>
        ) : (
          reports.map((snag) => (
            <TicketCard key={snag.id} snag={snag} voted={votedIds.includes(snag.id)} onUpvote={handleUpvote} />
          ))
        )}
      </div>

      <button onClick={() => setModalOpen(true)}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-6 py-3.5 rounded-full shadow-2xl active:scale-95 transition-transform"
        style={{ background: COLORS.mustard, border: `2px solid ${COLORS.ink}` }}>
        <Plus size={18} color={COLORS.ink} strokeWidth={3} />
        <span style={{ fontFamily: "'Anton', sans-serif", color: COLORS.ink }} className="text-sm">REPORT A SNAG</span>
      </button>

      <ReportModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleSubmit} />
    </div>
  );
}
