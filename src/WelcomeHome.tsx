/**
 * Welcome Window 2027 — Home Page Re-Design and its linked views.
 * Source: Figma "Welcome Window 2027"
 *   106:61821 home (tile)      106:61984 home (list)
 *   106:61884 projects         106:61931 project folder
 *   106:62022 shared with me   106:62074 templates
 *   106:62192 what's new
 *   106:61251 comments panel   106:61221 profile card
 *   ⋮ file actions menu (from a screenshot, not Figma)
 * Open with ?view=home. Views are addressable by URL hash (#projects, #templates…).
 * Assets live in public/welcome-home/.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

const A = (name: string) => `${import.meta.env.BASE_URL}welcome-home/${name}`;

const LABS_URL = "https://labs.trimble.com/project/home.html?cap=b27dd71b9cc64923a32464ccf211945f";
const NEW_MODEL_URL = "https://app.sketchup.com/app#";
const LEARN_URL = "https://www.youtube.com/@SketchUp";
const ASSISTANT_URL = "https://assist.ai.trimble.com/";

const FONT: CSSProperties = {
  fontFamily:
    '"SF Pro Text", "SF Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
};

/* ================================================================ routing */

export type Route =
  | { view: "recent"; layout: "grid" | "list" }
  | { view: "projects"; tab: "projects" | "shared"; project: string | null }
  | { view: "templates" }
  | { view: "whats-new" }
  | { view: "page"; id: string };

const DEFAULT_ROUTE: Route = { view: "recent", layout: "grid" };

function routeToHash(r: Route): string {
  switch (r.view) {
    case "recent":
      return r.layout === "list" ? "recent-list" : "recent";
    case "projects":
      if (r.project) return `project-${r.project}`;
      return r.tab === "shared" ? "shared-with-me" : "projects";
    case "templates":
      return "templates";
    case "whats-new":
      return "whats-new";
    case "page":
      return `page-${r.id}`;
  }
}

