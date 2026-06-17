import React, { useState, useEffect } from "react";

/* =========================================================================
   Telechoice — concept redesign (BLUE + YELLOW brand version)
   Single-file interactive prototype. Swap the COLORS tokens to the exact
   Telechoice brand hex, and edit DEMO to wire up real account values.
   ========================================================================= */

const COLORS = {
  ink: "#07235A",        // deep navy — primary text / dark surfaces
  blue: "#0B57C2",       // brand royal blue (primary)
  sky: "#4DA3FF",        // lighter blue — gradient end / accent
  yellow: "#FFC42E",     // brand yellow (accent)
  yellowDeep: "#E0A100", // yellow that stays legible on white
  green: "#22B473",      // healthy / on-pace (status only)
  coral: "#FF5A52",      // running low / warning (status only)
  surface: "#EEF2F9",    // app background
  card: "#FFFFFF",
  text: "#0E1A33",
  muted: "#5C6B86",
  hair: "#DCE3F0",
};

const FONT_DISPLAY = "'Space Grotesk', system-ui, sans-serif";
const FONT_BODY = "'Inter', system-ui, sans-serif";
const FONT_MONO = "'Space Mono', ui-monospace, monospace";

/* ---- demo account data (single source of truth) ---- */
const DEMO = {
  name: "Yousef",
  plan: "Telechoice LIVE 40GB",
  network: "Telstra network",
  number: "0412 935 118",
  cycleDays: 28,
  dayOfCycle: 16,
  dataTotal: 40,
  dataUsed: 23.4,
  dataBank: 8.2,
  credit: 27.5,
  callsUsed: 142,
  smsUsed: 38,
  autoRecharge: true,
  roaming: false,
  faceId: true,
  daily: [1.2, 0.8, 2.1, 1.6, 1.9, 1.1, 1.7],
};

function App() {
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState("home");

  return (
    <div style={styles.root}>
      <style>{CSS}</style>
      <div style={styles.phone}>
        {!unlocked ? (
          <LockScreen onUnlock={() => setUnlocked(true)} />
        ) : (
          <>
            <div style={styles.screen} key={tab}>
              {tab === "home" && <Home go={setTab} />}
              {tab === "usage" && <Usage />}
              {tab === "recharge" && <Recharge />}
              {tab === "account" && <Account />}
            </div>
            <TabBar tab={tab} setTab={setTab} />
          </>
        )}
      </div>
    </div>
  );
}

/* ============================ LOCK SCREEN ============================ */
function LockScreen({ onUnlock }) {
  const [scanning, setScanning] = useState(false);
  const run = () => {
    setScanning(true);
    setTimeout(onUnlock, 1100);
  };
  return (
    <div style={styles.lock}>
      <div style={styles.lockGlow} />
      <Wordmark light />
      <div style={{ flex: 1 }} />
      <button
        onClick={run}
        style={{ ...styles.faceBtn, ...(scanning ? styles.faceBtnOn : {}) }}
        aria-label="Unlock with Face ID"
      >
        <FaceIcon scanning={scanning} />
      </button>
      <div style={styles.lockHint}>
        {scanning ? "Recognising you…" : "Tap to unlock with Face ID"}
      </div>
      <div style={styles.lockSub}>Your account, locked to your face. No more open-to-anyone.</div>
      <div style={{ flex: 0.4 }} />
    </div>
  );
}

