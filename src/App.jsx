import { useState, useEffect, useCallback } from "react";

// ---------- Palette ----------
const C = {
  paper: "#FAFAF7",
  card: "#FFFFFF",
  ink: "#1B2A4A",
  inkSoft: "#4A5878",
  line: "#E4E2D9",
  hi: "#FFE24B",
  hiSoft: "#FFF3B8",
  green: "#2F9E63",
  red: "#D45D5D",
  amber: "#C98A2D",
};

// Leitner intervals (days) by box 1..5
const INTERVALS = [0, 1, 3, 7, 14];
const DAY = 24 * 60 * 60 * 1000;
const STORAGE_KEY = "mba-study-data-v1";

// ---------- Starter decks ----------
const STARTER_DECKS = [
  {
    id: "acct",
    name: "Financial Accounting",
    cards: [
      ["What is the fundamental accounting equation?", "Assets = Liabilities + Shareholders' Equity. Every transaction keeps this in balance."],
      ["Difference between accrual and cash accounting?", "Accrual recognizes revenue when earned and expenses when incurred; cash accounting recognizes them only when cash changes hands. GAAP requires accrual."],
      ["What are the three primary financial statements?", "Income statement (performance over a period), balance sheet (position at a point in time), and statement of cash flows (cash in/out by operating, investing, financing)."],
      ["What is depreciation and why record it?", "Systematic allocation of a long-lived asset's cost over its useful life, matching expense to the periods that benefit from the asset."],
      ["Define working capital.", "Current assets minus current liabilities — a measure of short-term liquidity."],
      ["What does the matching principle require?", "Expenses should be recorded in the same period as the revenues they help generate."],
      ["FIFO vs. LIFO in a period of rising prices?", "FIFO yields lower COGS and higher net income; LIFO yields higher COGS, lower income, and lower taxes (where permitted)."],
      ["What is retained earnings?", "Cumulative net income kept in the business rather than paid out as dividends; part of shareholders' equity."],
    ],
  },
  {
    id: "econ",
    name: "Microeconomics",
    cards: [
      ["What is opportunity cost?", "The value of the next-best alternative given up when making a choice — the true cost of any decision."],
      ["Define price elasticity of demand.", "% change in quantity demanded divided by % change in price. Elastic (>1) means quantity responds strongly to price."],
      ["What happens at market equilibrium?", "Quantity supplied equals quantity demanded; there is no shortage or surplus at the prevailing price."],
      ["What is marginal analysis?", "Deciding by comparing the additional (marginal) benefit of an action to its additional cost; act while MB > MC."],
      ["Define a negative externality with an example.", "A cost imposed on third parties not reflected in market price — e.g., pollution from a factory."],
      ["Perfect competition vs. monopoly: key pricing difference?", "Perfect competitors are price takers (P = MC); a monopolist sets price above marginal cost, creating deadweight loss."],
      ["What are economies of scale?", "Average cost per unit falls as output increases, often due to fixed costs spread over more units."],
      ["What is a sunk cost and how should it affect decisions?", "A cost already incurred and unrecoverable — it should be ignored in forward-looking decisions."],
    ],
  },
  {
    id: "fin",
    name: "Corporate Finance",
    cards: [
      ["What is the time value of money?", "A dollar today is worth more than a dollar tomorrow because it can be invested to earn a return."],
      ["Define Net Present Value (NPV).", "The sum of a project's cash flows discounted to today, minus the initial investment. Accept projects with NPV > 0."],
      ["What is the discount rate meant to reflect?", "The opportunity cost of capital — the return investors could earn on alternatives of similar risk."],
      ["IRR: definition and one weakness.", "The discount rate that makes NPV = 0. Weakness: can mislead when comparing mutually exclusive projects or with non-standard cash flows."],
      ["What is WACC?", "Weighted Average Cost of Capital — the blended cost of debt and equity, weighted by their share of the firm's capital structure."],
      ["What does diversification do to portfolio risk?", "It reduces firm-specific (unsystematic) risk; market (systematic) risk remains."],
      ["State the core idea of CAPM.", "Expected return = risk-free rate + beta × market risk premium; investors are compensated only for systematic risk."],
      ["Debt vs. equity financing: one key tradeoff.", "Debt is cheaper (tax-deductible interest) but adds fixed obligations and financial distress risk; equity is flexible but dilutes ownership."],
    ],
  },
  {
    id: "mktg",
    name: "Marketing",
    cards: [
      ["What are the 4 Ps of the marketing mix?", "Product, Price, Place (distribution), Promotion."],
      ["Define STP.", "Segmentation (divide the market), Targeting (choose segments to serve), Positioning (shape how the offer is perceived)."],
      ["What is a value proposition?", "A clear statement of the benefits a product delivers, to whom, and why it's better than alternatives."],
      ["Customer Lifetime Value (CLV) — what does it capture?", "The present value of all profit expected from a customer over the entire relationship."],
      ["Difference between B2B and B2C buying behavior?", "B2B involves multiple decision-makers, longer cycles, and rational/ROI framing; B2C is often individual, faster, and more emotion-driven."],
      ["What is brand equity?", "The added value a brand name gives a product — showing up as price premiums, loyalty, and lower marketing costs."],
      ["Push vs. pull promotion strategy?", "Push moves product through channel partners (trade incentives); pull builds end-customer demand that draws product through the channel."],
      ["What is price skimming vs. penetration pricing?", "Skimming starts high to capture early adopters, then lowers; penetration starts low to win share quickly."],
    ],
  },
  {
    id: "stats",
    name: "Statistics & Operations",
    cards: [
      ["Mean vs. median — when does median matter more?", "When data is skewed or has outliers (e.g., income), the median better represents the typical value."],
      ["What is a p-value?", "The probability of observing results at least as extreme as the data, assuming the null hypothesis is true. Small p-value = evidence against the null."],
      ["Correlation vs. causation?", "Correlation means two variables move together; causation means one drives the other. Correlation alone never proves causation."],
      ["What does a 95% confidence interval mean?", "If we repeated the sampling many times, about 95% of such intervals would contain the true parameter."],
      ["Define bottleneck in a process.", "The step with the lowest capacity — it sets the maximum throughput of the entire process."],
      ["What is Little's Law?", "Inventory = Throughput rate × Flow time (I = R × T). Links how much is in a system to how fast it moves."],
      ["Type I vs. Type II error?", "Type I: rejecting a true null (false positive). Type II: failing to reject a false null (false negative)."],
      ["What is regression used for in business?", "Estimating how an outcome changes with one or more drivers (e.g., sales vs. ad spend), for prediction and insight."],
    ],
  },
];