function hashToRoute(hash: string): Route {
  const h = hash.replace(/^#/, "");
  if (h === "recent-list") return { view: "recent", layout: "list" };
  if (h === "projects") return { view: "projects", tab: "projects", project: null };
  if (h === "shared-with-me") return { view: "projects", tab: "shared", project: null };
  if (h.startsWith("project-")) {
    const slug = h.slice("project-".length);
    if (PROJECTS.some((p) => p.slug === slug)) return { view: "projects", tab: "projects", project: slug };
  }
  if (h === "templates") return { view: "templates" };
  if (h === "whats-new") return { view: "whats-new" };
  if (h.startsWith("page-")) return { view: "page", id: h.slice(5) };
  return DEFAULT_ROUTE;
}

function useRoute(initial?: Route): [Route, (r: Route) => void] {
  const [route, setRoute] = useState<Route>(() => initial ?? hashToRoute(window.location.hash));
  useEffect(() => {
    const onHash = () => setRoute(hashToRoute(window.location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = (r: Route) => {
    setRoute(r);
    const next = `#${routeToHash(r)}`;
    if (window.location.hash !== next) window.location.hash = next;
    window.scrollTo({ top: 0 });
  };
  return [route, go];
}

/* ================================================================== icons */

function Img({ src, className = "size-6" }: { src: string; className?: string }) {
  return <img alt="" src={A(src)} className={`block shrink-0 ${className}`} />;
}

type Box = { l: number; t: number; w: number; h: number };

/** Icon whose artwork sits at an offset inside a square box. */
function Placed({ src, box, size = 24 }: { src: string; box: Box; size?: number }) {
  return (
    <span className="relative block shrink-0 overflow-hidden" style={{ width: size, height: size }}>
      <img
        alt=""
        src={A(src)}
        className="absolute max-w-none"
        style={{ left: box.l, top: box.t, width: box.w, height: box.h }}
      />
    </span>
  );
}

const CloudIcon = () => <Placed src="cloud.svg" box={{ l: 1.5, t: 5.5, w: 21, h: 15 }} />;
const CloudDownloadIcon = () => <Placed src="cloud-download.svg" box={{ l: 1.47, t: 5.5, w: 21.06, h: 16.1 }} />;
const CloudUploadIcon = () => <Placed src="cloud-upload.svg" box={{ l: 1.47, t: 5.5, w: 21.06, h: 17.1 }} />;
const SharedIcon = () => <Placed src="shared.svg" box={{ l: 2, t: 6.05, w: 20, h: 14.953 }} />;
const LocalFolderIcon = () => <Placed src="local-folder.svg" box={{ l: 2, t: 4, w: 20, h: 16.254 }} />;
const CloudNavIcon = () => <Placed src="cloud-nav.svg" box={{ l: 0.93, t: 4.34, w: 22.13, h: 15.32 }} />;

/** Concentric teal rings: the file's server location. */
function ServerRings() {
  return (
    <span className="relative block size-6 shrink-0" title="Server">
      {[20, 14, 8].map((s) => (
        <img
          key={s}
          alt=""
          src={A(`server-ring-${s}.svg`)}
          className="absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2"
          style={{ width: s, height: s }}
        />
      ))}
    </span>
  );
}

function ServerStack() {
  return (
    <span className="relative block size-7 shrink-0">
      {[4.67, 10.5, 16.33].map((t) => (
        <img key={t} alt="" src={A("server-stack.svg")} className="absolute max-w-none" style={{ left: 2.33, top: t, width: 23.333, height: 7 }} />
      ))}
    </span>
  );
}

function LearnIcon() {
  return (
    <span className="relative block size-6 shrink-0">
      <img alt="" src={A("learn-a.svg")} className="absolute max-w-none" style={{ left: 1.33, top: 3.62, width: 21.39, height: 7.82 }} />
      <img alt="" src={A("learn-b.svg")} className="absolute max-w-none" style={{ left: 6.24, top: 6.73, width: 11.96, height: 11.84 }} />
      <img alt="" src={A("learn-c.svg")} className="absolute max-w-none" style={{ left: 14, top: 18, width: 2.83, height: 2.83 }} />
    </span>
  );
}

/** Four boxes: one wide on top, three below. */
function TemplatesIcon() {
  const b = "absolute border border-[#0e416c]";
  return (
    <span className="relative block size-6 shrink-0">
      <span className={b} style={{ inset: "12.5% 8.33% 50% 8.33%" }} />
      <span className={b} style={{ inset: "54.17% 66.67% 12.5% 8.33%" }} />
      <span className={b} style={{ inset: "54.17% 37.5% 12.5% 37.5%" }} />
      <span className={b} style={{ inset: "54.17% 8.33% 12.5% 66.67%" }} />
    </span>
  );
}

function TileIcon() {
  const b = "absolute rounded-[1px] border border-[#0e416c]";
  return (
    <span className="relative block size-6 shrink-0">
      <span className={b} style={{ inset: "8.33% 54.17% 54.17% 8.33%" }} />
      <span className={b} style={{ inset: "8.33% 8.33% 54.17% 54.17%" }} />
      <span className={b} style={{ inset: "54.17% 54.17% 8.33% 8.33%" }} />
      <span className={b} style={{ inset: "54.17% 8.33% 8.33% 54.17%" }} />
    </span>
  );
}

function Badge({ n, style }: { n: number; style: CSSProperties }) {
  return (
    <span className="absolute flex size-[18px] items-center justify-center" style={style}>
      <img alt="" src={A("badge.svg")} className="absolute inset-0 size-full" />
      <span className="relative text-[13px] font-semibold leading-none text-white">{n}</span>
    </span>
  );
}

/* ============================================================== overlays */

/** Close an open overlay on Escape or on a pointer press outside `refs`. */
function useDismiss(open: boolean, close: () => void, refs: RefObject<HTMLElement>[]) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (refs.some((r) => r.current?.contains(e.target as Node))) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, refs]);
}

const OVERFLOW_ITEMS = ["Download a copy", "Rename", "Duplicate", "Details", "History", "Delete"];

/**
 * Vertical "⋮" button with the file actions menu. The menu is portalled to
 * <body> with fixed positioning so the card's overflow-hidden can't clip it.
 */
function OverflowButton({ label }: { label: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [refs] = useState(() => [btn, menu] as RefObject<HTMLElement>[]);
  const [close] = useState(() => () => setOpen(false));
  useDismiss(open, close, refs);

  useLayoutEffect(() => {
    if (!open || !btn.current) return;
    const place = () => {
      const r = btn.current!.getBoundingClientRect();
      const w = 220;
      const h = menu.current?.offsetHeight ?? 212;
      const left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8));
      const below = r.bottom + 4;
      const top = below + h > window.innerHeight - 8 ? Math.max(8, r.top - h - 4) : below;
      setPos({ top, left });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (open && pos) menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
  }, [open, pos]);

  const pick = () => {
    setOpen(false);
    btn.current?.focus();
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-label={`More actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className={`rounded hover:bg-[#f1f1f6] ${open ? "bg-[#dcedf9]" : ""}`}
      >
        <Img src="overflow.svg" />
      </button>
      {open &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            aria-label={`Actions for ${label}`}
            onKeyDown={(e) => {
              if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
              e.preventDefault();
              const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
              const i = items.indexOf(document.activeElement as HTMLElement);
              items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
            }}
            className="fixed z-50 flex w-[220px] flex-col rounded bg-white py-2 shadow-[0_2px_10px_rgba(54,53,69,0.25)]"
            style={{ ...FONT, top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
          >
            {OVERFLOW_ITEMS.map((item) => (
              <button
                key={item}
                type="button"
                role="menuitem"
                onClick={pick}
                className="flex h-8 items-center px-[14px] text-left text-[14px] text-black outline-none hover:bg-[#f1f1f6] focus-visible:bg-[#dcedf9]"
              >
                {item}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}

/* ---------------------------------------------- profile card (106:61221) */

function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [refs] = useState(() => [btn, card] as RefObject<HTMLElement>[]);
  const [close] = useState(() => () => setOpen(false));
  useDismiss(open, close, refs);
  const link = "flex h-[30px] w-full items-center justify-center text-[14px] font-[590] tracking-[0.021px] text-[#0063a3] hover:underline";

  return (
    <div className="relative">
      <button ref={btn} type="button" aria-label="Account" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Img src="profile.svg" className="size-10" />
      </button>
      {open && (
        <div
          ref={card}
          role="dialog"
          aria-label="Account"
          className="absolute right-0 top-[calc(100%+8px)] z-50 flex w-[220px] flex-col items-center gap-2 overflow-hidden rounded-[18px] bg-white py-6 shadow-[0_0_8px_rgba(54,53,69,0.3)]"
        >
          <img alt="" src={A("profile-pic.svg")} className="size-[60px]" />
          <div className="flex w-full flex-col items-center">
            <p className="flex h-6 items-center text-[14px] font-semibold text-[#464b52]">Salvatore Anthony Reda</p>
            <p className="flex h-6 items-center text-[12px] text-[#363545]">email@trimble.com</p>
            <p className="flex h-6 items-center text-[12px] text-[#363545]">Plan: SketchUp Studio</p>
          </div>
          <button type="button" className={link} onClick={close}>My Profile</button>
          <button type="button" className={link} onClick={close}>Delete Account</button>
          <button type="button" className={link} onClick={close}>Sign Out</button>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------- comments panel (106:61251) */

type Comment = {
  id: number;
  initials: string;
  ring: string;
  name: string;
  time: string;
  text: string;
  reactions?: boolean;
};

const LOREM = "Excepteur sint occaecat cupidatat non proident, sunt in quiccccc officia deserunt mollit.";

const SEED_COMMENTS: Comment[] = [
  { id: 1, initials: "MM", ring: "cm-avatar-mm.svg", name: "First Last", time: "9:00 AM Aug 23", text: LOREM },
  { id: 2, initials: "NM", ring: "cm-avatar-nm.svg", name: "First Last", time: "9:00 AM Aug 23", text: LOREM },
  { id: 3, initials: "GS", ring: "cm-avatar-gs.svg", name: "First Last", time: "9:00 AM Aug 23", text: LOREM, reactions: true },
];

function ThreadComment({ c }: { c: Comment }) {
  const [liked, setLiked] = useState(false);
  return (
    <li className="flex flex-col items-end gap-2 py-2 pl-1 pr-2">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-1">
          <span className="relative flex size-6 items-center justify-center">
            <img alt="" src={A(c.ring)} className="absolute inset-0 size-full" />
            <span className="relative text-[10px] font-[590] text-white">{c.initials}</span>
          </span>
          <span className="flex flex-col leading-normal">
            <span className="text-[12px] font-[590] capitalize text-[#363545]">{c.name}</span>
            <span className="text-[9px] font-[590] tracking-[0.27px] text-[#90939f]">{c.time}</span>
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="relative size-6" aria-hidden>
            <img alt="" src={A("cm-ring-20.svg")} className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2" />
            <img alt="" src={A("cm-ring-14.svg")} className="absolute left-1/2 top-1/2 size-[14px] -translate-x-1/2 -translate-y-1/2" />
            <img alt="" src={A("cm-ring-8.svg")} className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2" />
          </span>
          <button type="button" aria-label="Fly to comment location" className="rounded hover:bg-white">
            <Img src="cm-fly-to.svg" />
          </button>
          <button
            type="button"
            aria-label="Like"
            aria-pressed={liked}
            onClick={() => setLiked((l) => !l)}
            className={`relative size-6 rounded ${liked ? "bg-[#dcedf9]" : "hover:bg-white"}`}
          >
            <img alt="" src={A("cm-thumbs-up.svg")} className="absolute inset-[10.42%_8.03%]" />
          </button>
          <OverflowButton label={`comment by ${c.name}`} />
        </div>
      </div>
      <div className="flex w-[calc(100%-28px)] flex-col gap-2">
        <p className="text-[12px] leading-normal text-[#363545]">
          First_Last {c.text}
        </p>
        {c.reactions && (
          <div className="relative flex h-8 items-center gap-2">
            <span className="flex h-8 w-10 items-center justify-center rounded border border-[#cbcdd6] text-[20px]">😀</span>
            <span className="flex h-8 w-10 items-center justify-center rounded border border-[#cbcdd6] text-[20px]">👍</span>
            <span className="absolute left-[81px] top-[-7px] flex size-4 items-center justify-center">
              <img alt="" src={A("cm-badge.svg")} className="absolute inset-0 size-full" />
              <span className="relative text-[11px] font-semibold text-white">8</span>
            </span>
          </div>
        )}
      </div>
    </li>
  );
}

function CommentsPanel({ onClose, panelRef }: { onClose: () => void; panelRef: RefObject<HTMLDivElement> }) {
  const [comments, setComments] = useState(SEED_COMMENTS);
  const [draft, setDraft] = useState("");
  const [image, setImage] = useState(true);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => closeBtn.current?.focus({ preventScroll: true }), []);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    const now = new Date();
    const time = `${now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} ${now.toLocaleDateString([], { month: "short", day: "numeric" })}`;
    setComments((cs) => [...cs, { id: Date.now(), initials: "SR", ring: "cm-avatar-mm.svg", name: "You", time, text }]);
    setDraft("");
    setImage(false);
    requestAnimationFrame(() => list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" }));
  };

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Comments Thread"
      className="fixed right-4 top-4 z-50 flex max-h-[calc(100vh-32px)] w-[min(320px,calc(100vw-32px))] flex-col overflow-hidden rounded-lg bg-[#f1f1f6] shadow-[0_0_12px_rgba(54,53,69,0.35)]"
    >
      <div className="flex h-11 shrink-0 items-center justify-between bg-[#ebebeb] px-3">
        <h2 className="text-[16px] font-semibold text-[#004f83]">Comments Thread</h2>
        <button ref={closeBtn} type="button" aria-label="Close comments" onClick={onClose} className="rounded hover:bg-white">
          <Img src="cm-panel.svg" />
        </button>
      </div>

      <div ref={list} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
        <button type="button" onClick={onClose} className="flex h-11 shrink-0 items-center gap-1 text-[13px] font-[590] text-[#0e416c]">
          <Img src="cm-back.svg" />
          Back
        </button>
        <img alt="Model view the thread is pinned to" src={A("cm-shot.png")} className="h-[167px] w-full shrink-0 object-cover" />
        <ul className="flex flex-col">
          {comments.map((c) => (
            <ThreadComment key={c.id} c={c} />
          ))}
        </ul>

        <div className="flex shrink-0 flex-col gap-2 overflow-hidden rounded-xl bg-white">
          {image && (
            <div className="relative flex h-[167px] items-start justify-end px-2 py-2.5">
              <img alt="Attached model snapshot" src={A("cm-input-image.png")} className="absolute inset-0 size-full object-cover" />
              <button type="button" aria-label="Remove image" onClick={() => setImage(false)} className="relative">
                <Img src="cm-delete.svg" />
              </button>
            </div>
          )}
          <div className="flex items-start gap-1 px-3 pt-2">
            <textarea
              ref={input}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder="Your Comment Goes Here"
              aria-label="Your comment"
              className="min-h-[18px] flex-1 resize-none bg-transparent text-[12px] text-[#363545] outline-none placeholder:text-[#cbcdd6]"
            />
            {draft && (
              <button type="button" aria-label="Clear comment" onClick={() => setDraft("")}>
                <img alt="" src={A("cm-clear.svg")} style={{ width: 13, height: 12 }} />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between px-3 pb-1">
            <div className="flex h-8 items-center gap-2">
              <button type="button" aria-label="Attach" onClick={() => setImage(true)}>
                <Img src="cm-add.svg" />
              </button>
              <button type="button" aria-label="Add emoji" onClick={() => setDraft((d) => d + "😀")}>
                <Img src="cm-smiley.svg" />
              </button>
            </div>
            <button type="button" aria-label="Post comment" disabled={!draft.trim()} onClick={send} className="disabled:opacity-50">
              <Img src="cm-send.svg" />
            </button>
          </div>
        </div>
      </div>

      <img alt="" src={A("cm-handle.svg")} className="h-6 w-full shrink-0" />
    </div>
  );
}

/* ================================================================ sidebar */

type NavItem = {
  id: string;
  label: string;
  icon: ReactNode;
  activeIcon?: ReactNode;
  href?: string;
  /** Red count bubble after the label (Figma 106:61822, "Whats New"). */
  badge?: number;
};

const NAV: { heading: string; items: NavItem[] }[] = [
  {
    heading: "FILES",
    items: [
      { id: "recent", label: "Recent", icon: <Img src="home.svg" />, activeIcon: <Img src="home-active.png" /> },
      { id: "projects", label: "Projects", icon: <CloudNavIcon />, activeIcon: <Img src="projects-active.png" /> },
      { id: "templates", label: "Templates", icon: <TemplatesIcon />, activeIcon: <Img src="templates-active.png" /> },
      { id: "labs", label: "Labs", icon: <Img src="labs.svg" />, href: LABS_URL },
    ],
  },
  {
    heading: "MORE",
    items: [
      { id: "whats-new", label: "Whats New", icon: <Img src="whats-new.svg" />, activeIcon: <Img src="whats-new-active.png" />, badge: 1 },
      { id: "learn", label: "Learn", icon: <LearnIcon />, href: LEARN_URL },
      { id: "feedback", label: "Feedback", icon: <Img src="feedback.svg" /> },
      { id: "preferences", label: "Settings", icon: <Img src="settings.svg" /> },
    ],
  },
  {
    heading: "STARRED",
    items: [
      { id: "file-01", label: "File Name 01", icon: <Img src="document.svg" /> },
      { id: "project-01", label: "Project 01", icon: <Img src="connect-project.svg" /> },
    ],
  },
];

const LICENSING: NavItem = { id: "licensing", label: "Licensing", icon: <Img src="licensing.svg" /> };

function NavRow({
  item,
  active,
  onSelect,
  gap = "gap-2",
}: {
  item: NavItem;
  active: boolean;
  onSelect: (id: string) => void;
  gap?: string;
}) {
  const cls = `flex h-8 w-[150px] shrink-0 items-center ${gap} text-left transition-colors ${
    active ? "bg-[#dcedf9]" : "hover:bg-[#f1f1f6]"
  }`;
  const inner = (
    <>
      <span className={`h-8 w-1 shrink-0 ${active ? "bg-[#0e416c]" : ""}`} />
      {active && item.activeIcon ? item.activeIcon : item.icon}
      <span className="text-[11px] font-bold text-[#0063a3]">
        {item.label}
        {item.href && <span className="sr-only"> (opens in a new tab)</span>}
        {item.badge ? <span className="sr-only">, {item.badge} new</span> : null}
      </span>
      {item.badge ? (
        <span
          aria-hidden
          className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[#ff0404] text-[13px] font-semibold leading-none text-white"
        >
          {item.badge}
        </span>
      ) : null}
    </>
  );
  if (item.href) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={() => onSelect(item.id)} aria-current={active ? "page" : undefined} className={cls}>
      {inner}
    </button>
  );
}

function Sidebar({ active, onSelect }: { active: string; onSelect: (id: string) => void }) {
  return (
    <nav
      aria-label="Primary"
      className="relative flex shrink-0 gap-6 overflow-x-auto border-b border-[#cbcdd6] md:w-[151px] md:flex-col md:overflow-visible md:border-b-0 md:border-r md:pt-8"
    >
      {NAV.map((group) => (
        <div key={group.heading} className="flex gap-3 md:flex-col">
          <div className="hidden h-8 w-[150px] items-center border-t border-[#cbcdd6] pl-3 text-[12px] font-[590] text-[#0063a3] md:flex">
            {group.heading}
          </div>
          {group.items.map((item) => (
            <NavRow key={item.id} item={item} active={active === item.id} onSelect={onSelect} />
          ))}
        </div>
      ))}
      <NavRow item={LICENSING} active={active === LICENSING.id} onSelect={onSelect} gap="gap-3" />
    </nav>
  );
}

/* ================================================================= header */

function HeaderMain({ onHome }: { onHome: () => void }) {
  const [comments, setComments] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [refs] = useState(() => [btn, panel] as RefObject<HTMLElement>[]);
  const [close] = useState(() => () => setComments(false));
  useDismiss(comments, close, refs);
  const closeAndFocus = () => {
    setComments(false);
    btn.current?.focus();
  };
  return (
    <header className="flex w-full items-start justify-between gap-4">
      <button type="button" onClick={onHome} className="flex h-[41px] items-center gap-2" aria-label="SketchUp home">
        <img alt="" src={A("logo-mark.svg")} style={{ width: 23.66, height: 25.735 }} />
        <img alt="SketchUp" src={A("logo-word.svg")} style={{ width: 97.785, height: 21.216 }} />
      </button>
      <div className="flex items-start gap-[45px]">
        <button
          ref={btn}
          type="button"
          aria-label="Comments, 4 unread"
          aria-haspopup="dialog"
          aria-expanded={comments}
          onClick={() => setComments((o) => !o)}
          className={`relative h-[41px] w-[37px] rounded ${comments ? "bg-[#dcedf9]" : ""}`}
        >
          <span className="absolute left-0 top-[9px] size-8">
            <img alt="" src={A("chat-a.svg")} className="absolute" style={{ left: 10.69, top: 13.36, width: 18.7, height: 14.69 }} />
            <img alt="" src={A("chat-b.svg")} className="absolute -scale-x-100" style={{ left: 2.67, top: 4.01, width: 18.7, height: 14.69 }} />
          </span>
          <Badge n={4} style={{ left: 18.5, top: 0 }} />
        </button>
        <ProfileMenu />
      </div>
      {comments && <CommentsPanel onClose={closeAndFocus} panelRef={panel} />}
    </header>
  );
}

function HeaderCta() {
  const label = "text-[16px] font-[590] text-[#0e416c]";
  const file = useRef<HTMLInputElement>(null);
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <div className="flex min-h-[41px] w-full flex-wrap items-center gap-x-6 gap-y-2">
      <a href={NEW_MODEL_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:opacity-80">
        <span className="flex items-center gap-1">
          <Img src="add.svg" />
          <span className={`${label} text-left`}>Create New Model</span>
          <span className="sr-only"> (opens SketchUp for Web in a new tab)</span>
        </span>
        <Img src="chevron-down.svg" />
      </a>
      <button type="button" onClick={() => file.current?.click()} className="flex items-center gap-3 hover:opacity-80 md:w-[162px]">
        <Img src="folder.svg" />
        <span className={label}>Open From</span>
      </button>
      <input
        ref={file}
        type="file"
        accept=".skp,.skb,.layout,.dwg,.dxf,.3ds,.dae,.obj,.stl,.ifc,.kmz"
        className="hidden"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) setOpened(f.name);
          e.target.value = "";
        }}
      />
      <a href={LEARN_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:opacity-80">
        <LearnIcon />
        <span className={label}>Learn</span>
        <span className="sr-only"> (opens SketchUp on YouTube in a new tab)</span>
      </a>
      <p role="status" className="basis-full text-[12px] text-[#6a6e79] empty:hidden">
        {opened && (
          <>
            Selected <span className="font-[590] text-[#363545]">{opened}</span>. Opening files isn't wired up in this prototype.
          </>
        )}
      </p>
    </div>
  );
}

/* ====================================================== Trimble Assistant */

const SUGGESTIONS = [
  "Create any geometry Model",
  "Restyle, rearrange Edit",
  "Create tags and Organize",
  "Websites and Document",
];

function TrimbleAssistant() {
  const [prompt, setPrompt] = useState("");
  const [chips, setChips] = useState(SUGGESTIONS);
  const [note, setNote] = useState("");

  /**
   * Hand the prompt to Trimble Assistant. The prompt goes in the URL (?q=) and
   * is also copied to the clipboard so it can be pasted if the site ignores
   * the query parameter.
   */
  const send = () => {
    const text = prompt.trim();
    if (!text) return;
    const url = `${ASSISTANT_URL}?q=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    navigator.clipboard?.writeText(text).then(
      () => setNote("Prompt copied to your clipboard and sent to Trimble Assistant."),
      () => setNote("Sent to Trimble Assistant."),
    );
    setPrompt("");
  };

  return (
    <section
      aria-label="Trimble Assistant"
      className="flex min-h-[234px] w-full flex-col rounded-2xl border border-[#cbcdd6] py-3 pl-3 pr-3 md:pr-6"
    >
      <div className="flex items-center gap-0.5 pb-3">
        <Img src="ai-assistant.svg" />
        <div className="flex flex-1 flex-wrap items-center gap-x-6 text-[#5e6366]">
          <h2 className="text-[20px] font-bold md:w-[203px]">Lets Get Building</h2>
          <span className="text-[16px] font-[590]">Try Asking</span>
        </div>
      </div>

      <div className="flex flex-1 flex-wrap gap-3 lg:flex-nowrap">
        <div className="flex min-w-0 flex-1 basis-[280px] flex-col gap-3 rounded-2xl border-[0.5px] border-[#6b6e78] bg-white p-3 focus-within:border-[#0063a3]">
          <textarea
            id="assistant-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="What do you want to build"
            aria-label="What do you want to build"
            rows={2}
            className="w-full resize-none bg-transparent text-[14px] leading-[21px] tracking-[0.021px] text-[#363545] outline-none placeholder:text-[#6a7282]"
          />
          <div className="flex h-[59px] items-end justify-between">
            <button type="button" className="flex h-6 items-center gap-1 rounded bg-[#cbcdd6] px-1.5 text-[11px] font-semibold text-[#363545]">
              gpt-5.2
              <Img src="expand-more.svg" className="size-3" />
            </button>
            <button type="button" aria-label="Send to Trimble Assistant (opens in a new tab)" disabled={!prompt.trim()} onClick={send} className="disabled:opacity-60">
              <Img src="paper-plane.svg" className="size-[18px]" />
            </button>
          </div>
        </div>

        <ul className="flex w-full flex-col items-start gap-3 lg:w-[427px] lg:shrink-0">
          {chips.map((chip) => (
            <li key={chip} className="flex items-center gap-1 rounded-lg bg-[#f1f1f6] px-1.5 py-1 text-[11px] text-[#0e416c]">
              <button type="button" onClick={() => setPrompt(chip)} className="hover:underline">
                {chip}
              </button>
              <button type="button" aria-label={`Dismiss “${chip}”`} onClick={() => setChips((c) => c.filter((x) => x !== chip))}>
                <Img src="chip-close.svg" className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p role="status" className="pt-2 text-[12px] text-[#6a6e79] empty:hidden">{note}</p>
    </section>
  );
}

/* ============================================================ tile cards */

type Layer = { src: string; l: number; t: number; w: number; h: number };
type FileCard = { id: string; title: string; layers: Layer[]; rich?: boolean };

const RECENT: FileCard[] = [
  { id: "r1", title: "File Name", rich: true, layers: [{ src: "card-1.png", l: -8.77, t: -5.65, w: 277.545, h: 191.299 }] },
  { id: "r2", title: "File Name", layers: [{ src: "card-2.png", l: -76.67, t: -52.45, w: 413.35, h: 284.904 }] },
  { id: "r3", title: "File Name", layers: [{ src: "card-3.png", l: -80.31, t: -0.79, w: 404.261, h: 227.452 }] },
  {
    id: "r4",
    title: "Layout Files",
    layers: [
      { src: "card-4a.png", l: -15.07, t: -9.01, w: 290.133, h: 225.015 },
      { src: "card-4b.png", l: -12.58, t: -10.55, w: 285.157, h: 201.106 },
    ],
  },
];

const SHARED_CARDS: FileCard[] = [
  { id: "s1", title: "File Name", layers: [{ src: "card-5.png", l: -30.84, t: -1.94, w: 332.98, h: 187.347 }] },
  { id: "s2", title: "File Name", layers: [{ src: "card-6.png", l: 9.12, t: 30.66, w: 240.88, h: 118.683 }] },
  { id: "s3", title: "File Name", layers: [{ src: "card-7.png", l: -14.4, t: -0.86, w: 320.333, h: 181.973 }] },
  { id: "s4", title: "File Name", layers: [{ src: "card-8.png", l: -29.47, t: 1.43, w: 322.35, h: 183.119 }] },
];

function MetaRow({ children, icon }: { children: ReactNode; icon: ReactNode }) {
  return (
    <div className="flex items-center justify-between text-[12px] text-[#363545]">
      {children}
      {icon}
    </div>
  );
}

function Card({ card, selected, onToggle }: { card: FileCard; selected: boolean; onToggle: () => void }) {
  return (
    <article
      className={`relative flex w-[260px] shrink-0 flex-col overflow-hidden rounded-xl bg-white shadow-[-2px_4px_8px_0_rgba(0,0,0,0.25)] transition-shadow hover:shadow-[-2px_6px_14px_0_rgba(0,0,0,0.3)] ${
        selected ? "ring-2 ring-[#0063a3]" : ""
      }`}
    >
      <div className="relative h-[180px] w-[260px] overflow-hidden bg-[#bfc0c6]">
        {card.layers.map((l) => (
          <img key={l.src} alt="" src={A(l.src)} className="absolute max-w-none object-cover" style={{ left: l.l, top: l.t, width: l.w, height: l.h }} />
        ))}
      </div>

      {card.rich ? (
        <div className="flex flex-col gap-1 px-3 pb-3 pt-2">
          <MetaRow icon={<SharedIcon />}>
            <h3 className="text-[16px] font-[590]">{card.title}</h3>
          </MetaRow>
          <MetaRow icon={<CloudIcon />}>
            <span>Modified: MM/DA/YR 00:00</span>
          </MetaRow>
          <MetaRow icon={<OverflowButton label={card.title} />}>
            <span className="flex flex-col gap-1">
              <span>Shared &gt; Project name is long</span>
              <span className="text-[11px] text-[#5e6366]">v.00 / 000KB</span>
            </span>
          </MetaRow>
        </div>
      ) : (
        <div className="flex flex-col px-3 pb-3 pt-1">
          <h3 className="flex h-8 items-center text-[16px] font-[590] text-[#363545]">{card.title}</h3>
          <MetaRow icon={<CloudIcon />}>
            <span className="flex h-8 items-center">Last modified: 05-19-26</span>
          </MetaRow>
          <MetaRow icon={<OverflowButton label={card.title} />}>
            <span className="flex h-8 items-center">1MB</span>
          </MetaRow>
        </div>
      )}

      <button
        type="button"
        role="checkbox"
        aria-checked={selected}
        aria-label={`Select ${card.title}`}
        onClick={onToggle}
        className={`absolute left-[225px] top-2 size-6 rounded-full p-[2px] ${selected ? "bg-[#0063a3]" : ""}`}
      >
        <img alt="" src={A("check.svg")} className="size-full" />
      </button>
    </article>
  );
}

function SectionHeader({
  title,
  open,
  onToggle,
  controls,
  tools,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  controls: string;
  tools?: ReactNode;
}) {
  return (
    <div className="flex min-h-9 flex-wrap items-center gap-4">
      <button type="button" aria-expanded={open} aria-controls={controls} onClick={onToggle} className="flex flex-1 items-center gap-4 text-left">
        <img alt="" src={A("chevron-section.svg")} className={`size-6 transition-transform ${open ? "" : "rotate-180"}`} />
        <h2 className="text-[18px] font-[590] text-[#0063a3]">{title}</h2>
      </button>
      {tools}
    </div>
  );
}

function CardSection({
  title,
  cards,
  tools,
  selected,
  onToggle,
}: {
  title: string;
  cards: FileCard[];
  tools?: ReactNode;
  selected: Set<string>;
  onToggle: (id: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const id = `section-${title.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <section className="flex flex-col gap-6">
      <SectionHeader title={title} open={open} onToggle={() => setOpen((o) => !o)} controls={id} tools={tools} />
      {open && (
        <div id={id} className="flex flex-wrap items-center gap-4">
          {cards.map((c) => (
            <Card key={c.id} card={c} selected={selected.has(c.id)} onToggle={() => onToggle(c.id)} />
          ))}
        </div>
      )}
    </section>
  );
}

/* ============================================================ list rows */

type StatusIcon = "rings" | "shared";
type StorageIcon = "local-folder" | "local-app" | "cloud" | "cloud-download" | "cloud-upload" | "project";

type ListItem = {
  id: string;
  name: string;
  badge?: string;
  location: string[];
  status: StatusIcon;
  storage: StorageIcon;
  onOpen?: () => void;
  /** Shared With Me rows (Figma 106:62051): sharer avatar before the location, deck thumbnail. */
  sharedBy?: boolean;
};

/** Sharer avatar: 18px circular portrait inside a 22px slot (Figma "Maria Lopez"). */
function SharerAvatar() {
  return (
    <span className="flex size-[22px] shrink-0 items-center justify-center" aria-hidden>
      <span className="relative size-[18px] overflow-hidden rounded-full bg-[#d9d9d9]">
        <img alt="" src={A("avatar-face.svg")} className="absolute left-0 top-0 h-[101%] w-[97.3%] max-w-none" />
      </span>
    </span>
  );
}

const STORAGE_ICON: Record<StorageIcon, () => ReactNode> = {
  "local-folder": () => <LocalFolderIcon />,
  "local-app": () => <Img src="local-app.svg" />,
  cloud: () => <CloudIcon />,
  "cloud-download": () => <CloudDownloadIcon />,
  "cloud-upload": () => <CloudUploadIcon />,
  project: () => <Img src="project-book.svg" />,
};

const STORAGE_LABEL: Record<StorageIcon, string> = {
  "local-folder": "Saved in a local folder",
  "local-app": "Saved in the local app",
  cloud: "Saved to Trimble Connect",
  "cloud-download": "Download from Trimble Connect",
  "cloud-upload": "Upload to Trimble Connect",
  project: "Trimble Connect project",
};

function ListHeader({ middle = "Shared By" }: { middle?: string }) {
  return (
    <div className="flex items-end gap-6 border-b border-[#cbcdd6] pb-2 text-[12px] font-medium text-[#363545]">
      <span className="flex-1 sm:w-[325px] sm:flex-none">Files</span>
      <span className="hidden flex-1 sm:block">{middle}</span>
      <span className="ml-auto w-[96px] shrink-0 text-right sm:ml-0">Server</span>
    </div>
  );
}

function ListRow({ item }: { item: ListItem }) {
  const name = (
    <span className="flex min-w-0 flex-col items-start gap-1">
      <span className="text-[12px] font-[590] leading-[18px] tracking-[0.15px] text-[#363545]">{item.name}</span>
      {item.badge && (
        <span className="flex h-4 items-center rounded-lg bg-[#dcedf9] px-2 text-[10px] font-semibold leading-[14px] text-[#0063a3]">
          {item.badge}
        </span>
      )}
    </span>
  );
  const thumb = item.sharedBy ? "deck-thumb.svg" : "list-thumb.svg";
  return (
    <li className="flex items-center gap-6 border-b border-[#cbcdd6] py-2">
      {item.onOpen ? (
        <button type="button" onClick={item.onOpen} className="group flex min-w-0 flex-1 items-center gap-3 text-left sm:w-[325px] sm:flex-none">
          <Img src={thumb} className="size-[58px] rounded-[3px]" />
          <span className="min-w-0 group-hover:underline">{name}</span>
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3 sm:w-[325px] sm:flex-none">
          <Img src={thumb} className="size-[58px] rounded-[3px]" />
          {name}
        </div>
      )}
      <div className="hidden min-w-0 flex-1 items-center gap-2 text-[10px] leading-[13px] text-[#363545] sm:flex">
        {item.sharedBy && <SharerAvatar />}
        <div className="min-w-0">
          {item.location.map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <span title={item.status === "shared" ? "Shared with others" : "Server location"}>
          {item.status === "shared" ? <SharedIcon /> : <ServerRings />}
        </span>
        <span title={STORAGE_LABEL[item.storage]} aria-label={STORAGE_LABEL[item.storage]} role="img">
          {STORAGE_ICON[item.storage]()}
        </span>
        <OverflowButton label={item.name} />
      </div>
    </li>
  );
}

function FileList({ items, middle }: { items: ListItem[]; middle?: string }) {
  return (
    <div className="flex flex-col">
      <ListHeader middle={middle} />
      <ul className="flex flex-col">
        {items.map((it) => (
          <ListRow key={it.id} item={it} />
        ))}
      </ul>
    </div>
  );
}

const PROJECT_PATH = ["Projects >", "This Old House"];
const SHARED_PATH = ["Shared >", "General Access Link"];

const MY_FILES: ListItem[] = [
  { id: "m1", name: "Sandbox File.skp", location: PROJECT_PATH, status: "rings", storage: "local-folder" },
  { id: "m2", name: "Local App File.skp", location: PROJECT_PATH, status: "rings", storage: "local-app" },
  { id: "m3", name: "My File on Trimble Connect.skp", location: PROJECT_PATH, status: "rings", storage: "cloud" },
  { id: "m4", name: "My Shared File on Trimble Connect.skp", location: SHARED_PATH, status: "shared", storage: "cloud-download" },
  { id: "m5", name: "File shared with me_Comment Access.skp", badge: "Comment", location: SHARED_PATH, status: "shared", storage: "cloud" },
  { id: "m6", name: "File shared with me_View Scenes Access.skp", badge: "View Scenes", location: SHARED_PATH, status: "shared", storage: "cloud" },
  { id: "m7", name: "File shared with me_Edit Access.skp", badge: "Edit", location: SHARED_PATH, status: "shared", storage: "cloud-upload" },
  { id: "m8", name: "Link Shared File_View Model Access.skp", badge: "View", location: SHARED_PATH, status: "shared", storage: "cloud" },
  { id: "m9", name: "Link Shared File_View Scenes Access.skp", badge: "View Scenes", location: SHARED_PATH, status: "shared", storage: "cloud" },
];

const SHARED_WITH_ME_PATH = ["Shared >", "Public Access Link"];

/** Shared With Me tab rows (Figma 106:62051). */
const SHARED_WITH_ME: ListItem[] = (
  [
    ["w1", "Shared File on Trimble Connect.skp", "Can edit", "cloud-download"],
    ["w2", "Private Shared File_Comment Access.skp", "Comment", "cloud"],
    ["w3", "Private Shared File_View Scenes Access.skp", "View", "cloud"],
    ["w4", "Private Shared File_Edit Access.skp", "Can edit", "cloud-upload"],
    ["w5", "Link Shared File_View Model Access.skp", "View", "cloud"],
    ["w6", "Link Shared File_View Scenes Access.skp", "Can edit", "cloud"],
  ] as const
).map(([id, name, badge, storage]) => ({
  id,
  name,
  badge,
  location: SHARED_WITH_ME_PATH,
  status: "rings",
  storage,
  sharedBy: true,
}));

type Project = { slug: string; name: string; region: string };

const PROJECTS: Project[] = [
  { slug: "my-project", name: "My Project on Trimble Connect", region: "North America" },
  { slug: "riverside-office", name: "Riverside Office", region: "Europe" },
  { slug: "personal-models", name: "Personal Models", region: "Asia" },
  { slug: "maple-street", name: "Maple Street Renovation", region: "United Kingdom" },
];

function folderFiles(project: Project): ListItem[] {
  const path = ["Projects >", project.name];
  return [
    { id: "f1", name: "Random File.skp", location: path, status: "rings", storage: "cloud" },
    { id: "f2", name: "Another File.skp", location: path, status: "rings", storage: "cloud" },
    { id: "f3", name: "My File on Trimble Connect.skp", location: path, status: "rings", storage: "cloud" },
    { id: "f4", name: "Shared file Trimble Connect.skp", location: path, status: "shared", storage: "cloud" },
    { id: "f5", name: "House project.skp", location: path, status: "rings", storage: "cloud" },
    { id: "f6", name: "The Matrix.skp", location: path, status: "rings", storage: "cloud-download" },
  ];
}

/* ============================================================ view: recent */

function ViewToggle({ layout, onChange }: { layout: "grid" | "list"; onChange: (l: "grid" | "list") => void }) {
  const btn = (on: boolean) => `rounded p-0.5 ${on ? "bg-[#dcedf9]" : "hover:bg-[#f1f1f6]"}`;
  return (
    <div className="flex items-center gap-2" role="group" aria-label="Layout">
      <button type="button" aria-label="Sort">
        <Img src="sort.svg" />
      </button>
      <button type="button" aria-label="List view" aria-pressed={layout === "list"} onClick={() => onChange("list")} className={btn(layout === "list")}>
        <Img src="list-view.svg" />
      </button>
      <button type="button" aria-label="Tile view" aria-pressed={layout === "grid"} onClick={() => onChange("grid")} className={btn(layout === "grid")}>
        <TileIcon />
      </button>
    </div>
  );
}

function RecentView({ layout, onLayout }: { layout: "grid" | "list"; onLayout: (l: "grid" | "list") => void }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [listOpen, setListOpen] = useState(true);
  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const tools = (
    <div className="flex items-center gap-4">
      <button type="button" className="px-2 text-[14px] tracking-[-0.43px] text-[#585c65] hover:text-[#363545]">
        Recently Modified
      </button>
      <ViewToggle layout={layout} onChange={onLayout} />
    </div>
  );

  if (layout === "list") {
    return (
      <section className="flex max-w-[1029px] flex-col gap-2">
        <SectionHeader title="My Files" open={listOpen} onToggle={() => setListOpen((o) => !o)} controls="my-files-list" tools={tools} />
        {listOpen && (
          <div id="my-files-list">
            <FileList items={MY_FILES} />
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="flex max-w-[1088px] flex-col gap-6">
      <CardSection title="Recent Files" cards={RECENT} tools={tools} selected={selected} onToggle={toggle} />
      <CardSection title="Shared With Me" cards={SHARED_CARDS} selected={selected} onToggle={toggle} />
    </div>
  );
}

/* ========================================================== view: projects */

function ProjectsToolbar({ crumbs }: { crumbs: { label: string; onClick?: () => void }[] }) {
  const box = "flex size-8 items-center justify-center rounded-[2px] border border-[#0063a3] hover:bg-[#dcedf9]";
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-[5px]">
        <ServerStack />
        <Img src="chevron-right.svg" />
        <ol className="flex flex-wrap items-center gap-1 text-[14px] font-[590] text-[#363545]">
          {crumbs.map((c, i) => (
            <li key={c.label} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden>&gt;</span>}
              {c.onClick ? (
                <button type="button" onClick={c.onClick} className="hover:text-[#0063a3] hover:underline">
                  {c.label}
                </button>
              ) : (
                <span aria-current="page">{c.label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <div className="flex items-center gap-12">
        <div className="flex items-center gap-3">
          <button type="button" className="h-8 rounded-[2px] border border-[#0063a3] px-2 text-[12px] font-[590] tracking-[0.15px] text-[#0063a3] hover:bg-[#dcedf9]">
            Create Project
          </button>
          <button type="button" aria-label="More create options" className={box}>
            <Img src="chevron-down.svg" />
          </button>
          <button type="button" aria-label="New folder" className={box}>
            <Img src="add-folder.svg" />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Sort">
            <Img src="sort.svg" />
          </button>
          <button type="button" aria-label="Tile view">
            <TileIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

function ProjectsView({
  tab,
  project,
  go,
}: {
  tab: "projects" | "shared";
  project: string | null;
  go: (r: Route) => void;
}) {
  const open = PROJECTS.find((p) => p.slug === project) ?? null;
  const tabBtn = (id: "projects" | "shared", label: string) => {
    const on = tab === id;
    return (
      <button
        type="button"
        role="tab"
        aria-selected={on}
        onClick={() => go({ view: "projects", tab: id, project: null })}
        className={`border-b-2 px-0.5 text-[16px] font-[590] text-[#0063a3] ${
          on ? "border-[#009ad9] bg-[#dcedf9]" : "border-transparent hover:border-[#cbcdd6]"
        }`}
      >
        {label}
      </button>
    );
  };

  const toProjects = () => go({ view: "projects", tab: "projects", project: null });

  let crumbs: { label: string; onClick?: () => void }[] = [];
  let body: ReactNode;
  if (tab === "shared") {
    body = <FileList items={SHARED_WITH_ME} />;
  } else if (open) {
    crumbs = [{ label: "Project", onClick: toProjects }, { label: open.name }];
    body = <FileList items={folderFiles(open)} />;
  } else {
    body = (
      <FileList
        items={PROJECTS.map((p) => ({
          id: p.slug,
          name: p.name,
          location: [p.region],
          status: "rings",
          storage: "project",
          onOpen: () => go({ view: "projects", tab: "projects", project: p.slug }),
        }))}
      />
    );
  }

  return (
    <div className="flex max-w-[1056px] flex-col gap-3">
      <div role="tablist" aria-label="Project files" className="flex items-center gap-8 py-1.5">
        {tabBtn("projects", "Projects")}
        {tabBtn("shared", "Shared With Me")}
      </div>
      <ProjectsToolbar crumbs={crumbs} />
      <div className="pt-1">{body}</div>
    </div>
  );
}

/* ========================================================= view: templates */

type Template = { name: string; units: string; img: string };

const TEMPLATES: Template[] = [
  { name: "Simple", units: "Inches", img: "tpl-simple.png" },
  { name: "Simple", units: "Meters", img: "tpl-simple.png" },
  { name: "Visualization", units: "Inches", img: "tpl-visualization.png" },
  { name: "Visualization", units: "Millimeters", img: "tpl-visualization.png" },
  { name: "Architectural", units: "Inches", img: "tpl-architectural.png" },
  { name: "Architectural", units: "Millimeters", img: "tpl-architectural.png" },
  { name: "Architectural", units: "Centimeters", img: "tpl-architectural.png" },
  { name: "Architectural", units: "Meters", img: "tpl-architectural.png" },
  { name: "Plan View", units: "Inches", img: "tpl-plan.png" },
  { name: "Plan View", units: "Millimeters", img: "tpl-plan.png" },
  { name: "Plan View", units: "Meters", img: "tpl-plan.png" },
  { name: "Urban Planning", units: "Feet", img: "tpl-urban.png" },
  { name: "Urban Planning", units: "Meters", img: "tpl-urban.png" },
  { name: "Landscape", units: "Inches", img: "tpl-landscape.png" },
  { name: "Landscape", units: "Meters", img: "tpl-landscape.png" },
  { name: "Woodworking", units: "Inches", img: "tpl-woodworking.png" },
  { name: "Woodworking", units: "Millimeters", img: "tpl-woodworking.png" },
  { name: "Interiors", units: "Inches", img: "tpl-interiors.png" },
  { name: "Interiors", units: "Millimeters", img: "tpl-interiors.png" },
  { name: "3D Printing", units: "Inches", img: "tpl-3dprint.png" },
  { name: "3D Printing", units: "Millimeters", img: "tpl-3dprint.png" },
];

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 22" width="21" height="19" aria-hidden="true">
      <path
        d="M12 21s-8.5-5.3-10.6-10.2C-.2 6.9 2.4 2 6.7 2c2.3 0 4 1.3 5.3 3.1C13.3 3.3 15 2 17.3 2c4.3 0 6.9 4.9 5.3 8.8C20.5 15.7 12 21 12 21z"
        fill={filled ? "#363545" : "none"}
        stroke="#363545"
        strokeWidth={filled ? 0 : 1.6}
      />
    </svg>
  );
}

function TemplatesView() {
  const [favorite, setFavorite] = useState("Simple — Inches");
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <ul className="grid max-w-[1085px] grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-3 gap-y-6">
      {TEMPLATES.map((t) => {
        const key = `${t.name} — ${t.units}`;
        const fav = favorite === key;
        const on = chosen === key;
        return (
          <li key={key} className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => setChosen(key)}
              aria-pressed={on}
              aria-label={`Start a model from ${t.name}, ${t.units}`}
              className={`relative block w-full overflow-visible outline-offset-2 ${on ? "outline outline-2 outline-[#0063a3]" : ""}`}
            >
              <img alt="" src={A(t.img)} className="block aspect-[170/134] w-full object-cover" />
            </button>
            <button
              type="button"
              onClick={() => setFavorite(fav ? "" : key)}
              aria-pressed={fav}
              aria-label={fav ? `Remove ${key} as default template` : `Make ${key} the default template`}
              className={`-mt-3 flex items-center justify-center rounded-full bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.02)] ${
                fav ? "size-[39px] -mt-5" : "size-6 opacity-90 hover:opacity-100"
              }`}
            >
              {fav ? <Heart filled /> : <span className="sr-only">Favorite</span>}
            </button>
            <span className={`text-center text-[16px] font-[590] text-[#363545] ${fav ? "mt-1" : "mt-3"}`}>{t.name}</span>
            <span className="mt-1 text-center text-[14px] text-[#90939f]">{t.units}</span>
          </li>
        );
      })}
    </ul>
  );
}

/* ========================================================= view: what's new */

type NewsCard = { eyebrow: string; title: string; detail: string; img?: string; caption: string };

const NEWS: NewsCard[] = [
  {
    eyebrow: "Try Something New",
    title: "CTA, recommended character limit = 44",
    detail: "Description, recommended character limit = 70",
    img: "wn-1.png",
    caption: "Create design decisions faster with easy-to-use generative.",
  },
  {
    eyebrow: "Lets do It!",
    title: "Get Started",
    detail: "Now",
    img: "wn-2.png",
    caption: "With a quick, interactive tutorial that is sure to help jumpstart your SketchUp adventures.",
  },
  {
    eyebrow: "Lets do It!",
    title: "Get Started",
    detail: "Now",
    img: "wn-3.png",
    caption: "Be sure to check out the learn tab for more great content!",
  },
  {
    eyebrow: "Try Something new",
    title: "Newest Features",
    detail: "Learn More",
    img: "wn-4.png",
    caption: "Achieve real-time renderings with photoreal materials and environments.",
  },
  {
    eyebrow: "We need your help",
    title: "Share Your Feedback",
    detail: "Take the Survey",
    img: "wn-5.png",
    caption: "Tell us about your experience with Scan-to-Design, and what more you'd like to do with your scans.",
  },
  {
    eyebrow: "Tagline recommended character limit = 40",
    title: "CTA, recommended character limit = 44",
    detail: "Description, recommended character limit = 70",
    caption: "Empty card slot",
  },
];

function WhatsNewView() {
  return (
    <ul className="grid max-w-[1157px] grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
      {NEWS.map((n, i) => (
        <li key={i} className="flex flex-col gap-3 pt-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[12px] font-[590] text-[#90939f]">{n.eyebrow}</span>
            <span className="text-[16px] font-[590] text-[#363545]">{n.title}</span>
            <span className="text-[16px] font-medium text-[#90939f]">{n.detail}</span>
          </div>
          {n.img ? (
            <button type="button" className="block overflow-hidden rounded-xl transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0063a3]">
              <img alt={n.caption} src={A(n.img)} className="block aspect-[375/270] w-full object-cover" />
            </button>
          ) : (
            <div className="aspect-[375/270] w-full rounded-xl bg-[#d9d9d9]" aria-label={n.caption} />
          )}
        </li>
      ))}
    </ul>
  );
}

/* ============================================================ view: other */

function NotDesignedYet({ label }: { label: string }) {
  return (
    <div className="flex max-w-[1078px] flex-col items-start gap-2 rounded-2xl border border-dashed border-[#cbcdd6] p-8">
      <h2 className="text-[18px] font-[590] text-[#0063a3]">{label}</h2>
      <p className="text-[14px] text-[#585c65]">This page isn't in the Welcome Window 2027 Figma file yet.</p>
    </div>
  );
}

/* =================================================================== page */

function navIdFor(route: Route): string {
  if (route.view === "page") return route.id;
  return route.view;
}

const ALL_NAV = [...NAV.flatMap((g) => g.items), LICENSING];

export function WelcomeHome({ footer, initialRoute }: { footer?: ReactNode; initialRoute?: Route } = {}) {
  const [route, go] = useRoute(initialRoute);

  const onNav = (id: string) => {
    if (id === "recent") go({ view: "recent", layout: route.view === "recent" ? route.layout : "grid" });
    else if (id === "projects") go({ view: "projects", tab: "projects", project: null });
    else if (id === "templates") go({ view: "templates" });
    else if (id === "whats-new") go({ view: "whats-new" });
    else go({ view: "page", id });
  };

  let body: ReactNode;
  switch (route.view) {
    case "recent":
      body = <RecentView layout={route.layout} onLayout={(layout) => go({ view: "recent", layout })} />;
      break;
    case "projects":
      body = <ProjectsView tab={route.tab} project={route.project} go={go} />;
      break;
    case "templates":
      body = <TemplatesView />;
      break;
    case "whats-new":
      body = <WhatsNewView />;
      break;
    case "page":
      body = <NotDesignedYet label={ALL_NAV.find((n) => n.id === route.id)?.label ?? "Page"} />;
      break;
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#363545] antialiased md:flex-row" style={FONT}>
      <Sidebar active={navIdFor(route)} onSelect={onNav} />
      <main className="flex min-w-0 flex-1 flex-col gap-7 px-4 pb-[87px] pt-6 md:pl-[19px] md:pr-1">
        <div className="flex max-w-[1078px] flex-col gap-6">
          <HeaderMain onHome={() => go(DEFAULT_ROUTE)} />
          <HeaderCta />
          <TrimbleAssistant />
        </div>
        {body}
        {footer}
      </main>
    </div>
  );
}

/* ================================================== exports for Storybook */

export {
  Sidebar,
  HeaderMain,
  HeaderCta,
  TrimbleAssistant,
  Card,
  CardSection,
  FileList,
  ListRow,
  ViewToggle,
  RecentView,
  ProjectsView,
  TemplatesView,
  WhatsNewView,
  OverflowButton,
  ProfileMenu,
  CommentsPanel,
  ThreadComment,
  RECENT,
  SHARED_CARDS,
  MY_FILES,
  SHARED_WITH_ME,
  PROJECTS,
  SEED_COMMENTS,
  folderFiles,
};
export type { FileCard, ListItem, Comment };