/* ============================== HOME ================================ */
function Home({ go }) {
  const left = +(DEMO.dataTotal - DEMO.dataUsed).toFixed(1);
  const pctLeft = left / DEMO.dataTotal;
  const daysLeft = DEMO.cycleDays - DEMO.dayOfCycle;
  const perDay = DEMO.dataUsed / DEMO.dayOfCycle;
  const daysOfData = left / perDay;
  const shortBy = +(daysLeft - daysOfData).toFixed(1);
  const low = daysOfData < daysLeft;

  return (
    <div style={styles.page}>
      <Header sub={`${DEMO.plan} · ${DEMO.network}`} />

      <DataRing pctLeft={pctLeft} left={left} total={DEMO.dataTotal} low={low} />

      <div style={{ ...styles.projection, borderColor: low ? COLORS.coral : COLORS.green }}>
        <span style={{ ...styles.projDot, background: low ? COLORS.coral : COLORS.green }} />
        <div>
          {low ? (
            <>
              <b>On track to run out ~{Math.abs(shortBy).toFixed(0)} day early.</b> You're using{" "}
              {perDay.toFixed(1)} GB/day. Add ~5 GB to coast to {fmtCycleEnd()}.
            </>
          ) : (
            <>
              <b>You're on pace.</b> {perDay.toFixed(1)} GB/day — comfortably covers your {daysLeft} days left.
            </>
          )}
        </div>
      </div>

      <div style={styles.statRow}>
        <Stat label="Days left" value={daysLeft} unit="of 28" />
        <Stat label="Data bank" value={DEMO.dataBank} unit="GB rolled over" accent />
        <Stat label="Credit" value={`$${DEMO.credit}`} unit="available" />
      </div>

      <div style={styles.quickRow}>
        <QuickAction icon="⚡" label="Recharge" onClick={() => go("recharge")} primary />
        <QuickAction icon="🎁" label="Gift data" onClick={() => go("usage")} />
        <QuickAction icon="➕" label="Add-on" onClick={() => go("recharge")} />
      </div>

      <SectionTitle>Last 7 days</SectionTitle>
      <UsageBars data={DEMO.daily} />
    </div>
  );
}

function DataRing({ pctLeft, left, total, low }) {
  const r = 86;
  const c = 2 * Math.PI * r;
  const [draw, setDraw] = useState(c);
  useEffect(() => {
    const t = setTimeout(() => setDraw(c * (1 - pctLeft)), 120);
    return () => clearTimeout(t);
  }, [c, pctLeft]);
  const stroke = low ? COLORS.coral : "url(#grad)";

  return (
    <div style={styles.ringWrap}>
      <svg width="220" height="220" viewBox="0 0 220 220">
        <defs>
          <linearGradient id="grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={COLORS.blue} />
            <stop offset="100%" stopColor={COLORS.sky} />
          </linearGradient>
        </defs>
        <circle cx="110" cy="110" r={r} fill="none" stroke={COLORS.hair} strokeWidth="14" />
        <circle
          cx="110" cy="110" r={r} fill="none" stroke={stroke} strokeWidth="14"
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={draw}
          transform="rotate(-90 110 110)"
          style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.16,1,.3,1)" }}
        />
      </svg>
      <div style={styles.ringCenter}>
        <div style={styles.ringNum}>{left}</div>
        <div style={styles.ringUnit}>GB left</div>
        <div style={styles.ringOf}>of {total} GB</div>
      </div>
      <div style={styles.liveTag}><span style={styles.livePulse} />live</div>
    </div>
  );
}

function UsageBars({ data }) {
  const max = Math.max(...data);
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <div style={styles.bars}>
      {data.map((v, i) => (
        <div key={i} style={styles.barCol}>
          <div style={styles.barVal}>{v}</div>
          <div style={styles.barTrack}>
            <div style={{ ...styles.barFill, height: `${(v / max) * 100}%` }} />
          </div>
          <div style={styles.barDay}>{days[i]}</div>
        </div>
      ))}
    </div>
  );
}

/* ============================== USAGE =============================== */
function Usage() {
  const left = +(DEMO.dataTotal - DEMO.dataUsed).toFixed(1);
  return (
    <div style={styles.page}>
      <Header sub="Usage this cycle" />
      <div style={styles.bigTotal}>
        <div style={styles.bigTotalNum}>{DEMO.dataUsed} <span style={styles.bigTotalUnit}>GB</span></div>
        <div style={styles.bigTotalLabel}>used of {DEMO.dataTotal} GB · {left} GB left</div>
        <div style={styles.freshness}><span style={styles.livePulse} />Updated 3 min ago</div>
      </div>

      <UsageLine label="Data" used={DEMO.dataUsed} total={DEMO.dataTotal} unit="GB" />
      <UsageLine label="Data bank (rollover)" used={0} total={DEMO.dataBank} unit="GB" bank />
      <UsageLine label="Calls" used={DEMO.callsUsed} total={null} unit="min" unlimited />
      <UsageLine label="SMS" used={DEMO.smsUsed} total={null} unit="sent" unlimited />

      <SectionTitle>Recent sessions</SectionTitle>
      <Session app="Maps & nav" amt="0.34 GB" when="Today, 8:42 am" />
      <Session app="Video streaming" amt="1.20 GB" when="Today, 7:10 am" />
      <Session app="Social" amt="0.46 GB" when="Yesterday, 9:55 pm" />
      <Session app="Browsing" amt="0.18 GB" when="Yesterday, 6:30 pm" />

      <div style={styles.giftCard}>
        <div style={{ fontWeight: 600 }}>Got spare data?</div>
        <div style={{ color: COLORS.muted, fontSize: 13, margin: "4px 0 12px" }}>
          Send some of your {left} GB to family on Telechoice.
        </div>
        <button style={styles.giftBtn}>Gift data</button>
      </div>
    </div>
  );
}