// Build initial card list with state
function buildInitialCards() {
  const cards = [];
  STARTER_DECKS.forEach((deck) => {
    deck.cards.forEach(([q, a], i) => {
      cards.push({
        id: `${deck.id}-${i}`,
        deckId: deck.id,
        q,
        a,
        box: 1,
        due: 0, // due immediately
        custom: false,
      });
    });
  });
  return cards;
}

const DECK_META = STARTER_DECKS.map((d) => ({ id: d.id, name: d.name }));

// ---------- Small components ----------
function Highlight({ children }) {
  return (
    <span
      style={{
        background: `linear-gradient(transparent 55%, ${C.hi} 55%, ${C.hi} 92%, transparent 92%)`,
        padding: "0 2px",
      }}
    >
      {children}
    </span>
  );
}

function BoxDots({ box }) {
  return (
    <div style={{ display: "flex", gap: 4 }} aria-label={`Mastery box ${box} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            background: n <= box ? C.ink : "transparent",
            border: `1.5px solid ${n <= box ? C.ink : C.line}`,
          }}
        />
      ))}
    </div>
  );
}

// ---------- Main app ----------
export default function MBAStudyCompanion() {
  const [cards, setCards] = useState(null); // null = loading
  const [view, setView] = useState("home"); // home | study | add | browse
  const [deckFilter, setDeckFilter] = useState("all");
  const [queue, setQueue] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({ again: 0, hard: 0, got: 0 });
  const [saveState, setSaveState] = useState("idle"); // idle | saving | error
  const [newCard, setNewCard] = useState({ deckId: "acct", q: "", a: "" });
  const [addedFlash, setAddedFlash] = useState(false);

  // ----- Load -----
  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get(STORAGE_KEY);
        if (result && result.value) {
          const saved = JSON.parse(result.value);
          // Merge: keep saved state, add any new starter cards not present
          const savedIds = new Set(saved.cards.map((c) => c.id));
          const merged = [...saved.cards];
          buildInitialCards().forEach((c) => {
            if (!savedIds.has(c.id)) merged.push(c);
          });
          setCards(merged);
        } else {
          setCards(buildInitialCards());
        }
      } catch (e) {
        // Key doesn't exist yet — fresh start
        setCards(buildInitialCards());
      }
    })();
  }, []);

  // ----- Save -----
  const persist = useCallback(async (nextCards) => {
    setSaveState("saving");
    try {
      const result = await window.storage.set(
        STORAGE_KEY,
        JSON.stringify({ cards: nextCards })
      );
      setSaveState(result ? "idle" : "error");
    } catch (e) {
      setSaveState("error");
    }
  }, []);

  const updateCards = useCallback(
    (updater) => {
      setCards((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  // ----- Derived -----
  const now = Date.now();
  const inDeck = (c) => deckFilter === "all" || c.deckId === deckFilter;
  const dueCards = cards ? cards.filter((c) => inDeck(c) && c.due <= now) : [];
  const masteredCount = (deckId) =>
    cards.filter((c) => c.deckId === deckId && c.box >= 4).length;
  const deckTotal = (deckId) => cards.filter((c) => c.deckId === deckId).length;

  // ----- Session -----
  function startSession() {
    const shuffled = [...dueCards].sort(() => Math.random() - 0.5);
    setQueue(shuffled);
    setQIndex(0);
    setFlipped(false);
    setSessionStats({ again: 0, hard: 0, got: 0 });
    setView("study");
  }

  function rate(rating) {
    const card = queue[qIndex];
    updateCards((prev) =>
      prev.map((c) => {
        if (c.id !== card.id) return c;
        let box = c.box;
        if (rating === "again") box = 1;
        else if (rating === "got") box = Math.min(5, c.box + 1);
        const due =
          rating === "again" ? Date.now() : Date.now() + INTERVALS[box - 1] * DAY;
        return { ...c, box, due };
      })
    );
    setSessionStats((s) => ({
      ...s,
      [rating === "got" ? "got" : rating]: s[rating === "got" ? "got" : rating] + 1,
    }));
    setFlipped(false);
    setQIndex((i) => i + 1);
  }

  function addCard() {
    if (!newCard.q.trim() || !newCard.a.trim()) return;
    const card = {
      id: `custom-${Date.now()}`,
      deckId: newCard.deckId,
      q: newCard.q.trim(),
      a: newCard.a.trim(),
      box: 1,
      due: 0,
      custom: true,
    };
    updateCards((prev) => [...prev, card]);
    setNewCard((n) => ({ ...n, q: "", a: "" }));
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1500);
  }

  function deleteCard(id) {
    updateCards((prev) => prev.filter((c) => c.id !== id));
  }

  function resetProgress() {
    if (!window.confirm("Reset all study progress? Custom cards are kept, but every card returns to box 1.")) return;
    updateCards((prev) => prev.map((c) => ({ ...c, box: 1, due: 0 })));
  }

  // ----- Styles -----
  const page = {
    minHeight: "100vh",
    background: C.paper,
    color: C.ink,
    fontFamily: "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif",
    padding: "0 16px 64px",
  };
  const shell = { maxWidth: 760, margin: "0 auto" };
  const sans = { fontFamily: "'Avenir Next', 'Segoe UI', system-ui, sans-serif" };
  const btn = (variant = "ink") => ({
    ...sans,
    cursor: "pointer",
    border: `2px solid ${C.ink}`,
    borderRadius: 6,
    padding: "10px 18px",
    fontSize: 15,
    fontWeight: 600,
    background: variant === "ink" ? C.ink : variant === "hi" ? C.hi : "transparent",
    color: variant === "ink" ? C.paper : C.ink,
  });

  if (!cards) {
    return (
      <div style={{ ...page, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={sans}>Loading your study desk…</p>
      </div>
    );
  }

  // ----- Header -----
  const header = (
    <header style={{ padding: "36px 0 20px", borderBottom: `2px solid ${C.ink}`, marginBottom: 28 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12 }}>
        <div>
          <p style={{ ...sans, fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: C.inkSoft, margin: 0 }}>
            First-year core · Active recall
          </p>
          <h1 style={{ fontSize: 34, margin: "6px 0 0", fontWeight: 700 }}>
            The <Highlight>Study Desk</Highlight>
          </h1>
        </div>
        <nav style={{ display: "flex", gap: 8 }}>
          {[
            ["home", "Today"],
            ["browse", "Cards"],
            ["add", "Add"],
          ].map(([v, label]) => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                ...sans,
                cursor: "pointer",
                background: view === v ? C.hi : "transparent",
                border: "none",
                borderBottom: view === v ? `2px solid ${C.ink}` : "2px solid transparent",
                padding: "6px 10px",
                fontSize: 15,
                fontWeight: 600,
                color: C.ink,
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>
      {saveState === "error" && (
        <p style={{ ...sans, color: C.red, fontSize: 13, marginTop: 8 }}>
          Couldn't save progress just now — your changes are kept in this session and saving will retry on your next action.
        </p>
      )}
    </header>
  );

  // ----- HOME -----
  if (view === "home") {
    return (
      <div style={page}>
        <div style={shell}>
          {header}
          <section style={{ marginBottom: 32 }}>
            <div
              style={{
                background: C.card,
                border: `1px solid ${C.line}`,
                borderRadius: 10,
                padding: "26px 28px",
                boxShadow: "0 2px 0 rgba(27,42,74,0.06)",
              }}
            >
              <p style={{ ...sans, fontSize: 13, color: C.inkSoft, margin: 0, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                Due for review
              </p>
              <p style={{ fontSize: 52, margin: "4px 0 14px", fontWeight: 700 }}>
                {dueCards.length}
                <span style={{ ...sans, fontSize: 16, fontWeight: 400, color: C.inkSoft, marginLeft: 10 }}>
                  card{dueCards.length === 1 ? "" : "s"}
                  {deckFilter !== "all" && ` in ${DECK_META.find((d) => d.id === deckFilter)?.name}`}
                </span>
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                <button style={btn("hi")} onClick={startSession} disabled={dueCards.length === 0}>
                  {dueCards.length === 0 ? "All caught up ✓" : "Start review session"}
                </button>
                <select
                  value={deckFilter}
                  onChange={(e) => setDeckFilter(e.target.value)}
                  style={{ ...sans, padding: "10px 12px", borderRadius: 6, border: `1.5px solid ${C.line}`, background: C.paper, fontSize: 14, color: C.ink }}
                >
                  <option value="all">All courses</option>
                  {DECK_META.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              {dueCards.length === 0 && (
                <p style={{ ...sans, fontSize: 14, color: C.inkSoft, marginTop: 14, marginBottom: 0 }}>
                  Nothing due right now. Cards come back on a schedule — the shakier a card, the sooner it returns.
                </p>
              )}
            </div>
          </section>

          <section>
            <h2 style={{ fontSize: 20, marginBottom: 14 }}>Course mastery</h2>
            {DECK_META.map((d) => {
              const total = deckTotal(d.id);
              const mastered = masteredCount(d.id);
              const pct = total ? Math.round((mastered / total) * 100) : 0;
              return (
                <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 4px", borderBottom: `1px solid ${C.line}` }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{d.name}</p>
                    <p style={{ ...sans, margin: "2px 0 0", fontSize: 13, color: C.inkSoft }}>
                      {mastered} of {total} cards mastered
                    </p>
                  </div>
                  <div style={{ width: 140, height: 10, background: C.hiSoft, borderRadius: 999, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: C.ink, transition: "width 300ms ease" }} />
                  </div>
                  <span style={{ ...sans, fontSize: 13, width: 38, textAlign: "right", color: C.inkSoft }}>{pct}%</span>
                </div>
              );
            })}
            <button
              onClick={resetProgress}
              style={{ ...sans, marginTop: 18, background: "none", border: "none", color: C.inkSoft, fontSize: 13, cursor: "pointer", textDecoration: "underline", padding: 0 }}
            >
              Reset progress
            </button>
          </section>
        </div>
      </div>
    );
  }

  // ----- STUDY -----
  if (view === "study") {
    const done = qIndex >= queue.length;
    const card = queue[qIndex];
    return (
      <div style={page}>
        <div style={shell}>
          {header}
          {done ? (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <h2 style={{ fontSize: 28 }}>
                Session <Highlight>complete</Highlight>
              </h2>
              <p style={{ ...sans, color: C.inkSoft, fontSize: 15 }}>
                {sessionStats.got} solid · {sessionStats.hard} shaky · {sessionStats.again} to revisit
              </p>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 20 }}>
                <button style={btn("ink")} onClick={() => setView("home")}>Back to Today</button>
                {cards.filter((c) => inDeck(c) && c.due <= Date.now()).length > 0 && (
                  <button style={btn("hi")} onClick={startSession}>Review again</button>
                )}
              </div>
            </div>
          ) : (
            <div>
              <p style={{ ...sans, fontSize: 13, color: C.inkSoft, textAlign: "center" }}>
                Card {qIndex + 1} of {queue.length} · {DECK_META.find((d) => d.id === card.deckId)?.name}
              </p>
              <div
                onClick={() => setFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setFlipped((f) => !f)}
                style={{
                  background: C.card,
                  border: `1px solid ${C.line}`,
                  borderTop: `6px solid ${flipped ? C.ink : C.hi}`,
                  borderRadius: 10,
                  minHeight: 240,
                  padding: "30px 32px",
                  cursor: "pointer",
                  boxShadow: "0 3px 0 rgba(27,42,74,0.08)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  textAlign: "center",
                  margin: "10px 0 18px",
                }}
              >
                <p style={{ ...sans, fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: C.inkSoft, margin: "0 0 14px" }}>
                  {flipped ? "Answer" : "Question — tap to reveal"}
                </p>
                <p style={{ fontSize: flipped ? 18 : 22, lineHeight: 1.5, margin: 0, fontWeight: flipped ? 400 : 600 }}>
                  {flipped ? card.a : card.q}
                </p>
                <div style={{ marginTop: 18, display: "flex", justifyContent: "center" }}>
                  <BoxDots box={card.box} />
                </div>
              </div>
              {flipped ? (
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                  <button style={{ ...btn(), background: C.red, borderColor: C.red }} onClick={() => rate("again")}>
                    Again (today)
                  </button>
                  <button style={{ ...btn(), background: C.amber, borderColor: C.amber }} onClick={() => rate("hard")}>
                    Shaky
                  </button>
                  <button style={{ ...btn(), background: C.green, borderColor: C.green }} onClick={() => rate("got")}>
                    Got it
                  </button>
                </div>
              ) : (
                <p style={{ ...sans, textAlign: "center", fontSize: 14, color: C.inkSoft }}>
                  Say the answer out loud before flipping — that's the recall that makes it stick.
                </p>
              )}
              <p style={{ ...sans, textAlign: "center", marginTop: 22 }}>
                <button onClick={() => setView("home")} style={{ ...sans, background: "none", border: "none", color: C.inkSoft, cursor: "pointer", textDecoration: "underline", fontSize: 13 }}>
                  End session early
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ----- ADD -----
  if (view === "add") {
    const input = {
      ...sans,
      width: "100%",
      boxSizing: "border-box",
      padding: "12px 14px",
      borderRadius: 6,
      border: `1.5px solid ${C.line}`,
      background: C.card,
      fontSize: 15,
      color: C.ink,
      resize: "vertical",
    };
    return (
      <div style={page}>
        <div style={shell}>
          {header}
          <h2 style={{ fontSize: 22 }}>Add a card from her notes</h2>
          <p style={{ ...sans, color: C.inkSoft, fontSize: 14, marginTop: -6 }}>
            The best cards come from lectures and case discussions — one idea per card, phrased as a question.
          </p>
          <div style={{ display: "grid", gap: 14, maxWidth: 560 }}>
            <label style={{ ...sans, fontSize: 13, fontWeight: 600 }}>
              Course
              <select
                value={newCard.deckId}
                onChange={(e) => setNewCard((n) => ({ ...n, deckId: e.target.value }))}
                style={{ ...input, marginTop: 6 }}
              >
                {DECK_META.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </label>
            <label style={{ ...sans, fontSize: 13, fontWeight: 600 }}>
              Question (front)
              <textarea
                rows={2}
                value={newCard.q}
                onChange={(e) => setNewCard((n) => ({ ...n, q: e.target.value }))}
                placeholder="e.g., What drives the bullwhip effect in supply chains?"
                style={{ ...input, marginTop: 6 }}
              />
            </label>
            <label style={{ ...sans, fontSize: 13, fontWeight: 600 }}>
              Answer (back)
              <textarea
                rows={3}
                value={newCard.a}
                onChange={(e) => setNewCard((n) => ({ ...n, a: e.target.value }))}
                placeholder="Keep it short enough to recall out loud."
                style={{ ...input, marginTop: 6 }}
              />
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button style={btn("hi")} onClick={addCard} disabled={!newCard.q.trim() || !newCard.a.trim()}>
                Add card
              </button>
              {addedFlash && <span style={{ ...sans, color: C.green, fontSize: 14, fontWeight: 600 }}>Added ✓</span>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ----- BROWSE -----
  const browseCards = cards.filter(inDeck);
  return (
    <div style={page}>
      <div style={shell}>
        {header}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <h2 style={{ fontSize: 22, margin: 0 }}>All cards ({browseCards.length})</h2>
          <select
            value={deckFilter}
            onChange={(e) => setDeckFilter(e.target.value)}
            style={{ ...sans, padding: "8px 12px", borderRadius: 6, border: `1.5px solid ${C.line}`, background: C.card, fontSize: 14, color: C.ink }}
          >
            <option value="all">All courses</option>
            {DECK_META.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div style={{ marginTop: 16 }}>
          {browseCards.map((c) => (
            <div key={c.id} style={{ padding: "14px 4px", borderBottom: `1px solid ${C.line}`, display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 15 }}>{c.q}</p>
                <p style={{ ...sans, margin: "4px 0 6px", fontSize: 14, color: C.inkSoft }}>{c.a}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <BoxDots box={c.box} />
                  <span style={{ ...sans, fontSize: 12, color: C.inkSoft }}>
                    {DECK_META.find((d) => d.id === c.deckId)?.name}
                    {c.custom && " · added by you"}
                  </span>
                </div>
              </div>
              {c.custom && (
                <button
                  onClick={() => deleteCard(c.id)}
                  aria-label="Delete card"
                  style={{ ...sans, background: "none", border: "none", color: C.red, cursor: "pointer", fontSize: 13, textDecoration: "underline", padding: 0 }}
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
