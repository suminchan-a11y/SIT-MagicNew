// FOCDimensionGrid — elastic constellation + draggable popup(s)
// Figma node: 270:829 / popup: 278:864 (Brand canvas)
//
// Labels ease between waypoints (cubic ease-in-out elastic-band feel).
// SVG lines update in same DOM frame as labels — no compositing glitch.
// Click a label → popups appear one by one (each independently closeable).
// Hover a label → animation pauses.

import { useState, useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";

// ── Popup content keyed by tab, then dimension ───────────────────────────────
type PopupEntry = { title: string; items: string[] };
type PopupMap   = Record<string, PopupEntry[]>;

const POPUP: Record<"LEARNERS" | "INDUSTRY", PopupMap> = {
  LEARNERS: {
    information: [
      {
        title: "Digital Wayfinding",
        items: [
          "Unified navigation taxonomy across all learner-facing channels",
          "Task-based entry points organised around what learners need to do",
          "Cross-platform breadcrumbs and wayfinding cues",
          "Progressive disclosure, most relevant options first",
        ],
      },
    ],
    experience: [
      {
        title: "Digital Wayfinding",
        items: [
          "Unified navigation taxonomy across all learner-facing channels",
          "Task-based entry points organised around what learners need to do",
          "Cross-platform breadcrumbs and wayfinding cues",
          "Progressive disclosure, most relevant options first",
        ],
      },
    ],
    systems: [
      {
        title: "Community Engine",
        items: [
          "Peer connection features with clear consent boundaries",
          "Ambassador and creator systems for authentic peer proof",
          "Interest-based community spaces with privacy-respecting defaults",
        ],
      },
      {
        title: "Platform Coherence",
        items: [
          "Unified student home base",
          "Cross-system data flow between IN4SIT, XSite, ReadyTalent, SIT Connects",
          "Lifecycle trigger engine using SIS milestone data",
        ],
      },
    ],
    governance: [
      {
        title: "Trust & Privacy",
        items: [
          "Consent and privacy framework — clear opt-in/opt-out",
          "Sender identity standards — make sending office explicit",
          "Content ownership map — clear accountability",
          "Community features with transparent data use",
        ],
      },
    ],
    channels: [
      {
        title: "Channel Clarity",
        items: [
          "Channel role charter defining each platform's job",
          "Routing standards — every post or email includes an explicit next step",
          "Reduce accidental overlap",
        ],
      },
      {
        title: "Community Engine",
        items: [
          "Peer connection features with clear consent boundaries",
          "Ambassador and creator systems for authentic peer proof",
          "Interest-based community spaces with privacy-respecting defaults",
        ],
      },
    ],
  },

  INDUSTRY: {
    systems: [
      {
        title: "Responsiveness Engine",
        items: [
          "Automated follow-up triggers after partner interactions",
          "SLA-driven response tracking",
        ],
      },
      {
        title: "Personalisation Engine",
        items: [
          "Behaviour-driven content adaptation",
          "Consent-managed data sharing between partner-facing systems",
        ],
      },
    ],
    channels: [
      {
        title: "Partner Segmentation",
        items: [
          "Segment-driven engagement tiers",
          "Differentiated communication cadences by partner segment",
        ],
      },
      {
        title: "Personalisation Engine",
        items: [
          "Behaviour-driven content adaptation",
          "Consent-managed data sharing between partner-facing systems",
        ],
      },
    ],
    governance: [
      {
        title: "Routing & Ownership",
        items: [
          "Cross-division routing protocol",
          "Accountability charter for partner engagement",
          "Coordinated outreach calendar to prevent partner fatigue",
        ],
      },
      {
        title: "Personalisation Engine",
        items: [
          "Behaviour-driven content adaptation",
          "Consent-managed data sharing between partner-facing systems",
        ],
      },
    ],
    information: [
      {
        title: "Partner Intelligence Hub",
        items: [
          "Unified partner view — single interface consolidating all relationship data",
          "Cross-division relationship mapping and contact history",
          "Partner profile dashboard with engagement timeline",
        ],
      },
      {
        title: "Insight & Support Layer",
        items: [
          "Partner-facing data dashboards",
          "Self-service access to reports and engagement history",
        ],
      },
    ],
    experience: [
      {
        title: "Partner Intelligence Hub",
        items: [
          "Unified partner view — single interface consolidating all relationship data",
          "Cross-division relationship mapping and contact history",
          "Partner profile dashboard with engagement timeline",
        ],
      },
      {
        title: "Insight & Support Layer",
        items: [
          "Partner-facing data dashboards",
          "Self-service access to reports and engagement history",
        ],
      },
    ],
  },
};

// ── New-style modal popup data ────────────────────────────────────────────────
type ModalSection = { title: string; items: string[] };
type ModalPopup   = { dimension: string; image: string; sections: ModalSection[] };

const LABEL_POPUPS: Record<string, ModalPopup> = {
  experience: {
    dimension: "Experience",
    image: "/images/future-of-comms/experience-popup.png",
    sections: [
      {
        title: "Digital Wayfinding",
        items: [
          "Unified navigation taxonomy across all learner-facing channels",
          "Task-based entry points organised around what learners need to do",
          "Cross-platform breadcrumbs and wayfinding cues",
          "Progressive disclosure, most relevant options first",
        ],
      },
      {
        title: "Insight & Support Layer",
        items: [
          "Partner-facing data dashboards",
          "Self-service access to reports and engagement history",
        ],
      },
      {
        title: "Partner Intelligence Hub",
        items: [
          "Unified partner view — single interface consolidating all relationship data",
          "Cross-division relationship mapping and contact history",
          "Partner profile dashboard with engagement timeline",
        ],
      },
    ],
  },
  systems: {
    dimension: "System",
    image: "/images/future-of-comms/systems-popup.png",
    sections: [
      {
        title: "Platform Coherence",
        items: [
          "Unified student home base",
          "Cross-system data flow between IN4SIT, XSite, ReadyTalent, SIT Connects",
          "Lifecycle trigger engine using SIS milestone data",
        ],
      },
      {
        title: "Community Engine",
        items: [
          "Peer connection features with clear consent boundaries",
          "Ambassador and creator systems for authentic peer proof",
          "Interest-based community spaces with privacy-respecting defaults",
        ],
      },
      {
        title: "Responsiveness Engine",
        items: [
          "Automated follow-up triggers after partner interactions",
          "SLA-driven response tracking",
        ],
      },
      {
        title: "Personalisation Engine",
        items: [
          "Behaviour-driven content adaptation",
          "Consent-managed data sharing between partner-facing systems",
        ],
      },
    ],
  },
  channels: {
    dimension: "Channels",
    image: "/images/future-of-comms/channels-popup.png",
    sections: [
      {
        title: "Channel Clarity",
        items: [
          "Channel role charter defining each platform's job",
          "Routing standards — every post or email includes an explicit next step",
          "Reduce accidental overlap",
        ],
      },
      {
        title: "Community Engine",
        items: [
          "Peer connection features with clear consent boundaries",
          "Ambassador and creator systems for authentic peer proof",
          "Interest-based community spaces with privacy-respecting defaults",
        ],
      },
      {
        title: "Partner Segmentation",
        items: [
          "Segment-driven engagement tiers",
          "Differentiated communication cadences by partner segment",
        ],
      },
      {
        title: "Personalisation Engine",
        items: [
          "Behaviour-driven content adaptation",
          "Consent-managed data sharing between partner-facing systems",
        ],
      },
    ],
  },
  governance: {
    dimension: "Governance",
    image: "/images/future-of-comms/governance-popup.png",
    sections: [
      {
        title: "Trust & Privacy",
        items: [
          "Consent and privacy framework — clear opt-in/opt-out",
          "Sender identity standards — make sending office explicit",
          "Content ownership map — clear accountability",
          "Community features with transparent data use",
        ],
      },
      {
        title: "Routing & Ownership",
        items: [
          "Cross-division routing protocol",
          "Accountability charter for partner engagement",
          "Coordinated outreach calendar to prevent partner fatigue",
        ],
      },
      {
        title: "Personalisation Engine",
        items: [
          "Behaviour-driven content adaptation",
          "Consent-managed data sharing between partner-facing systems",
        ],
      },
    ],
  },
  information: {
    dimension: "Information",
    image: "/images/future-of-comms/information-popup.png",
    sections: [
      {
        title: "Digital Wayfinding",
        items: [
          "Unified navigation taxonomy across all learner-facing channels",
          "Task-based entry points organised around what learners need to do",
          "Cross-platform breadcrumbs and wayfinding cues",
          "Progressive disclosure, most relevant options first",
        ],
      },
      {
        title: "Partner Intelligence Hub",
        items: [
          "Unified partner view — single interface consolidating all relationship data",
          "Cross-division relationship mapping and contact history",
          "Partner profile dashboard with engagement timeline",
        ],
      },
      {
        title: "Insight & Support Layer",
        items: [
          "Partner-facing data dashboards",
          "Self-service access to reports and engagement history",
        ],
      },
    ],
  },
};

// ── Label anchors + elastic waypoints ───────────────────────────────────────
const ITEMS = [
  {
    id: "information", label: "information",
    body: "Is the right content reaching the right user at the right time?",
    ax: 241, ay: 124, w: 265, h: 78,
    duration: 4200,
    waypoints: [
      { dx: 0, dy: 0 }, { dx: 80, dy: -40 }, { dx: 60, dy: 70 },
      { dx: -40, dy: 50 }, { dx: 70, dy: -60 },
    ],
  },
  {
    id: "experience", label: "Experience",
    body: "Where can SIT make every interaction feel effortless?",
    ax: 1104, ay: 166, w: 229, h: 78,
    duration: 3800,
    waypoints: [
      { dx: 0, dy: 0 }, { dx: -90, dy: 70 }, { dx: -50, dy: -50 },
      { dx: -100, dy: 60 }, { dx: 60, dy: -40 },
    ],
  },
  {
    id: "systems", label: "systems",
    body: "Do platforms work together as one ecosystem?",
    ax: 854, ay: 335, w: 235, h: 78,
    duration: 5000,
    waypoints: [
      { dx: 0, dy: 0 }, { dx: -80, dy: -80 }, { dx: 90, dy: 60 },
      { dx: -60, dy: 90 }, { dx: 70, dy: -70 },
    ],
  },
  {
    id: "governance", label: "Governance",
    body: "Who owns what, and how is trust built and maintained?",
    ax: 273, ay: 560, w: 234, h: 78,
    duration: 4600,
    waypoints: [
      { dx: 0, dy: 0 }, { dx: 90, dy: -80 }, { dx: 50, dy: 60 },
      { dx: 100, dy: -50 }, { dx: -20, dy: 70 },
    ],
  },
  {
    id: "channels", label: "Channels",
    body: "Does each channel have a clear role and a clear handoff to the next?",
    ax: 1104, ay: 588, w: 212, h: 99,
    duration: 4400,
    waypoints: [
      { dx: 0, dy: 0 }, { dx: -90, dy: -70 }, { dx: -40, dy: 50 },
      { dx: -100, dy: -60 }, { dx: 60, dy: 80 },
    ],
  },
];

const CONNECTIONS: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [1, 4], [2, 3], [2, 4], [3, 4],
];

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