function UsageLine({ label, used, total, unit, unlimited, bank }) {
  const pct = total ? Math.min((used / total) * 100, 100) : 100;
  const color = bank ? COLORS.yellow : unlimited ? COLORS.blue : pct > 80 ? COLORS.coral : COLORS.blue;
  return (
    <div style={styles.uLine}>
      <div style={styles.uTop}>
        <span style={styles.uLabel}>{label}</span>
        <span style={styles.uVal}>
          {unlimited ? `${used} ${unit} · unlimited` : `${used} / ${total} ${unit}`}
        </span>
      </div>
      <div style={styles.uTrack}>
        <div style={{ ...styles.uFill, width: `${unlimited ? 18 : pct}%`, background: color }} />
      </div>
    </div>
  );
}

function Session({ app, amt, when }) {
  return (
    <div style={styles.session}>
      <div>
        <div style={{ fontWeight: 500 }}>{app}</div>
        <div style={{ color: COLORS.muted, fontSize: 12 }}>{when}</div>
      </div>
      <div style={styles.sessionAmt}>{amt}</div>
    </div>
  );
}

/* ============================ RECHARGE ============================== */
const PLANS = [
  { gb: 25, price: 20, days: 28, tag: "" },
  { gb: 40, price: 25, days: 28, tag: "Current plan" },
  { gb: 65, price: 35, days: 28, tag: "Most data" },
];
const ADDONS = [
  { gb: 5, price: 5 },
  { gb: 10, price: 9 },
  { gb: 20, price: 15 },
];

function Recharge() {
  const [sel, setSel] = useState(1);
  const [tab, setTab] = useState("plan");
  const [addon, setAddon] = useState(0);
  const [auto, setAuto] = useState(DEMO.autoRecharge);
  const chosen = tab === "plan" ? PLANS[sel] : ADDONS[addon];
  const price = chosen.price;

  return (
    <div style={styles.page}>
      <Header sub="Recharge & add-ons" />

      <div style={styles.segWrap}>
        <button onClick={() => setTab("plan")} style={seg(tab === "plan")}>Recharge plan</button>
        <button onClick={() => setTab("addon")} style={seg(tab === "addon")}>Data add-on</button>
      </div>

      {tab === "plan" &&
        PLANS.map((p, i) => (
          <button key={i} onClick={() => setSel(i)} style={planCard(sel === i)}>
            <div>
              <div style={styles.planGb}>{p.gb} GB</div>
              <div style={styles.planMeta}>{p.days} days{p.tag ? ` · ${p.tag}` : ""}</div>
            </div>
            <div style={styles.planPrice}>${p.price}</div>
            {sel === i && <span style={styles.tick}>✓</span>}
          </button>
        ))}

      {tab === "addon" && (
        <>
          <div style={styles.addonNote}>One-off data, added to this cycle. Uses your data bank rules.</div>
          {ADDONS.map((a, i) => (
            <button key={i} onClick={() => setAddon(i)} style={planCard(addon === i)}>
              <div style={styles.planGb}>+{a.gb} GB</div>
              <div style={styles.planPrice}>${a.price}</div>
              {addon === i && <span style={styles.tick}>✓</span>}
            </button>
          ))}
        </>
      )}

      <div style={styles.autoRow}>
        <div>
          <div style={{ fontWeight: 600 }}>Auto-recharge</div>
          <div style={{ color: COLORS.muted, fontSize: 12.5 }}>
            {auto ? "On — we'll top up before you run out." : "Off — you'll recharge manually."}
          </div>
        </div>
        <Toggle on={auto} set={setAuto} />
      </div>

      <button style={styles.payBtn}>
        {tab === "plan" ? `Recharge ${chosen.gb} GB` : `Add ${chosen.gb} GB`} · ${price}
      </button>
      <div style={styles.payNote}>Pays from card ending 4417 · changeable at checkout</div>
    </div>
  );
}

/* ============================= ACCOUNT ============================= */
function Account() {
  const [roaming, setRoaming] = useState(DEMO.roaming);
  const [face, setFace] = useState(DEMO.faceId);
  return (
    <div style={styles.page}>
      <Header sub="Account & settings" />

      <div style={styles.profile}>
        <div style={styles.avatar}>{DEMO.name[0]}</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 17 }}>{DEMO.name}</div>
          <div style={{ color: COLORS.muted, fontSize: 13, fontFamily: FONT_MONO }}>{DEMO.number}</div>
        </div>
      </div>

      <SectionTitle>Controls</SectionTitle>
      <SettingToggle label="International roaming" sub={roaming ? "On" : "Off — flick on before you fly"} on={roaming} set={setRoaming} />
      <SettingToggle label="Face ID lock" sub={face ? "On — required to open the app" : "Off"} on={face} set={setFace} />

      <SectionTitle>Account</SectionTitle>
      <Row label="View & pay bills" badge="2 ready" />
      <Row label="Manage services" />
      <Row label="Payment methods" sub="Card ending 4417" />
      <Row label="Plan details (CIS)" />

      <SectionTitle>Help</SectionTitle>
      <Row label="Message support" sub="Avg reply ~2 min" />
      <Row label="FAQs" />

      <div style={styles.netNote}>Running on the {DEMO.network}. Coverage map →</div>
    </div>
  );
}

/* ============================ SHARED UI ============================ */
function Header({ sub }) {
  return (
    <div style={styles.header}>
      <Wordmark />
      <div style={styles.headerSub}>{sub}</div>
    </div>
  );
}

function Wordmark({ light }) {
  return (
    <div style={{ ...styles.wordmark, color: light ? "#fff" : COLORS.ink }}>
      <span style={{ color: light ? COLORS.sky : COLORS.blue }}>tele</span>choice
      <span style={{ ...styles.dot, background: COLORS.yellow }} />
    </div>
  );
}

function Stat({ label, value, unit, accent }) {
  return (
    <div style={styles.stat}>
      <div style={{ ...styles.statVal, color: accent ? COLORS.yellowDeep : COLORS.ink }}>{value}</div>
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statUnit}>{unit}</div>
    </div>
  );
}

function QuickAction({ icon, label, onClick, primary }) {
  return (
    <button onClick={onClick} style={{ ...styles.quick, ...(primary ? styles.quickPrimary : {}) }}>
      <span style={styles.quickIcon}>{icon}</span>
      <span style={{ ...styles.quickLabel, color: primary ? "#fff" : COLORS.ink }}>{label}</span>
    </button>
  );
}

function SectionTitle({ children }) {
  return <div style={styles.sectionTitle}>{children}</div>;
}

function Toggle({ on, set }) {
  return (
    <button onClick={() => set(!on)} style={{ ...styles.toggle, background: on ? COLORS.blue : COLORS.hair }} aria-pressed={on}>
      <span style={{ ...styles.knob, transform: on ? "translateX(20px)" : "translateX(0)" }} />
    </button>
  );
}

function SettingToggle({ label, sub, on, set }) {
  return (
    <div style={styles.settingRow}>
      <div>
        <div style={{ fontWeight: 500 }}>{label}</div>
        <div style={{ color: COLORS.muted, fontSize: 12.5 }}>{sub}</div>
      </div>
      <Toggle on={on} set={set} />
    </div>
  );
}