interface Phase {
  fromX: number; fromY: number;
  toX: number; toY: number;
  phaseStart: number;
  duration: number;
  nextWp: number;
}

const font = "'IBM Plex Sans', system-ui, sans-serif";

// ── Alert sound — two-tone computer beep via Web Audio API ───────────────────
function playAlert() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Two ascending tones, 120ms apart
    ([880, 1100] as const).forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.value = freq;
      const t0 = now + i * 0.12;
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(0.18, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    });

    // Auto-close context after sound finishes
    setTimeout(() => ctx.close(), 800);
  } catch {
    // Silently fail if Web Audio is unavailable
  }
}

export default function FOCDimensionGrid() {
  const isMobile   = useIsMobile();
  const bg         = "#000000";
  const textColor  = "#ffffff";
  const lineStroke = "rgba(255,255,255,0.22)";
  const itemRefs  = useRef<(HTMLDivElement | null)[]>([]);
  const lineRefs  = useRef<(SVGLineElement | null)[]>([]);
  const rafId     = useRef(0);
  const phases    = useRef<Phase[]>([]);
  const sectionRef = useRef<HTMLElement | null>(null);

  // Animation pause tracking
  const startTime   = useRef(0);
  const totalPaused = useRef(0);
  const pausedAt    = useRef<number | null>(null);
  const hiddenAt    = useRef<number | null>(null);

  // Popup state — openId + which popup indices are currently visible
  const [openId, setOpenId] = useState<string | null>(null);
  const [visibleIndices, setVisibleIndices] = useState<number[]>([]);

  // Per-popup refs and positions (keyed by popup index within the dimension)
  const popupRefs      = useRef<Record<number, HTMLDivElement | null>>({});
  const popupPositions = useRef<Record<number, { x: number; y: number }>>({});
  const dragState      = useRef<
    { active: false } | { active: true; ox: number; oy: number; idx: number }
  >({ active: false });

  // Pending timeouts for sequential popup reveal
  const pendingTimeouts = useRef<ReturnType<typeof setTimeout>[]>([]);

  // New-style modal state
  const [modalId,      setModalId]      = useState<string | null>(null);
  const [modalMounted, setModalMounted] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // ── Animation loop ─────────────────────────────────────────────────────
  useEffect(() => {
    if (isMobile) return;

    startTime.current   = performance.now();
    totalPaused.current = 0;
    pausedAt.current    = null;
    hiddenAt.current    = null;

    phases.current = ITEMS.map((item) => ({
      fromX: item.ax, fromY: item.ay,
      toX: item.ax + item.waypoints[1].dx,
      toY: item.ay + item.waypoints[1].dy,
      phaseStart: 0,
      duration: item.duration,
      nextWp: 2,
    }));

    const tick = (now: number) => {
      if (pausedAt.current !== null) {
        rafId.current = requestAnimationFrame(tick);
        return;
      }
      const eff = now - startTime.current - totalPaused.current;

      const nodes = ITEMS.map((item, i) => {
        let ph = phases.current[i];
        let progress = (eff - ph.phaseStart) / ph.duration;

        if (progress >= 1) {
          const wp = item.waypoints;
          const nw = ph.nextWp;
          const overshoot = (eff - ph.phaseStart) - ph.duration;
          phases.current[i] = {
            fromX: ph.toX, fromY: ph.toY,
            toX: item.ax + wp[nw].dx,
            toY: item.ay + wp[nw].dy,
            phaseStart: eff - overshoot,
            duration: item.duration,
            nextWp: (nw + 1) % wp.length,
          };
          ph = phases.current[i];
          progress = overshoot / ph.duration;
        }

        const e = easeInOut(Math.max(0, Math.min(1, progress)));
        const x = Math.round(ph.fromX + (ph.toX - ph.fromX) * e);
        const y = Math.round(ph.fromY + (ph.toY - ph.fromY) * e);

        const el = itemRefs.current[i];
        if (el) el.style.transform = `translate3d(${x}px, ${y}px, 0)`;

        return { nx: x + 12, ny: y + 12 };
      });

      CONNECTIONS.forEach(([a, b], i) => {
        const line = lineRefs.current[i];
        if (!line) return;
        line.setAttribute("x1", String(nodes[a].nx));
        line.setAttribute("y1", String(nodes[a].ny));
        line.setAttribute("x2", String(nodes[b].nx));
        line.setAttribute("y2", String(nodes[b].ny));
      });

      rafId.current = requestAnimationFrame(tick);
    };

    // Only run RAF while section is in the viewport — stops scroll glitch
    // caused by JS-driven transforms compositing mid-scroll.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Account for time spent off-screen
          if (hiddenAt.current !== null) {
            totalPaused.current += performance.now() - hiddenAt.current;
            hiddenAt.current = null;
          }
          if (!rafId.current) {
            rafId.current = requestAnimationFrame(tick);
          }
        } else {
          // Stop RAF completely when off-screen
          cancelAnimationFrame(rafId.current);
          rafId.current = 0;
          hiddenAt.current = performance.now();
        }
      },
      { threshold: 0 },
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    } else {
      // Fallback if ref not ready yet
      rafId.current = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId.current);
      observer.disconnect();
    };
  }, [isMobile]);

  // ── Drag listeners ──────────────────────────────────────────────────────
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragState.current.active) return;
      const { idx } = dragState.current;
      const popup = popupRefs.current[idx];
      if (!popup) return;
      const x = e.clientX - dragState.current.ox;
      const y = e.clientY - dragState.current.oy;
      popupPositions.current[idx] = { x, y };
      popup.style.left = `${x}px`;
      popup.style.top  = `${y}px`;
    };
    const onUp = () => { dragState.current = { active: false }; };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup",   onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup",   onUp);
    };
  }, []);

  // ── Modal animation — double-RAF so initial state paints before transition ──
  useEffect(() => {
    if (!modalMounted) return;
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setModalVisible(true))
    );
    return () => cancelAnimationFrame(id);
  }, [modalMounted]);

  // Modal Escape key
  useEffect(() => {
    if (!modalMounted) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") closeModal(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [modalMounted]);

  // Body scroll lock while modal is open
  useEffect(() => {
    document.body.style.overflow = modalMounted ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [modalMounted]);

  // ── Handlers ────────────────────────────────────────────────────────────
  function openModal(id: string) {
    setModalId(id);
    setModalVisible(false);
    setModalMounted(true);
  }

  function closeModal() {
    setModalVisible(false);
    setTimeout(() => {
      setModalMounted(false);
      setModalId(null);
    }, 350);
  }

  function handleEnter() {
    if (pausedAt.current === null) pausedAt.current = performance.now();
  }
  function handleLeave() {
    if (pausedAt.current !== null) {
      totalPaused.current += performance.now() - pausedAt.current;
      pausedAt.current = null;
    }
  }

  function handleLabelClick(item: typeof ITEMS[0], e: React.MouseEvent) {
    e.stopPropagation();

    // New-style modal popup
    if (LABEL_POPUPS[item.id]) {
      openModal(item.id);
      return;
    }

    // No legacy path — all dimensions use the modal popup above.
  }

  function handleDragStart(idx: number) {
    return (e: React.MouseEvent) => {
      e.preventDefault();
      dragState.current = {
        active: true,
        idx,
        ox: e.clientX - (popupPositions.current[idx]?.x ?? 0),
        oy: e.clientY - (popupPositions.current[idx]?.y ?? 0),
      };
    };
  }

  function closePopup(idx: number) {
    setVisibleIndices((prev) => {
      const next = prev.filter((i) => i !== idx);
      if (next.length === 0) setOpenId(null);
      return next;
    });
  }

  // ── Mobile ───────────────────────────────────────────────────────────────
  if (isMobile) {
    const ease       = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
    const mobilePopup = modalId ? LABEL_POPUPS[modalId] : null;

    return (
      <>
        <section
          style={{
            backgroundColor: bg,
            padding: "24px 20px 56px",
            boxSizing: "border-box",
            width: "100%",
          }}
        >
          {ITEMS.map((item, i) => (
            <div
              key={item.id}
              onClick={() => { if (LABEL_POPUPS[item.id]) openModal(item.id); }}
              onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && LABEL_POPUPS[item.id]) { e.preventDefault(); openModal(item.id); } }}
              role={LABEL_POPUPS[item.id] ? "button" : undefined}
              tabIndex={LABEL_POPUPS[item.id] ? 0 : undefined}
              aria-label={LABEL_POPUPS[item.id] ? `Open ${item.label} details` : undefined}
              style={{
                cursor: "pointer",
                padding: "28px 0",
                borderBottom: i < ITEMS.length - 1 ? "1px solid rgba(255,255,255,0.15)" : "none",
              }}
            >
              <DimLabel label={item.label} body={item.body} textColor={textColor} />
            </div>
          ))}
        </section>

        {/* Mobile modal — bottom sheet */}
        {modalMounted && mobilePopup && (
          <div
            onClick={closeModal}
            style={{
              position: "fixed",
              inset: 0,
              display: "flex",
              alignItems: "flex-end",
              backgroundColor: modalVisible ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0)",
              transition: `background-color 300ms ${ease}`,
              zIndex: 1200,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxHeight: "90dvh",
                overflowY: "auto",
                backgroundColor: "#ffffff",
                borderRadius: "12px 12px 0 0",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                opacity: modalVisible ? 1 : 0,
                transform: modalVisible ? "translateY(0)" : "translateY(24px)",
                transition: `opacity 300ms ${ease}, transform 380ms ${ease}`,
              }}
            >
              {/* Close button */}
              <div style={{ display: "flex", justifyContent: "flex-end", padding: "16px 20px 0", flexShrink: 0 }}>
                <button
                  onClick={closeModal}
                  style={{
                    width: 44, height: 44,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: "none", border: "none", cursor: "pointer", padding: 0,
                    margin: "-6px -6px -6px 0",
                  }}
                  aria-label="Close"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M1 1L13 13M13 1L1 13" stroke="#242424" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>

              {/* Image */}
              <div style={{ width: "100%", height: 220, overflow: "hidden", flexShrink: 0 }}>
                <img
                  src={mobilePopup.image}
                  alt={mobilePopup.dimension}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                    transform: modalVisible ? "scale(1)" : "scale(1.08)",
                    transition: `transform 700ms ${ease}`,
                  }}
                />
              </div>

              {/* Text content */}
              <div
                style={{
                  padding: "24px 20px 48px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 24,
                }}
              >
                <p
                  style={{
                    fontFamily: font,
                    fontSize: 24,
                    fontWeight: 500,
                    lineHeight: "28px",
                    letterSpacing: "-0.03em",
                    color: "#DA291C",
                    margin: 0,
                  }}
                >
                  {mobilePopup.dimension}
                </p>

                {mobilePopup.sections.map((section) => (
                  <div key={section.title} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <p
                      style={{
                        fontFamily: font,
                        fontSize: 14,
                        fontWeight: 500,
                        lineHeight: "20px",
                        letterSpacing: "-0.02em",
                        color: "#242424",
                        margin: 0,
                      }}
                    >
                      {section.title}
                    </p>
                    <ul style={{ margin: 0, padding: "0 0 0 18px", display: "flex", flexDirection: "column", gap: 4, listStyleType: "disc" }}>
                      {section.items.map((it, j) => (
                        <li
                          key={j}
                          style={{
                            fontFamily: font,
                            fontSize: 14,
                            fontWeight: 400,
                            lineHeight: "22px",
                            color: "#242424",
                          }}
                        >
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  const popupList: PopupEntry[] = [];

  // ── Desktop ──────────────────────────────────────────────────────────────
  return (
    <>
      <section
        ref={sectionRef}
        style={{ backgroundColor: bg, position: "relative", width: "100%", height: 868, overflow: "hidden", willChange: "transform" }}
      >
        {/* SVG constellation lines */}
        <svg style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible", willChange: "transform" }}>
          {CONNECTIONS.map(([a, b], i) => (
            <line
              key={`${a}-${b}`}
              ref={(el) => { lineRefs.current[i] = el; }}
              x1={ITEMS[a].ax + 12} y1={ITEMS[a].ay + 12}
              x2={ITEMS[b].ax + 12} y2={ITEMS[b].ay + 12}
              stroke={lineStroke}
              strokeWidth="0.9"
            />
          ))}
        </svg>

        {/* Floating labels */}
        {ITEMS.map((item, i) => (
          <div
            key={item.id}
            ref={(el) => { itemRefs.current[i] = el; }}
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
            onClick={(e) => handleLabelClick(item, e)}
            style={{
              position: "absolute", top: 0, left: 0, width: item.w,
              transform: `translate3d(${item.ax}px, ${item.ay}px, 0)`,
              cursor: "pointer",
              willChange: "transform",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            <DimLabel label={item.label} body={item.body} textColor={textColor} />
          </div>
        ))}
      </section>

      {/* Draggable popups — rendered in visible order, each independently closeable */}
      {visibleIndices.map((idx) => {
        const popup = popupList[idx];
        if (!popup) return null;
        return (
          <div
            key={idx}
            ref={(el) => { popupRefs.current[idx] = el; }}
            style={{
              position: "fixed",
              left: popupPositions.current[idx]?.x ?? 0,
              top:  popupPositions.current[idx]?.y ?? 0,
              width: 567,
              zIndex: 1000 + idx,
              border: "1px solid #8C8C8C",
              userSelect: "none",
            }}
          >
            {/* Header — drag handle */}
            <div
              onMouseDown={handleDragStart(idx)}
              style={{
                backgroundColor: "#DA291C",
                padding: "8px 24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                cursor: "grab",
              }}
            >
              <span style={{ fontFamily: font, fontSize: 16, fontWeight: 500, lineHeight: "24px", color: "#fff" }}>
                {popup.title}
              </span>

              {/* Close button */}
              <button
                onMouseDown={(e) => e.stopPropagation()}
                onClick={() => closePopup(idx)}
                style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: 14,
                  fontWeight: 400,
                  color: "#ffffff",
                  backgroundColor: "transparent",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  flexShrink: 0,
                  lineHeight: "24px",
                }}
              >
                [CLOSE]
              </button>
            </div>

            {/* Body */}
            <div
              style={{
                backgroundColor: "#000000",
                padding: 24,
                minHeight: 144,
                boxSizing: "border-box",
              }}
            >
              <ul
                style={{
                  margin: 0,
                  padding: "0 0 0 20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 0,
                  listStyleType: "disc",
                }}
              >
                {popup.items.map((item, i) => (
                  <li
                    key={i}
                    style={{
                      fontFamily: font,
                      fontSize: 16,
                      fontWeight: 400,
                      lineHeight: "24px",
                      color: "#ffffff",
                      letterSpacing: 0,
                    }}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}

      {/* ── New-style modal popup ─────────────────────────────────────────── */}
      {modalMounted && (() => {
        const popup = modalId ? LABEL_POPUPS[modalId] : null;
        if (!popup) return null;
        const ease = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
        return (
          <div
            onClick={closeModal}
            style={{
              position: "fixed",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 64px",
              backgroundColor: modalVisible ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0)",
              transition: `background-color 300ms ${ease}`,
              zIndex: 1200,
              boxSizing: "border-box",
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: 1384,
                maxHeight: "calc(100vh - 80px)",
                overflowY: "auto",
                backgroundColor: "#ffffff",
                borderRadius: 4,
                boxSizing: "border-box",
                padding: "80px 64px 80px",
                display: "flex",
                flexDirection: "column",
                gap: 24,
                opacity: modalVisible ? 1 : 0,
                transform: modalVisible ? "translateY(0) scale(1)" : "translateY(16px) scale(0.97)",
                transition: `opacity 300ms ${ease}, transform 380ms ${ease}`,
              }}
            >
              {/* Close button — top right */}
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  onClick={closeModal}
                  style={{
                    width: 32,
                    height: 32,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                    flexShrink: 0,
                  }}
                  aria-label="Close"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M1 1L13 13M13 1L1 13" stroke="#242424" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>

              {/* Content — image left, text right */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  gap: 47,
                  alignItems: "center",
                }}
              >
                {/* Image with zoom-in effect */}
                <div
                  style={{
                    width: 559,
                    height: 559,
                    flexShrink: 0,
                    borderRadius: 4,
                    overflow: "hidden",
                  }}
                >
                  <img
                    src={popup.image}
                    alt=""
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                      transform: modalVisible ? "scale(1)" : "scale(1.08)",
                      transition: `transform 700ms ${ease}`,
                    }}
                  />
                </div>

                {/* Text column */}
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 40,
                  }}
                >
                  {/* Dimension label */}
                  <p
                    style={{
                      fontFamily: font,
                      fontSize: 32,
                      fontWeight: 500,
                      lineHeight: "28px",
                      letterSpacing: "-0.03em",
                      color: "#DA291C",
                      margin: 0,
                    }}
                  >
                    {popup.dimension}
                  </p>

                  {/* Content sections */}
                  {popup.sections.map((section) => (
                    <div
                      key={section.title}
                      style={{ display: "flex", flexDirection: "column", gap: 8 }}
                    >
                      <p
                        style={{
                          fontFamily: font,
                          fontSize: 16,
                          fontWeight: 500,
                          lineHeight: "28px",
                          letterSpacing: "-0.03em",
                          color: "#242424",
                          margin: 0,
                        }}
                      >
                        {section.title}
                      </p>
                      <ul style={{ margin: 0, padding: "0 0 0 20px", display: "flex", flexDirection: "column", gap: 4, listStyleType: "disc" }}>
                        {section.items.map((item, i) => (
                          <li
                            key={i}
                            style={{
                              fontFamily: font,
                              fontSize: 16,
                              fontWeight: 400,
                              lineHeight: "24px",
                              color: "#242424",
                            }}
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}

// ── Label component ──────────────────────────────────────────────────────────
function DimLabel({ label, body, textColor = "#ffffff" }: { label: string; body: string; textColor?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
      <div style={{ width: 24, height: 24, backgroundColor: "#DA291C", flexShrink: 0, marginTop: 2 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <p style={{ fontFamily: font, fontSize: 24, fontWeight: 400, lineHeight: "28px", letterSpacing: "0.1em", color: textColor, margin: 0, textTransform: "uppercase" }}>
          {label}
        </p>
        <p style={{ fontFamily: font, fontSize: 16, fontWeight: 400, lineHeight: "1.5", color: textColor, margin: 0 }}>
          {body}
        </p>
      </div>
    </div>
  );
}