function Row({ label, sub, badge }) {
  return (
    <button style={styles.row}>
      <div>
        <div style={{ fontWeight: 500 }}>{label}</div>
        {sub && <div style={{ color: COLORS.muted, fontSize: 12.5 }}>{sub}</div>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {badge && <span style={styles.badge}>{badge}</span>}
        <span style={styles.chev}>›</span>
      </div>
    </button>
  );
}

function TabBar({ tab, setTab }) {
  const items = [
    { id: "home", icon: "◎", label: "Home" },
    { id: "usage", icon: "▤", label: "Usage" },
    { id: "recharge", icon: "⚡", label: "Recharge" },
    { id: "account", icon: "◍", label: "Account" },
  ];
  return (
    <div style={styles.tabbar}>
      {items.map((it) => (
        <button key={it.id} onClick={() => setTab(it.id)} style={styles.tabBtn}>
          <span style={{ ...styles.tabIcon, color: tab === it.id ? COLORS.blue : COLORS.muted }}>{it.icon}</span>
          <span style={{ ...styles.tabLabel, color: tab === it.id ? COLORS.ink : COLORS.muted, fontWeight: tab === it.id ? 600 : 400 }}>{it.label}</span>
        </button>
      ))}
    </div>
  );
}

function FaceIcon({ scanning }) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <path d="M14 22v-5a3 3 0 0 1 3-3h5M42 14h5a3 3 0 0 1 3 3v5M50 42v5a3 3 0 0 1-3 3h-5M22 50h-5a3 3 0 0 1-3-3v-5"
        stroke={scanning ? COLORS.sky : "#fff"} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="25" cy="28" r="1.8" fill={scanning ? COLORS.sky : "#fff"} />
      <circle cx="39" cy="28" r="1.8" fill={scanning ? COLORS.sky : "#fff"} />
      <path d="M32 27v6M27 40c2 1.6 8 1.6 10 0" stroke={scanning ? COLORS.sky : "#fff"} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function fmtCycleEnd() {
  return "Jun 29";
}

/* ============================== STYLES ============================== */
const seg = (active) => ({
  flex: 1, padding: "10px 0", border: "none", borderRadius: 10, cursor: "pointer",
  fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 600,
  background: active ? "#fff" : "transparent",
  color: active ? COLORS.ink : COLORS.muted,
  boxShadow: active ? "0 1px 4px rgba(7,35,90,.12)" : "none",
});

const planCard = (active) => ({
  position: "relative", width: "100%", display: "flex", alignItems: "center",
  justifyContent: "space-between", padding: "16px 18px", marginBottom: 10,
  border: `1.5px solid ${active ? COLORS.blue : COLORS.hair}`, borderRadius: 16,
  background: active ? "rgba(11,87,194,.06)" : "#fff", cursor: "pointer",
  fontFamily: FONT_BODY, textAlign: "left",
});

const styles = {
  root: {
    minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
    background: `radial-gradient(120% 80% at 50% 0%, #d6e2f6 0%, ${COLORS.surface} 60%)`,
    padding: "24px 12px", fontFamily: FONT_BODY,
  },
  phone: {
    width: "100%", maxWidth: 392, height: 812, background: COLORS.surface,
    borderRadius: 40, overflow: "hidden", position: "relative",
    boxShadow: "0 30px 80px -20px rgba(7,35,90,.45), 0 0 0 8px #0c1430",
    display: "flex", flexDirection: "column",
  },
  screen: { flex: 1, overflowY: "auto", animation: "fade .35s ease" },
  page: { padding: "20px 20px 28px" },

  header: { marginBottom: 18 },
  headerSub: { color: COLORS.muted, fontSize: 13, marginTop: 2 },
  wordmark: { fontFamily: FONT_DISPLAY, fontSize: 24, fontWeight: 700, letterSpacing: "-.5px", position: "relative", display: "inline-block" },
  dot: { width: 6, height: 6, borderRadius: "50%", display: "inline-block", marginLeft: 3, verticalAlign: "super" },

  /* lock */
  lock: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "64px 28px 40px",
    background: `linear-gradient(165deg, ${COLORS.ink} 0%, #0a3a86 55%, #0b57c2 100%)`, position: "relative", overflow: "hidden" },
  lockGlow: { position: "absolute", top: "32%", width: 320, height: 320, borderRadius: "50%",
    background: `radial-gradient(circle, rgba(255,196,46,.20), transparent 70%)`, filter: "blur(8px)" },
  faceBtn: { width: 128, height: 128, borderRadius: "50%", border: "none", cursor: "pointer",
    background: "rgba(255,255,255,.06)", display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.18)", transition: "all .3s", zIndex: 1 },
  faceBtnOn: { boxShadow: `inset 0 0 0 1.5px ${COLORS.sky}, 0 0 40px rgba(77,163,255,.55)`, background: "rgba(77,163,255,.12)" },
  lockHint: { color: "#fff", marginTop: 24, fontSize: 15, fontWeight: 500, zIndex: 1 },
  lockSub: { color: "rgba(255,255,255,.65)", marginTop: 8, fontSize: 12.5, textAlign: "center", maxWidth: 230, zIndex: 1 },

  /* ring */
  ringWrap: { position: "relative", display: "flex", justifyContent: "center", margin: "6px 0 4px" },
  ringCenter: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" },
  ringNum: { fontFamily: FONT_MONO, fontSize: 46, fontWeight: 700, color: COLORS.ink, lineHeight: 1 },
  ringUnit: { fontSize: 13, color: COLORS.ink, fontWeight: 600, marginTop: 2 },
  ringOf: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  liveTag: { position: "absolute", top: 6, right: 26, fontFamily: FONT_MONO, fontSize: 11, color: COLORS.blue,
    display: "flex", alignItems: "center", gap: 5, textTransform: "uppercase", letterSpacing: ".5px" },
  livePulse: { width: 7, height: 7, borderRadius: "50%", background: COLORS.green, display: "inline-block", animation: "pulse 1.6s infinite" },

  projection: { display: "flex", gap: 10, alignItems: "flex-start", padding: "13px 14px", borderRadius: 14,
    border: "1.5px solid", background: "#fff", fontSize: 13, lineHeight: 1.45, color: COLORS.text, marginTop: 8 },
  projDot: { width: 8, height: 8, borderRadius: "50%", marginTop: 5, flexShrink: 0 },

  statRow: { display: "flex", gap: 10, marginTop: 16 },
  stat: { flex: 1, background: "#fff", borderRadius: 14, padding: "13px 12px", border: `1px solid ${COLORS.hair}` },
  statVal: { fontFamily: FONT_MONO, fontSize: 21, fontWeight: 700 },
  statLabel: { fontSize: 12, fontWeight: 600, color: COLORS.ink, marginTop: 3 },
  statUnit: { fontSize: 11, color: COLORS.muted },

  quickRow: { display: "flex", gap: 10, marginTop: 14 },
  quick: { flex: 1, border: `1px solid ${COLORS.hair}`, background: "#fff", borderRadius: 14, padding: "14px 8px",
    display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer" },
  quickPrimary: { background: COLORS.blue, border: `1px solid ${COLORS.blue}` },
  quickIcon: { fontSize: 20 },
  quickLabel: { fontSize: 12.5, fontWeight: 600 },

  sectionTitle: { fontFamily: FONT_DISPLAY, fontSize: 13, fontWeight: 600, color: COLORS.muted,
    textTransform: "uppercase", letterSpacing: ".8px", margin: "22px 0 10px" },

  bars: { display: "flex", gap: 8, alignItems: "flex-end", background: "#fff", border: `1px solid ${COLORS.hair}`, borderRadius: 16, padding: "14px 12px" },
  barCol: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 },
  barVal: { fontFamily: FONT_MONO, fontSize: 10.5, color: COLORS.muted },
  barTrack: { height: 86, width: 14, background: COLORS.surface, borderRadius: 7, display: "flex", alignItems: "flex-end", overflow: "hidden" },
  barFill: { width: "100%", background: `linear-gradient(${COLORS.sky}, ${COLORS.blue})`, borderRadius: 7, transition: "height .8s cubic-bezier(.16,1,.3,1)" },
  barDay: { fontSize: 11, color: COLORS.muted, fontWeight: 600 },

  /* usage */
  bigTotal: { background: COLORS.ink, borderRadius: 20, padding: "20px 22px", color: "#fff", marginBottom: 18 },
  bigTotalNum: { fontFamily: FONT_MONO, fontSize: 40, fontWeight: 700, lineHeight: 1 },
  bigTotalUnit: { fontSize: 20 },
  bigTotalLabel: { color: "rgba(255,255,255,.7)", fontSize: 13, marginTop: 6 },
  freshness: { display: "inline-flex", alignItems: "center", gap: 6, marginTop: 12, fontSize: 11.5,
    fontFamily: FONT_MONO, color: COLORS.yellow, background: "rgba(255,196,46,.14)", padding: "4px 9px", borderRadius: 20 },
  uLine: { marginBottom: 16 },
  uTop: { display: "flex", justifyContent: "space-between", marginBottom: 7 },
  uLabel: { fontWeight: 600, fontSize: 14, color: COLORS.ink },
  uVal: { fontFamily: FONT_MONO, fontSize: 12.5, color: COLORS.muted },
  uTrack: { height: 9, background: COLORS.hair, borderRadius: 5, overflow: "hidden" },
  uFill: { height: "100%", borderRadius: 5, transition: "width .9s cubic-bezier(.16,1,.3,1)" },

  session: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${COLORS.hair}` },
  sessionAmt: { fontFamily: FONT_MONO, fontSize: 13, fontWeight: 700, color: COLORS.ink },

  giftCard: { marginTop: 22, background: "#fff", border: `1px solid ${COLORS.hair}`, borderRadius: 16, padding: 18 },
  giftBtn: { background: COLORS.blue, color: "#fff", border: "none", borderRadius: 10, padding: "11px 18px", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: FONT_BODY },

  /* recharge */
  segWrap: { display: "flex", gap: 4, background: COLORS.hair, borderRadius: 12, padding: 4, marginBottom: 16 },
  planGb: { fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 700, color: COLORS.ink },
  planMeta: { fontSize: 12.5, color: COLORS.muted, marginTop: 2 },
  planPrice: { fontFamily: FONT_MONO, fontSize: 22, fontWeight: 700, color: COLORS.ink },
  tick: { position: "absolute", top: -8, right: -8, width: 24, height: 24, borderRadius: "50%", background: COLORS.blue,
    color: "#fff", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 },
  addonNote: { fontSize: 12.5, color: COLORS.muted, marginBottom: 12, lineHeight: 1.4 },
  autoRow: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff",
    border: `1px solid ${COLORS.hair}`, borderRadius: 14, padding: "14px 16px", margin: "8px 0 18px" },
  payBtn: { width: "100%", background: COLORS.blue, color: "#fff", border: "none", borderRadius: 14,
    padding: "17px", fontSize: 15.5, fontWeight: 700, fontFamily: FONT_BODY, cursor: "pointer" },
  payNote: { textAlign: "center", fontSize: 12, color: COLORS.muted, marginTop: 10 },

  /* account */
  profile: { display: "flex", alignItems: "center", gap: 14, background: "#fff", border: `1px solid ${COLORS.hair}`, borderRadius: 18, padding: "16px 18px", marginBottom: 6 },
  avatar: { width: 50, height: 50, borderRadius: "50%", background: `linear-gradient(135deg, ${COLORS.blue}, ${COLORS.sky})`,
    color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 700, fontFamily: FONT_DISPLAY },
  settingRow: { display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff",
    border: `1px solid ${COLORS.hair}`, borderRadius: 14, padding: "14px 16px", marginBottom: 10 },
  row: { width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fff",
    border: `1px solid ${COLORS.hair}`, borderRadius: 14, padding: "14px 16px", marginBottom: 10, cursor: "pointer", fontFamily: FONT_BODY, textAlign: "left" },
  badge: { background: "rgba(11,87,194,.12)", color: COLORS.blue, fontSize: 11.5, fontWeight: 700, padding: "3px 9px", borderRadius: 20 },
  chev: { color: COLORS.muted, fontSize: 22, lineHeight: 1 },
  netNote: { textAlign: "center", fontSize: 12.5, color: COLORS.muted, marginTop: 16 },

  /* toggle */
  toggle: { width: 44, height: 24, borderRadius: 14, border: "none", cursor: "pointer", padding: 2, transition: "background .25s", flexShrink: 0 },
  knob: { display: "block", width: 20, height: 20, borderRadius: "50%", background: "#fff", transition: "transform .25s", boxShadow: "0 1px 3px rgba(0,0,0,.25)" },

  /* tabbar */
  tabbar: { display: "flex", background: "#fff", borderTop: `1px solid ${COLORS.hair}`, padding: "8px 6px 14px" },
  tabBtn: { flex: 1, background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "4px 0" },
  tabIcon: { fontSize: 20, lineHeight: 1 },
  tabLabel: { fontSize: 11 },
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
button { font-family: inherit; }
@keyframes pulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(.8); } }
@keyframes fade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
::-webkit-scrollbar { width: 0; }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
`;

export default App;
