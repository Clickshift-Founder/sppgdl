"use client";

import { useState, useEffect, useCallback, CSSProperties, ReactNode } from "react";

// ═══════════════════════════════════════════════════════════════════════
// SPPG DIGITAL SECRETARIAT — Full Build with Self-Service Admin Layer
// ═══════════════════════════════════════════════════════════════════════

// ─── TYPES ─────────────────────────────────────────────────────────────

interface Department {
  name: string;
  icon: string;
  color: string;
  hasZoom: boolean;
  restricted: boolean;
  description: string;
  zoomHost?: string;
}

interface Resource {
  id: string;
  name: string;
  type: string;
  format: string;
  url: string;
  visibility: string;
  pinned?: boolean;
}

interface ZoomLink {
  id: string;
  name: string;
  url: string;
  type: string;
  recurring: boolean;
  schedule: string;
  unavailable: string[];
}

interface ZoomAccount {
  links: ZoomLink[];
  driveLink: string;
}

interface SPPGEvent {
  id: string;
  date: string;
  title: string;
  dept: string;
  type: string;
}

interface SOP {
  id: string;
  name: string;
  url: string;
  description: string;
  lastUpdated: string;
}

interface Tool {
  id: string;
  name: string;
  url: string;
  description: string;
  icon: string;
  category: string;
}

// ─── PLATFORM CREDENTIALS ──────────────────────────────────────────
const PLATFORM_USERNAME = "technology@thesppg.org";
const PLATFORM_PASSWORD = "PGgs$yob#aleRO@";

// ─── DEPARTMENT PASSCODES ──────────────────────────────────────────────
// Share each code with the respective department head

const DEPT_PASSCODES: Record<string, string> = {
  technology: "HLE-SPPG-2026",
  admissions: "ADM-SPPG-2026",
  sao: "SAO-SPPG-2026",
  flo: "FLO-SPPG-2026",
  finance: "FIN-SPPG-2026",
  pln: "PLN-SPPG-2026",
  ea_ceo: "CEX-SPPG-2026",
};

const EXPERIENCE_LEAD_PASSCODE = "EXL-SPPG-2026";

// ─── STORAGE LAYER ─────────────────────────────────────────────────────

const Storage = {
  get(key: string) {
    if (typeof window === "undefined") return null;
    try {
      const val = localStorage.getItem(`sppg_${key}`);
      return val ? JSON.parse(val) : null;
    } catch {
      return null;
    }
  },
  set(key: string, value: unknown) {
    if (typeof window === "undefined") return false;
    try {
      localStorage.setItem(`sppg_${key}`, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};

// ─── DEFAULT DATA ──────────────────────────────────────────────────────

const DEPARTMENTS: Record<string, Department> = {
  technology: {
    name: "Technology (HLE)",
    icon: "⚡",
    color: "#0A84FF",
    hasZoom: true,
    restricted: false,
    description:
      "Platform ops, infrastructure, webinar support & digital systems",
    zoomHost: "tech@sppg.org",
  },
  admissions: {
    name: "Admissions",
    icon: "🎓",
    color: "#30D158",
    hasZoom: false,
    restricted: false,
    description:
      "Student intake, application processing, webinar coordination",
  },
  sao: {
    name: "Student Affairs (SAO)",
    icon: "👥",
    color: "#FF9F0A",
    hasZoom: true,
    restricted: false,
    description: "Student experience, engagement, onboarding & support",
    zoomHost: "sao@sppg.org",
  },
  flo: {
    name: "Faculty Liaison (FLO)",
    icon: "📚",
    color: "#BF5AF2",
    hasZoom: false,
    restricted: false,
    description:
      "Academic scheduling, faculty coordination & curriculum support",
  },
  finance: {
    name: "Finance",
    icon: "💰",
    color: "#FF453A",
    hasZoom: false,
    restricted: true,
    description:
      "Tuition, payments, Paystack integration & financial reporting",
  },
  pln: {
    name: "Public Leaders Network",
    icon: "🌍",
    color: "#64D2FF",
    hasZoom: true,
    restricted: false,
    description: "Alumni engagement, thought leadership & public events",
    zoomHost: "pln@sppg.org",
  },
  ea_ceo: {
    name: "EA to the CEO",
    icon: "🏛️",
    color: "#FFD60A",
    hasZoom: false,
    restricted: true,
    description:
      "Executive coordination, CEO schedule, strategic communications",
  },
};

const DEFAULT_ZOOM: Record<string, ZoomAccount> = {
  technology: {
    links: [
      { id: "z1", name: "Admission Webinar Room", url: "https://zoom.us/j/admwebinar", type: "statutory", recurring: true, schedule: "Every Saturday 10:00 AM WAT", unavailable: [] },
      { id: "z2", name: "Tech Support Room", url: "https://zoom.us/j/techsupport", type: "general", recurring: true, schedule: "Mon–Fri 9:00 AM – 5:00 PM WAT", unavailable: ["Saturday", "Sunday"] },
      { id: "z3", name: "Big Ideas Platform Room", url: "https://zoom.us/j/biproom", type: "statutory", recurring: true, schedule: "As scheduled per BIP calendar", unavailable: [] },
      { id: "z4", name: "Platform Demo / Training", url: "https://zoom.us/j/trainingroom", type: "general", recurring: true, schedule: "Tue & Thu 2:00 PM WAT", unavailable: ["Monday", "Wednesday", "Friday", "Saturday", "Sunday"] },
    ],
    driveLink: "https://drive.google.com/drive/folders/tech-recordings",
  },
  sao: {
    links: [
      { id: "z5", name: "Student Town Hall", url: "https://zoom.us/j/saotownhall", type: "statutory", recurring: true, schedule: "First Friday monthly 4:00 PM WAT", unavailable: [] },
      { id: "z6", name: "Onboarding Session Room", url: "https://zoom.us/j/saoonboard", type: "general", recurring: true, schedule: "Daily during matriculation week", unavailable: [] },
      { id: "z7", name: "Student Support Drop-in", url: "https://zoom.us/j/saosupport", type: "general", recurring: true, schedule: "Wed & Fri 11 AM – 1 PM WAT", unavailable: ["Monday", "Tuesday", "Thursday", "Saturday", "Sunday"] },
    ],
    driveLink: "https://drive.google.com/drive/folders/sao-recordings",
  },
  pln: {
    links: [
      { id: "z8", name: "Africa Conference Room", url: "https://zoom.us/j/africaconf", type: "statutory", recurring: true, schedule: "As scheduled", unavailable: [] },
      { id: "z9", name: "Alumni Networking Room", url: "https://zoom.us/j/plnnetwork", type: "general", recurring: true, schedule: "Last Thursday monthly 6 PM WAT", unavailable: [] },
      { id: "z10", name: "Graduation Ceremony Room", url: "https://zoom.us/j/graduation", type: "statutory", recurring: true, schedule: "Annual – per schedule", unavailable: [] },
    ],
    driveLink: "https://drive.google.com/drive/folders/pln-recordings",
  },
};

const DEFAULT_RESOURCES: Record<string, Resource[]> = {
  technology: [
    { id: "r1", name: "Website Uptime Monitoring SOP", type: "document", format: "link", url: "#", visibility: "public", pinned: true },
    { id: "r2", name: "Thinkific Admin Guide", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r3", name: "Airtable Infrastructure Map", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r4", name: "Mailchimp Campaign Templates", type: "template", format: "link", url: "#", visibility: "public" },
    { id: "r5", name: "Platform Downtime Checklist", type: "checklist", format: "file", url: "#", visibility: "public", pinned: true },
    { id: "r6", name: "Security Audit – Q1 2026", type: "report", format: "file", url: "#", visibility: "internal" },
    { id: "r7", name: "Starlink Troubleshooting Guide", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r8", name: "AV Equipment Inventory", type: "document", format: "file", url: "#", visibility: "internal" },
    { id: "r9", name: "Zoom Account Management", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r10", name: "SEO Monthly Report Template", type: "template", format: "link", url: "#", visibility: "public" },
  ],
  admissions: [
    { id: "r11", name: "Tuition Policy Document", type: "document", format: "file", url: "#", visibility: "public", pinned: true },
    { id: "r12", name: "Admission Email Templates", type: "template", format: "link", url: "#", visibility: "public" },
    { id: "r13", name: "Applicant Database (Airtable)", type: "database", format: "link", url: "#", visibility: "internal" },
    { id: "r14", name: "Paystack Integration Guide", type: "document", format: "link", url: "#", visibility: "internal" },
    { id: "r15", name: "Webinar Concept Note Template", type: "template", format: "file", url: "#", visibility: "public" },
    { id: "r16", name: "Webinar Registration Link", type: "link", format: "link", url: "#", visibility: "public", pinned: true },
    { id: "r17", name: "Prospective Student FAQ", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r18", name: "Email Performance Report", type: "report", format: "link", url: "#", visibility: "internal" },
  ],
  sao: [
    { id: "r19", name: "Student Onboarding Checklist", type: "checklist", format: "file", url: "#", visibility: "public", pinned: true },
    { id: "r20", name: "Welcome Packet Template", type: "template", format: "file", url: "#", visibility: "public" },
    { id: "r21", name: "Telegram Channel Guidelines", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r22", name: "Student Profile Setup Guide", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r23", name: "Acculturation Schedule", type: "schedule", format: "link", url: "#", visibility: "public", pinned: true },
    { id: "r24", name: "Attendance Dashboard (Airtable)", type: "database", format: "link", url: "#", visibility: "internal" },
    { id: "r25", name: "Student Feedback Form", type: "template", format: "link", url: "#", visibility: "public" },
  ],
  flo: [
    { id: "r26", name: "Class Schedule Template", type: "template", format: "file", url: "#", visibility: "public", pinned: true },
    { id: "r27", name: "Course Material Guidelines", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r28", name: "Faculty Onboarding Pack", type: "document", format: "file", url: "#", visibility: "public" },
    { id: "r29", name: "Makeup Task Process", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r30", name: "Assignment Grading Rubric", type: "template", format: "file", url: "#", visibility: "internal" },
    { id: "r31", name: "Thematic Areas Guide", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r32", name: "Academic Calendar 2026", type: "schedule", format: "link", url: "#", visibility: "public", pinned: true },
  ],
  finance: [
    { id: "r33", name: "Tuition Fee Structure 2026", type: "document", format: "file", url: "#", visibility: "restricted", pinned: true },
    { id: "r34", name: "Paystack Transaction Reports", type: "report", format: "link", url: "#", visibility: "restricted" },
    { id: "r35", name: "Scholarship Allocation Records", type: "document", format: "file", url: "#", visibility: "restricted" },
    { id: "r36", name: "Budget Template", type: "template", format: "file", url: "#", visibility: "restricted" },
    { id: "r37", name: "Vendor Payment Tracker", type: "database", format: "link", url: "#", visibility: "restricted" },
    { id: "r38", name: "Financial Summary – Public", type: "report", format: "file", url: "#", visibility: "public" },
  ],
  pln: [
    { id: "r39", name: "Africa Conference Planning Deck", type: "document", format: "file", url: "#", visibility: "public", pinned: true },
    { id: "r40", name: "Big Ideas Run-of-Show", type: "document", format: "file", url: "#", visibility: "public", pinned: true },
    { id: "r41", name: "Alumni Directory (Airtable)", type: "database", format: "link", url: "#", visibility: "internal" },
    { id: "r42", name: "Speaker Invite Templates", type: "template", format: "file", url: "#", visibility: "public" },
    { id: "r43", name: "Event Feedback Form", type: "template", format: "link", url: "#", visibility: "public" },
    { id: "r44", name: "Promotional Material Archive", type: "document", format: "link", url: "#", visibility: "public" },
    { id: "r45", name: "Post-Event Metrics Template", type: "template", format: "file", url: "#", visibility: "public" },
  ],
  ea_ceo: [
    { id: "r46", name: "CEO Weekly Schedule", type: "schedule", format: "link", url: "#", visibility: "restricted", pinned: true },
    { id: "r47", name: "Board Meeting Minutes", type: "document", format: "link", url: "#", visibility: "restricted" },
    { id: "r48", name: "Strategic Planning Docs", type: "document", format: "file", url: "#", visibility: "restricted" },
    { id: "r49", name: "Partnership Tracker", type: "database", format: "link", url: "#", visibility: "restricted" },
    { id: "r50", name: "CEO Communication Templates", type: "template", format: "file", url: "#", visibility: "restricted" },
    { id: "r51", name: "Organization Chart – Public", type: "document", format: "file", url: "#", visibility: "public" },
  ],
};

// ─── DEFAULT SOPs (always public) ──────────────────────────────────

const DEFAULT_SOPS: Record<string, SOP[]> = {
  technology: [
    { id: "sop1", name: "Website Update & Content Change SOP", url: "#", description: "Procedure for updating website content, CMS plugins, and SEO compliance", lastUpdated: "2026-01-15" },
    { id: "sop2", name: "Platform Downtime Response SOP", url: "#", description: "Step-by-step response protocol for website downtime and infrastructure failures", lastUpdated: "2026-01-15" },
    { id: "sop3", name: "AV Setup & Event Technical Support SOP", url: "#", description: "Equipment checklist, Zoom integration, Starlink setup and dry-run protocol", lastUpdated: "2026-01-15" },
    { id: "sop4", name: "Email Campaign Deployment SOP", url: "#", description: "Mailchimp and Airtable email workflow — drafting, scheduling, delivery", lastUpdated: "2026-01-15" },
    { id: "sop5", name: "Security & Data Privacy SOP", url: "#", description: "Security audit schedule, vulnerability scanning, encryption and backups", lastUpdated: "2026-01-15" },
  ],
  admissions: [
    { id: "sop6", name: "Application Processing SOP", url: "#", description: "End-to-end application review, Airtable pipeline, and status updates", lastUpdated: "2026-01-15" },
    { id: "sop7", name: "Admission Webinar SOP", url: "#", description: "Concept note creation, Zoom setup, invitation workflow, and follow-up", lastUpdated: "2026-01-15" },
    { id: "sop8", name: "Payment & Tuition SOP", url: "#", description: "Paystack integration check, payment confirmation, and scholarships", lastUpdated: "2026-01-15" },
  ],
  sao: [
    { id: "sop9", name: "Student Onboarding SOP", url: "#", description: "Matriculation data collection, account setup, welcome packets, orientation", lastUpdated: "2026-01-15" },
    { id: "sop10", name: "Attendance Tracking SOP", url: "#", description: "Login monitoring, absence notifications, and engagement escalation", lastUpdated: "2026-01-15" },
    { id: "sop11", name: "Student Technical Support SOP", url: "#", description: "Telegram support protocol, issue ticketing, resolution SLAs", lastUpdated: "2026-01-15" },
  ],
  flo: [
    { id: "sop12", name: "Class Scheduling SOP", url: "#", description: "Information gathering, schedule creation, conflict resolution, publishing", lastUpdated: "2026-01-15" },
    { id: "sop13", name: "Course Material Management SOP", url: "#", description: "Material collection, formatting, Thinkific upload, access permissions", lastUpdated: "2026-01-15" },
    { id: "sop14", name: "Assignment & Makeup Task SOP", url: "#", description: "Assignment creation, submission guidelines, grading, resubmission", lastUpdated: "2026-01-15" },
  ],
  finance: [
    { id: "sop15", name: "Payment Processing SOP", url: "#", description: "Paystack monitoring, transaction verification, and reconciliation", lastUpdated: "2026-01-15" },
    { id: "sop16", name: "Budget & Expense Tracking SOP", url: "#", description: "Budget templates, expense logging, vendor payments, approvals", lastUpdated: "2026-01-15" },
  ],
  pln: [
    { id: "sop17", name: "Big Ideas Platform SOP", url: "#", description: "Event planning timeline, speaker coordination, AV dry-run, post-event review", lastUpdated: "2026-01-15" },
    { id: "sop18", name: "Africa Conference SOP", url: "#", description: "Conference theme, logistics planning, hybrid event management, feedback", lastUpdated: "2026-01-15" },
    { id: "sop19", name: "Graduation Ceremony SOP", url: "#", description: "Graduate list verification, ceremony planning, AV setup, recording distribution", lastUpdated: "2026-01-15" },
  ],
  ea_ceo: [
    { id: "sop20", name: "Executive Schedule Management SOP", url: "#", description: "CEO calendar coordination, meeting prep, and briefing documents", lastUpdated: "2026-01-15" },
    { id: "sop21", name: "Board Communication SOP", url: "#", description: "Meeting minutes format, distribution protocol, follow-up tracking", lastUpdated: "2026-01-15" },
  ],
};

const SPPG_EVENTS: SPPGEvent[] = [
  { id: "e1", date: "2026-01-10", title: "Admission Opens", dept: "admissions", type: "statutory" },
  { id: "e1", date: "2026-01-17", title: "Admission Webinar #1", dept: "admissions", type: "statutory" },
  { id: "e2", date: "2026-01-24", title: "Admission Webinar #2", dept: "admissions", type: "statutory" },
  { id: "e3", date: "2026-02-07", title: "Admission Webinar #3", dept: "admissions", type: "statutory" },
  { id: "e4", date: "2026-02-14", title: "Admission Deadline", dept: "admissions", type: "statutory" },
  { id: "e5", date: "2026-02-28", title: "Acculturation Week", dept: "sao", type: "statutory" },
  { id: "e6", date: "2026-03-07", title: "Matriculation Day", dept: "sao", type: "statutory" },
  { id: "e7", date: "2026-03-14", title: "Session Begins", dept: "flo", type: "statutory" },
  { id: "e8", date: "2026-04-18", title: "Big Ideas Platform", dept: "pln", type: "flagship" },
  { id: "e9", date: "2026-05-23", title: "Africa Conference", dept: "pln", type: "flagship" },
  { id: "e10", date: "2026-06-20", title: "Graduation", dept: "sao", type: "flagship" },
  { id: "e11", date: "2026-06-27", title: "Session Ends", dept: "flo", type: "statutory" },
  { id: "e12", date: "2026-07-04", title: "Post-Session Review", dept: "technology", type: "internal" },
  { id: "e13", date: "2026-09-06", title: "Student Town Hall", dept: "sao", type: "recurring" },
  { id: "e14", date: "2026-10-03", title: "Student Town Hall", dept: "sao", type: "recurring" },
  { id: "e15", date: "2026-11-07", title: "Student Town Hall", dept: "sao", type: "recurring" },
  { id: "e16", date: "2026-12-05", title: "Student Town Hall", dept: "sao", type: "recurring" },
];

// ─── DEFAULT TOOLS ─────────────────────────────────────────────────
// Managed by Technology department via admin passcode

const DEFAULT_TOOLS: Tool[] = [
  { id: "t1", name: "Thinkific", url: "https://thesppg.thinkific.com/manage", description: "Learning management system for course content, student enrollment, and academic delivery", icon: "🎓", category: "Learning" },
  { id: "t2", name: "Airtable", url: "https://airtable.com", description: "Database platform for applicant tracking, student records, and operational workflows", icon: "📊", category: "Database" },
  { id: "t3", name: "Mailchimp", url: "https://mailchimp.com", description: "Email marketing and campaign management for admissions, events, and newsletters", icon: "✉️", category: "Communication" },
  { id: "t4", name: "Zoom", url: "https://zoom.us", description: "Video conferencing for webinars, classes, town halls, and events", icon: "📹", category: "Communication" },
  { id: "t5", name: "Paystack", url: "https://dashboard.paystack.com", description: "Payment gateway for tuition processing and financial transactions", icon: "💳", category: "Finance" },
  { id: "t6", name: "Google Workspace", url: "https://workspace.google.com", description: "Email, Drive, Docs, and Calendar for internal collaboration and file storage", icon: "📁", category: "Collaboration" },
  { id: "t7", name: "Canva", url: "https://canva.com", description: "Design tool for flyers, social media graphics, and event promotional materials", icon: "🎨", category: "Design" },
  { id: "t8", name: "Vercel", url: "https://vercel.com", description: "Hosting platform for SPPG websites and web applications", icon: "🌐", category: "Infrastructure" },
  { id: "t9", name: "Telegram", url: "https://web.telegram.org", description: "Messaging platform for student communities, announcements, and support channels", icon: "💬", category: "Communication" },
  { id: "t10", name: "Starlink", url: "#", description: "Satellite internet backup for campus connectivity and event streaming", icon: "📡", category: "Infrastructure" },
];

// ─── HOOKS ─────────────────────────────────────────────────────────────

function useDeptData(deptKey: string | null) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [zoomData, setZoomData] = useState<ZoomAccount | null>(null);
  const [sops, setSops] = useState<SOP[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!deptKey) return;
    const sr = Storage.get(`resources_${deptKey}`);
    const sz = Storage.get(`zoom_${deptKey}`);
    setResources(sr || DEFAULT_RESOURCES[deptKey] || []);
    setSops(Storage.get(`sops_${deptKey}`) || DEFAULT_SOPS[deptKey] || []);
    if (DEPARTMENTS[deptKey]?.hasZoom) {
      setZoomData(sz || DEFAULT_ZOOM[deptKey] || null);
    }
    setLoaded(true);
  }, [deptKey]);

  const saveResources = useCallback(
    (r: Resource[]) => {
      setResources(r);
      if (deptKey) Storage.set(`resources_${deptKey}`, r);
    },
    [deptKey]
  );

  const saveZoom = useCallback(
    (z: ZoomAccount) => {
      setZoomData(z);
      if (deptKey) Storage.set(`zoom_${deptKey}`, z);
    },
    [deptKey]
  );

  const saveSops = useCallback(
    (s: SOP[]) => {
      setSops(s);
      if (deptKey) Storage.set(`sops_${deptKey}`, s);
    },
    [deptKey]
  );

  return { resources, zoomData, sops, loaded, saveResources, saveZoom, saveSops };
}

function useEvents() {
  const [events, setEvents] = useState<SPPGEvent[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setEvents(Storage.get("calendar_events") || SPPG_EVENTS); setLoaded(true); }, []);
  const saveEvents = useCallback((ev: SPPGEvent[]) => { setEvents(ev); Storage.set("calendar_events", ev); }, []);
  return { events, loaded, saveEvents };
}

function useTools() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setTools(Storage.get("platform_tools") || DEFAULT_TOOLS); setLoaded(true); }, []);
  const saveTools = useCallback((t: Tool[]) => { setTools(t); Storage.set("platform_tools", t); }, []);
  return { tools, loaded, saveTools };
}

// ─── SMALL COMPONENTS ──────────────────────────────────────────────────

function Badge({ children, color = "#666", bg = "#f0f0f0" }: { children: ReactNode; color?: string; bg?: string }) {
  return (
    <span
      style={{
        display: "inline-block", fontSize: 10, fontWeight: 600, letterSpacing: 0.5,
        padding: "2px 8px", borderRadius: 20, color, background: bg,
        textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
}

function TypeIcon({ type }: { type: string }) {
  const icons: Record<string, string> = {
    document: "📄", template: "📋", report: "📊", checklist: "✅",
    database: "🗃️", link: "🔗", schedule: "📅", meeting: "🤝",
  };
  return <span style={{ fontSize: 16 }}>{icons[type] || "📄"}</span>;
}

function VisibilityBadge({ visibility }: { visibility: string }) {
  const m: Record<string, { l: string; c: string; b: string }> = {
    public: { l: "Public", c: "#1a7f37", b: "#dafbe1" },
    internal: { l: "Internal", c: "#9a6700", b: "#fff8c5" },
    restricted: { l: "Restricted", c: "#cf222e", b: "#ffebe9" },
  };
  const c = m[visibility] || m.internal;
  return <Badge color={c.c} bg={c.b}>{c.l}</Badge>;
}

function FormatBadge({ format }: { format: string }) {
  return (
    <Badge
      color={format === "link" ? "#0550ae" : "#6e5494"}
      bg={format === "link" ? "#ddf4ff" : "#fbefff"}
    >
      {format === "link" ? "↗ Link" : "⤓ File"}
    </Badge>
  );
}

function Btn({ children, onClick, color = "#1a1714", bg = "#f5f3f0", small = false, disabled = false }: {
  children: ReactNode; onClick?: () => void; color?: string; bg?: string; small?: boolean; disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: small ? "6px 14px" : "10px 20px", borderRadius: 10, border: "none",
        background: disabled ? "#e8e4df" : bg, color: disabled ? "#9a958e" : color,
        fontFamily: "'DM Sans'", fontSize: small ? 12 : 13, fontWeight: 600,
        cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.6 : 1,
        transition: "all 0.15s ease",
      }}
    >
      {children}
    </button>
  );
}

// ─── MODAL ─────────────────────────────────────────────────────────────

function Modal({ open, onClose, title, children, width = 520 }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; width?: number;
}) {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(26,23,20,0.5)", backdropFilter: "blur(4px)" }} />
      <div
        className="slide-up"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative", width: Math.min(width, 600), maxHeight: "85vh",
          background: "#fff", borderRadius: 20, overflow: "hidden",
          boxShadow: "0 24px 80px rgba(0,0,0,0.2)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", borderBottom: "1px solid #e8e4df" }}>
          <h3 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 16, fontWeight: 700, color: "#1a1714" }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#9a958e", padding: 0, lineHeight: 1 }}>✕</button>
        </div>
        <div style={{ padding: "20px 24px", maxHeight: "calc(85vh - 60px)", overflowY: "auto" }}>{children}</div>
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, placeholder, type = "text" }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 600, color: "#5a554e", marginBottom: 5 }}>{label}</label>
      <input
        type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        style={{
          width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #d0ccc7",
          fontFamily: "'DM Sans'", fontSize: 13, background: "#faf9f7", transition: "all 0.15s ease",
        }}
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[];
}) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 600, color: "#5a554e", marginBottom: 5 }}>{label}</label>
      <select
        value={value} onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #d0ccc7",
          fontFamily: "'DM Sans'", fontSize: 13, background: "#faf9f7", cursor: "pointer",
        }}
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

// ─── PASSCODE MODAL ────────────────────────────────────────────────────

function PasscodeModal({ open, onClose, deptKey, onSuccess, label }: {
  open: boolean; onClose: () => void; deptKey?: string; onSuccess: () => void; label?: string;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  const handleSubmit = () => {
    const expected = deptKey ? DEPT_PASSCODES[deptKey] : EXPERIENCE_LEAD_PASSCODE;
    if (code === expected) {
      onSuccess();
      setCode("");
      setError(false);
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <Modal open={open} onClose={() => { onClose(); setCode(""); setError(false); }} title={`🔐 ${label || (deptKey ? `Admin — ${DEPARTMENTS[deptKey]?.name}` : 'Access')}`} width={400}>
      <p style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "#7a756e", margin: "0 0 20px", lineHeight: 1.6 }}>
        Enter your department passcode to manage resources and links.
      </p>
      <div style={{ transform: shake ? "translateX(-8px)" : "none", transition: "transform 0.1s ease" }}>
        <InputField label="Passcode" value={code} onChange={(v) => { setCode(v); setError(false); }} placeholder="Enter passcode…" type="password" />
      </div>
      {error && <p style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#cf222e", margin: "-8px 0 14px" }}>Incorrect passcode.</p>}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn onClick={() => { onClose(); setCode(""); setError(false); }}>Cancel</Btn>
        <Btn onClick={handleSubmit} bg="#1a1714" color="#fff" disabled={!code.trim()}>Unlock</Btn>
      </div>
    </Modal>
  );
}

// ─── RESOURCE EDITOR MODAL ─────────────────────────────────────────────

function ResourceEditorModal({ open, onClose, resource, onSave, deptKey }: {
  open: boolean; onClose: () => void; resource: Resource | null; onSave: (r: Resource) => void; deptKey: string;
}) {
  const [form, setForm] = useState<Resource>({ id: "", name: "", type: "document", format: "link", url: "", visibility: "public", pinned: false });

  useEffect(() => {
    if (resource) setForm({ ...resource });
    else setForm({ id: "", name: "", type: "document", format: "link", url: "", visibility: "public", pinned: false });
  }, [resource, open]);

  const upd = (patch: Partial<Resource>) => setForm((f) => ({ ...f, ...patch }));

  const handleSave = () => {
    if (!form.name.trim() || !form.url.trim()) return;
    onSave({ ...form, id: resource?.id || `r_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={resource ? "Edit Resource" : "Add Resource"} width={500}>
      <InputField label="Name" value={form.name} onChange={(v) => upd({ name: v })} placeholder="e.g., Admission Webinar Link" />
      <InputField label="URL / Link" value={form.url} onChange={(v) => upd({ url: v })} placeholder="https://…" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <SelectField label="Type" value={form.type} onChange={(v) => upd({ type: v })} options={[
          { value: "document", label: "📄 Document" }, { value: "template", label: "📋 Template" },
          { value: "report", label: "📊 Report" }, { value: "checklist", label: "✅ Checklist" },
          { value: "database", label: "🗃️ Database" }, { value: "link", label: "🔗 Link" },
          { value: "schedule", label: "📅 Schedule" }, { value: "meeting", label: "🤝 Meeting" },
        ]} />
        <SelectField label="Format" value={form.format} onChange={(v) => upd({ format: v })} options={[
          { value: "link", label: "↗ External Link" }, { value: "file", label: "⤓ Uploaded File" },
        ]} />
      </div>
      <SelectField label="Visibility" value={form.visibility} onChange={(v) => upd({ visibility: v })} options={[
        { value: "public", label: "🟢 Public" }, { value: "internal", label: "🟡 Internal" }, { value: "restricted", label: "🔴 Restricted" },
      ]} />
      <label style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: "'DM Sans'", fontSize: 13, color: "#5a554e", cursor: "pointer", marginBottom: 20 }}>
        <input type="checkbox" checked={!!form.pinned} onChange={(e) => upd({ pinned: e.target.checked })} style={{ width: 16, height: 16, accentColor: "#0A84FF" }} />
        📌 Pin to top
      </label>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={handleSave} bg={DEPARTMENTS[deptKey]?.color || "#1a1714"} color="#fff" disabled={!form.name.trim() || !form.url.trim()}>
          {resource ? "Save" : "Add"}
        </Btn>
      </div>
    </Modal>
  );
}

// ─── ZOOM EDITOR MODAL ────────────────────────────────────────────────

function ZoomEditorModal({ open, onClose, link, onSave, deptKey }: {
  open: boolean; onClose: () => void; link: ZoomLink | null; onSave: (l: ZoomLink) => void; deptKey: string;
}) {
  const [form, setForm] = useState<ZoomLink>({ id: "", name: "", url: "", type: "general", recurring: true, schedule: "", unavailable: [] });
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  useEffect(() => {
    if (link) setForm({ ...link });
    else setForm({ id: "", name: "", url: "", type: "general", recurring: true, schedule: "", unavailable: [] });
  }, [link, open]);

  const upd = (patch: Partial<ZoomLink>) => setForm((f) => ({ ...f, ...patch }));
  const toggleDay = (d: string) => upd({ unavailable: form.unavailable.includes(d) ? form.unavailable.filter((x) => x !== d) : [...form.unavailable, d] });

  const handleSave = () => {
    if (!form.name.trim() || !form.url.trim()) return;
    onSave({ ...form, id: link?.id || `z_${Date.now()}` });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={link ? "Edit Zoom Link" : "Add Zoom Link"} width={500}>
      <InputField label="Room Name" value={form.name} onChange={(v) => upd({ name: v })} placeholder="e.g., Town Hall" />
      <InputField label="Zoom URL" value={form.url} onChange={(v) => upd({ url: v })} placeholder="https://zoom.us/j/…" />
      <InputField label="Schedule" value={form.schedule} onChange={(v) => upd({ schedule: v })} placeholder="e.g., Every Saturday 10 AM WAT" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <SelectField label="Type" value={form.type} onChange={(v) => upd({ type: v })} options={[
          { value: "statutory", label: "⭐ Statutory" }, { value: "general", label: "📹 General" },
        ]} />
        <SelectField label="Recurring" value={form.recurring ? "yes" : "no"} onChange={(v) => upd({ recurring: v === "yes" })} options={[
          { value: "yes", label: "Yes" }, { value: "no", label: "No" },
        ]} />
      </div>
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: "block", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 600, color: "#5a554e", marginBottom: 8 }}>Unavailable Days</label>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {days.map((d) => (
            <button key={d} onClick={() => toggleDay(d)} style={{
              padding: "6px 12px", borderRadius: 8, fontSize: 12, fontFamily: "'DM Sans'", fontWeight: 500,
              border: form.unavailable.includes(d) ? "1px solid #cf222e" : "1px solid #d0ccc7",
              background: form.unavailable.includes(d) ? "#ffebe9" : "#fff",
              color: form.unavailable.includes(d) ? "#cf222e" : "#5a554e", cursor: "pointer",
            }}>{d.slice(0, 3)}</button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={handleSave} bg={DEPARTMENTS[deptKey]?.color || "#1a1714"} color="#fff" disabled={!form.name.trim() || !form.url.trim()}>
          {link ? "Save" : "Add"}
        </Btn>
      </div>
    </Modal>
  );
}


// ─── SOP EDITOR ────────────────────────────────────────────────────────

function SOPEditorModal({ open, onClose, sop, onSave }: { open: boolean; onClose: () => void; sop: SOP | null; onSave: (s: SOP) => void; }) {
  const [f, sF] = useState<SOP>({ id: "", name: "", url: "", description: "", lastUpdated: "" });
  useEffect(() => { if (sop) sF({ ...sop }); else sF({ id: "", name: "", url: "", description: "", lastUpdated: new Date().toISOString().slice(0, 10) }); }, [sop, open]);
  const u = (p: Partial<SOP>) => sF(x => ({ ...x, ...p }));
  const save = () => { if (!f.name.trim() || !f.url.trim()) return; onSave({ ...f, id: sop?.id || `sop_${Date.now()}`, lastUpdated: new Date().toISOString().slice(0, 10) }); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={sop ? "Edit SOP" : "Add SOP"} width={500}>
      <InputField label="SOP Title" value={f.name} onChange={v => u({ name: v })} placeholder="e.g., Platform Downtime Response SOP" />
      <InputField label="Document URL" value={f.url} onChange={v => u({ url: v })} placeholder="https://docs.google.com/…" />
      <div style={{ marginBottom: 14 }}>
        <label style={{ display: "block", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 600, color: "#5a554e", marginBottom: 5 }}>Description</label>
        <textarea value={f.description} onChange={e => u({ description: e.target.value })} placeholder="Brief description…" rows={3} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #d0ccc7", fontFamily: "'DM Sans'", fontSize: 13, background: "#faf9f7", resize: "vertical" }} />
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={save} bg="#1a1714" color="#fff" disabled={!f.name.trim() || !f.url.trim()}>{sop ? "Save" : "Add"}</Btn>
      </div>
    </Modal>
  );
}

// ─── EVENT EDITOR ──────────────────────────────────────────────────────

function EventEditorModal({ open, onClose, event, onSave }: { open: boolean; onClose: () => void; event: SPPGEvent | null; onSave: (e: SPPGEvent) => void; }) {
  const [f, sF] = useState<SPPGEvent>({ id: "", date: "", title: "", dept: "technology", type: "statutory" });
  useEffect(() => { if (event) sF({ ...event }); else sF({ id: "", date: "", title: "", dept: "technology", type: "statutory" }); }, [event, open]);
  const u = (p: Partial<SPPGEvent>) => sF(x => ({ ...x, ...p }));
  const save = () => { if (!f.title.trim() || !f.date) return; onSave({ ...f, id: event?.id || `e_${Date.now()}` }); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={event ? "Edit Event" : "Add Event"} width={480}>
      <InputField label="Event Title" value={f.title} onChange={v => u({ title: v })} placeholder="e.g., Emergency Staff Meeting" />
      <InputField label="Date" value={f.date} onChange={v => u({ date: v })} placeholder="YYYY-MM-DD" type="date" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <SelectField label="Department" value={f.dept} onChange={v => u({ dept: v })} options={Object.entries(DEPARTMENTS).map(([k, d]) => ({ value: k, label: `${d.icon} ${d.name}` }))} />
        <SelectField label="Event Type" value={f.type} onChange={v => u({ type: v })} options={[
          { value: "statutory", label: "📘 Statutory" }, { value: "flagship", label: "🔴 Flagship" },
          { value: "deadline", label: "🟠 Deadline" }, { value: "internal", label: "🟢 Internal" },
          { value: "recurring", label: "🟣 Recurring" }, { value: "emergency", label: "🚨 Emergency" },
        ]} />
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={save} bg="#1a1714" color="#fff" disabled={!f.title.trim() || !f.date}>{event ? "Save" : "Add"}</Btn>
      </div>
    </Modal>
  );
}

const TYPE_COLORS: Record<string, string> = { statutory: "#0A84FF", flagship: "#FF453A", deadline: "#FF9F0A", internal: "#30D158", recurring: "#BF5AF2", emergency: "#FF2D55" };


// ─── TOOL EDITOR ───────────────────────────────────────────────────

function ToolEditorModal({ open, onClose, tool, onSave }: { open: boolean; onClose: () => void; tool: Tool | null; onSave: (t: Tool) => void; }) {
  const [f, sF] = useState<Tool>({ id: "", name: "", url: "", description: "", icon: "🔧", category: "Other" });
  useEffect(() => { if (tool) sF({ ...tool }); else sF({ id: "", name: "", url: "", description: "", icon: "🔧", category: "Other" }); }, [tool, open]);
  const u = (p: Partial<Tool>) => sF(x => ({ ...x, ...p }));
  const save = () => { if (!f.name.trim() || !f.url.trim()) return; onSave({ ...f, id: tool?.id || `t_${Date.now()}` }); onClose(); };
  const iconOptions = ["🔧","🎓","📊","✉️","📹","💳","📁","🎨","🌐","💬","📡","🤖","📋","🔗","⚙️","🛠️","📱","🖥️","🔒","📈"];
  const catOptions = ["Learning","Database","Communication","Finance","Collaboration","Design","Infrastructure","Analytics","Other"];
  return (
    <Modal open={open} onClose={onClose} title={tool ? "Edit Tool" : "Add Tool"} width={500}>
      <InputField label="Tool Name" value={f.name} onChange={v => u({ name: v })} placeholder="e.g., Notion" />
      <InputField label="URL" value={f.url} onChange={v => u({ url: v })} placeholder="https://…" />
      <div style={{ marginBottom: 14 }}>
        <label style={{ display: "block", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 600, color: "#5a554e", marginBottom: 5 }}>Description</label>
        <textarea value={f.description} onChange={e => u({ description: e.target.value })} placeholder="What is this tool used for at SPPG?" rows={2} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #d0ccc7", fontFamily: "'DM Sans'", fontSize: 13, background: "#faf9f7", resize: "vertical" }} />
      </div>
      <div style={{ marginBottom: 14 }}>
        <label style={{ display: "block", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 600, color: "#5a554e", marginBottom: 5 }}>Icon</label>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {iconOptions.map(ic => <button key={ic} onClick={() => u({ icon: ic })} style={{ width: 36, height: 36, borderRadius: 8, border: f.icon === ic ? "2px solid #0A84FF" : "1px solid #d0ccc7", background: f.icon === ic ? "#ddf4ff" : "#fff", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>{ic}</button>)}
        </div>
      </div>
      <SelectField label="Category" value={f.category} onChange={v => u({ category: v })} options={catOptions.map(c => ({ value: c, label: c }))} />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={save} bg="#0A84FF" color="#fff" disabled={!f.name.trim() || !f.url.trim()}>{tool ? "Save" : "Add"}</Btn>
      </div>
    </Modal>
  );
}

// ─── CALENDAR ──────────────────────────────────────────────────────────

function SPPGCalendar({ events, isCalendarAdmin, onAddEvent, onEditEvent }: {
  events: SPPGEvent[]; isCalendarAdmin?: boolean;
  onAddEvent?: () => void; onEditEvent?: (e: SPPGEvent) => void;
}) {
  const [cm, setCm] = useState(new Date(2026, 2, 1));
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dIM = new Date(cm.getFullYear(), cm.getMonth() + 1, 0).getDate();
  const fD = new Date(cm.getFullYear(), cm.getMonth(), 1).getDay();
  const cells: (number | null)[] = [];
  for (let i = 0; i < fD; i++) cells.push(null);
  for (let i = 1; i <= dIM; i++) cells.push(i);
  const evFor = (d: number | null) => {
    if (!d) return [];
    const s = `${cm.getFullYear()}-${String(cm.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    return events.filter((e) => e.date === s);
  };
  const tc: Record<string, string> = { statutory: "#0A84FF", flagship: "#FF453A", deadline: "#FF9F0A", internal: "#30D158", recurring: "#BF5AF2", emergency: "#FF2D55" };
  const now = new Date();
  const isT = (d: number | null) => d !== null && now.getFullYear() === cm.getFullYear() && now.getMonth() === cm.getMonth() && now.getDate() === d;

  return (
    <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", borderBottom: "1px solid #e8e4df" }}>
        <Btn onClick={() => setCm(new Date(cm.getFullYear(), cm.getMonth() - 1, 1))} small>← Prev</Btn>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h3 style={{ margin: 0, fontFamily: "'Instrument Serif', serif", fontSize: 22, color: "#1a1714" }}>{months[cm.getMonth()]} {cm.getFullYear()}</h3>
          {isCalendarAdmin && onAddEvent && <button onClick={onAddEvent} style={{ background: "#1a1714", color: "#fff", border: "none", borderRadius: 8, padding: "5px 12px", fontFamily: "'DM Sans'", fontSize: 11, fontWeight: 600, cursor: "pointer" }}>+ Event</button>}
        </div>
        <Btn onClick={() => setCm(new Date(cm.getFullYear(), cm.getMonth() + 1, 1))} small>Next →</Btn>
      </div>
      <div style={{ padding: "12px 16px 16px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} style={{ textAlign: "center", fontFamily: "'DM Sans'", fontSize: 11, fontWeight: 600, color: "#9a958e", padding: "8px 0", textTransform: "uppercase", letterSpacing: 0.5 }}>{d}</div>
          ))}
          {cells.map((day, i) => {
            const evts = evFor(day);
            return (
              <div key={i} style={{ minHeight: 72, padding: 4, borderRadius: 8, background: isT(day) ? "#1a1714" : day ? "#faf9f7" : "transparent", border: evts.length ? "1px solid #d0ccc7" : "1px solid transparent" }}>
                {day && (
                  <>
                    <span style={{ display: "block", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: isT(day) ? 700 : 400, color: isT(day) ? "#fff" : "#5a554e", padding: "2px 6px" }}>{day}</span>
                    {evts.map((ev, j) => (
                      <div key={j} title={`${ev.title} (${DEPARTMENTS[ev.dept]?.name})`} onClick={() => isCalendarAdmin && onEditEvent && onEditEvent(ev)}
                        style={{ fontSize: 9, fontFamily: "'DM Sans'", fontWeight: 600, lineHeight: 1.2, padding: "2px 4px", margin: "1px 2px", borderRadius: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", background: TYPE_COLORS[ev.type] || tc[ev.type] || "#666", color: "#fff", cursor: isCalendarAdmin ? "pointer" : "default" }}>{ev.title}</div>
                    ))}
                  </>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 16, paddingTop: 12, borderTop: "1px solid #e8e4df" }}>
          {Object.entries(tc).map(([t, c]) => (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: c }} />
              <span style={{ fontSize: 11, fontFamily: "'DM Sans'", color: "#7a756e", textTransform: "capitalize" }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── ZOOM PANEL (read-only) ────────────────────────────────────────────

function ZoomPanel({ deptKey, zoomData }: { deptKey: string; zoomData: ZoomAccount }) {
  const dept = DEPARTMENTS[deptKey];
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const todayName = dayNames[new Date().getDay()];

  return (
    <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", overflow: "hidden" }}>
      <div style={{ padding: "18px 24px", borderBottom: "1px solid #e8e4df", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: `linear-gradient(135deg, ${dept.color}, ${dept.color}99)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>📹</div>
        <div>
          <h4 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 600, color: "#1a1714" }}>{dept.name} – Zoom</h4>
          <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 11, color: "#7a756e" }}>Host: {dept.zoomHost || "—"}</p>
        </div>
      </div>
      <div style={{ padding: 16 }}>
        {zoomData.links.map((link) => {
          const un = (link.unavailable || []).includes(todayName);
          return (
            <div key={link.id} style={{ padding: "12px 14px", marginBottom: 8, borderRadius: 10, background: un ? "#faf9f7" : "#f0fdf4", border: `1px solid ${un ? "#e8e4df" : "#bbf7d0"}`, opacity: un ? 0.65 : 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, color: "#1a1714" }}>{link.name}</span>
                    {link.type === "statutory" && <Badge color="#0550ae" bg="#ddf4ff">Statutory</Badge>}
                    {link.recurring && <Badge color="#6e5494" bg="#fbefff">Recurring</Badge>}
                  </div>
                  <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 11, color: "#7a756e" }}>{link.schedule}</p>
                  {(link.unavailable || []).length > 0 && <p style={{ margin: "4px 0 0", fontFamily: "'DM Sans'", fontSize: 10, color: "#cf222e" }}>Unavailable: {link.unavailable.join(", ")}</p>}
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, fontFamily: "'DM Sans'", padding: "3px 8px", borderRadius: 20, background: un ? "#ffebe9" : "#dafbe1", color: un ? "#cf222e" : "#1a7f37" }}>{un ? "UNAVAILABLE" : "AVAILABLE"}</div>
                  <a href={link.url} target="_blank" rel="noreferrer" style={{ fontSize: 11, fontFamily: "'DM Sans'", fontWeight: 500, color: "#0A84FF", textDecoration: "none" }}>Open ↗</a>
                </div>
              </div>
            </div>
          );
        })}
        <div style={{ marginTop: 12, padding: "14px 16px", borderRadius: 10, background: "#f5f0ff", border: "1px solid #e8d5ff" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 18 }}>🎥</span>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, color: "#1a1714" }}>Recordings</p>
              <p style={{ margin: "2px 0 0", fontFamily: "'DM Sans'", fontSize: 11, color: "#7a756e" }}>Google Drive, sorted by date</p>
            </div>
            <a href={zoomData.driveLink} target="_blank" rel="noreferrer" style={{ fontSize: 12, fontFamily: "'DM Sans'", fontWeight: 600, color: "#fff", background: "#6e5494", padding: "6px 14px", borderRadius: 8, textDecoration: "none" }}>Open ↗</a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN PANEL ───────────────────────────────────────────────────────

function AdminPanel({ deptKey, resources, zoomData, sops, saveResources, saveZoom, saveSops }: {
  deptKey: string; resources: Resource[]; zoomData: ZoomAccount | null; sops: SOP[];
  saveResources: (r: Resource[]) => void; saveZoom: (z: ZoomAccount) => void; saveSops: (s: SOP[]) => void;
}) {
  const dept = DEPARTMENTS[deptKey];
  const [editRes, setEditRes] = useState<Resource | null>(null);
  const [showResEditor, setShowResEditor] = useState(false);
  const [editZoom, setEditZoom] = useState<ZoomLink | null>(null);
  const [showZoomEditor, setShowZoomEditor] = useState(false);
  const [editSop, setEditSop] = useState<SOP | null>(null);
  const [showSopEditor, setShowSopEditor] = useState(false);
  const [showDriveEditor, setShowDriveEditor] = useState(false);
  const [driveUrl, setDriveUrl] = useState(zoomData?.driveLink || "");
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const saveRes = (r: Resource) => {
    const idx = resources.findIndex((x) => x.id === r.id);
    if (idx >= 0) { const u = [...resources]; u[idx] = r; saveResources(u); }
    else saveResources([...resources, r]);
    flash(idx >= 0 ? "Updated" : "Added");
  };

  const delRes = (id: string) => { saveResources(resources.filter((r) => r.id !== id)); flash("Removed"); };
  const togglePin = (id: string) => saveResources(resources.map((r) => r.id === id ? { ...r, pinned: !r.pinned } : r));
  const cycleVis = (id: string) => {
    const vs = ["public", "internal", "restricted"];
    saveResources(resources.map((r) => r.id === id ? { ...r, visibility: vs[(vs.indexOf(r.visibility) + 1) % vs.length] } : r));
  };

  const saveZoomLink = (l: ZoomLink) => {
    if (!zoomData) return;
    const idx = zoomData.links.findIndex((x) => x.id === l.id);
    const links = idx >= 0 ? zoomData.links.map((x, i) => (i === idx ? l : x)) : [...zoomData.links, l];
    saveZoom({ ...zoomData, links });
    flash(idx >= 0 ? "Zoom link updated" : "Zoom link added");
  };

  const delZoomLink = (id: string) => {
    if (!zoomData) return;
    saveZoom({ ...zoomData, links: zoomData.links.filter((l) => l.id !== id) });
    flash("Removed");
  };

  // SOPs
  const saveSop = (s: SOP) => {
    const idx = sops.findIndex((x) => x.id === s.id);
    if (idx >= 0) { const u = [...sops]; u[idx] = s; saveSops(u); }
    else saveSops([...sops, s]);
    flash(idx >= 0 ? "SOP updated" : "SOP added");
  };
  const delSop = (id: string) => { saveSops(sops.filter((s) => s.id !== id)); flash("Removed"); };

  return (
    <div>
      {toast && (
        <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000, padding: "12px 24px", background: "#1a1714", color: "#fff", borderRadius: 12, fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>✓ {toast}</div>
      )}

      <ResourceEditorModal open={showResEditor} onClose={() => { setShowResEditor(false); setEditRes(null); }} resource={editRes} onSave={saveRes} deptKey={deptKey} />
      <ZoomEditorModal open={showZoomEditor} onClose={() => { setShowZoomEditor(false); setEditZoom(null); }} link={editZoom} onSave={saveZoomLink} deptKey={deptKey} />
      <SOPEditorModal open={showSopEditor} onClose={() => { setShowSopEditor(false); setEditSop(null); }} sop={editSop} onSave={saveSop} />

      {/* Drive editor inline */}
      <Modal open={showDriveEditor} onClose={() => setShowDriveEditor(false)} title="Edit Drive Link" width={460}>
        <InputField label="Google Drive URL" value={driveUrl} onChange={setDriveUrl} placeholder="https://drive.google.com/…" />
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Btn onClick={() => setShowDriveEditor(false)}>Cancel</Btn>
          <Btn onClick={() => { if (zoomData) { saveZoom({ ...zoomData, driveLink: driveUrl }); flash("Drive link updated"); } setShowDriveEditor(false); }} bg="#6e5494" color="#fff" disabled={!driveUrl.trim()}>Save</Btn>
        </div>
      </Modal>

      {/* Resources */}
      <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", overflow: "hidden", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid #e8e4df" }}>
          <h4 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 700 }}>📄 Resources ({resources.length})</h4>
          <Btn onClick={() => { setEditRes(null); setShowResEditor(true); }} bg={dept.color} color="#fff" small>+ Add</Btn>
        </div>
        <div style={{ maxHeight: 400, overflowY: "auto" }}>
          {resources.map((r) => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderBottom: "1px solid #f5f3f0" }}>
              <TypeIcon type={r.type} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.name}</p>
                <div style={{ display: "flex", gap: 4, marginTop: 3 }}>
                  <VisibilityBadge visibility={r.visibility} />
                  <FormatBadge format={r.format} />
                  {r.pinned && <Badge color="#9a6700" bg="#fff8c5">📌</Badge>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                <button onClick={() => togglePin(r.id)} style={{ background: "none", border: "1px solid #e8e4df", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>{r.pinned ? "📌" : "📍"}</button>
                <button onClick={() => cycleVis(r.id)} style={{ background: "none", border: "1px solid #e8e4df", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>
                  {r.visibility === "public" ? "🟢" : r.visibility === "internal" ? "🟡" : "🔴"}
                </button>
                <button onClick={() => { setEditRes(r); setShowResEditor(true); }} style={{ background: "none", border: "1px solid #e8e4df", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>✏️</button>
                <button onClick={() => delRes(r.id)} style={{ background: "none", border: "1px solid #ffebe9", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>🗑️</button>
              </div>
            </div>
          ))}
          {resources.length === 0 && <div style={{ padding: 32, textAlign: "center", color: "#9a958e", fontFamily: "'DM Sans'" }}>No resources yet.</div>}
        </div>
      </div>


      {/* SOPs */}
      <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", overflow: "hidden", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid #e8e4df" }}>
          <h4 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 700 }}>📋 SOPs ({sops.length})</h4>
          <Btn onClick={() => { setEditSop(null); setShowSopEditor(true); }} bg={dept.color} color="#fff" small>+ Add SOP</Btn>
        </div>
        <div style={{ maxHeight: 300, overflowY: "auto" }}>
          {sops.map(s => (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderBottom: "1px solid #f5f3f0" }}>
              <span style={{ fontSize: 16 }}>📋</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.name}</p>
                <p style={{ margin: "2px 0 0", fontFamily: "'DM Sans'", fontSize: 11, color: "#9a958e" }}>Updated: {s.lastUpdated}</p>
              </div>
              <Badge color="#1a7f37" bg="#dafbe1">Always Public</Badge>
              <button onClick={() => { setEditSop(s); setShowSopEditor(true); }} style={{ background: "none", border: "1px solid #e8e4df", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>✏️</button>
              <button onClick={() => delSop(s.id)} style={{ background: "none", border: "1px solid #ffebe9", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>🗑️</button>
            </div>
          ))}
          {sops.length === 0 && <div style={{ padding: 32, textAlign: "center", color: "#9a958e", fontFamily: "'DM Sans'" }}>No SOPs yet.</div>}
        </div>
      </div>

      {/* Zoom */}
      {dept.hasZoom && zoomData && (
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid #e8e4df" }}>
            <h4 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 700 }}>📹 Zoom Links ({zoomData.links.length})</h4>
            <div style={{ display: "flex", gap: 8 }}>
              <Btn onClick={() => { setDriveUrl(zoomData.driveLink); setShowDriveEditor(true); }} bg="#f5f0ff" color="#6e5494" small>🎥 Drive</Btn>
              <Btn onClick={() => { setEditZoom(null); setShowZoomEditor(true); }} bg={dept.color} color="#fff" small>+ Add</Btn>
            </div>
          </div>
          {zoomData.links.map((l) => (
            <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderBottom: "1px solid #f5f3f0" }}>
              <span>📹</span>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                  <span style={{ fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 500 }}>{l.name}</span>
                  {l.type === "statutory" && <Badge color="#0550ae" bg="#ddf4ff">Statutory</Badge>}
                </div>
                <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 11, color: "#9a958e" }}>{l.schedule}</p>
              </div>
              <button onClick={() => { setEditZoom(l); setShowZoomEditor(true); }} style={{ background: "none", border: "1px solid #e8e4df", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>✏️</button>
              <button onClick={() => delZoomLink(l.id)} style={{ background: "none", border: "1px solid #ffebe9", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>🗑️</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── RESOURCE CARD ─────────────────────────────────────────────────────

function ResourceCard({ resource, dept }: { resource: Resource; dept: Department }) {
  const [h, setH] = useState(false);
  return (
    <a
      href={resource.url} target="_blank" rel="noreferrer"
      onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)}
      style={{
        display: "block", padding: "14px 16px", borderRadius: 12, background: "#fff",
        border: `1px solid ${h ? dept.color + "50" : "#e8e4df"}`, transition: "all 0.2s ease",
        textDecoration: "none", boxShadow: h ? `0 2px 12px ${dept.color}15` : "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <TypeIcon type={resource.type} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: "0 0 6px", fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, color: "#1a1714", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{resource.name}</p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <VisibilityBadge visibility={resource.visibility} />
            <FormatBadge format={resource.format} />
          </div>
        </div>
      </div>
    </a>
  );
}

// ─── DEPARTMENT LIBRARY ────────────────────────────────────────────────

function DepartmentLibrary({ deptKey, onBack }: { deptKey: string; onBack: () => void }) {
  const dept = DEPARTMENTS[deptKey];
  const { resources, zoomData, sops, loaded, saveResources, saveZoom, saveSops } = useDeptData(deptKey);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [activeTab, setActiveTab] = useState("resources");
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [pubAccess, setPubAccess] = useState(!dept.restricted);

  if (!loaded) return <div style={{ padding: 40, textAlign: "center", fontFamily: "'DM Sans'", color: "#9a958e" }}>Loading…</div>;

  if (dept.restricted && !pubAccess && !isAdmin) {
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        <PasscodeModal open={showPass} onClose={() => setShowPass(false)} deptKey={deptKey} onSuccess={() => { setIsAdmin(true); setPubAccess(true); setShowPass(false); }} />
        <div style={{ maxWidth: 420, margin: "0 auto", padding: 48, background: "#fff", borderRadius: 20, border: "1px solid #e8e4df" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🔒</div>
          <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 28, margin: "0 0 8px" }}>Restricted Library</h2>
          <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "#7a756e", margin: "0 0 24px", lineHeight: 1.6 }}>
            <strong>{dept.name}</strong> contains sensitive files. Some public files may still be viewable.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Btn onClick={onBack}>← Back</Btn>
            <Btn onClick={() => setPubAccess(true)} bg={dept.color} color="#fff">Public Files</Btn>
            <Btn onClick={() => setShowPass(true)} bg="#1a1714" color="#fff">🔐 Admin</Btn>
          </div>
        </div>
      </div>
    );
  }

  const visible = resources.filter((r) => (dept.restricted && !isAdmin ? r.visibility === "public" : true));
  const filtered = visible.filter((r) => r.name.toLowerCase().includes(search.toLowerCase()) && (filterType === "all" || r.type === filterType));
  const pinned = filtered.filter((r) => r.pinned);
  const unpinned = filtered.filter((r) => !r.pinned);
  const types = [...new Set(resources.map((r) => r.type))];

  const tabs = [
    { key: "resources", label: "Resources", count: visible.length },
    { key: "sops", label: "SOPs", count: sops.length },
    ...(dept.hasZoom ? [{ key: "zoom", label: "Zoom" }] : []),
    ...(dept.hasZoom ? [{ key: "recordings", label: "Recordings" }] : []),
    ...(isAdmin ? [{ key: "admin", label: "⚙ Admin" }] : []),
  ];

  return (
    <div>
      <PasscodeModal open={showPass} onClose={() => setShowPass(false)} deptKey={deptKey} onSuccess={() => { setIsAdmin(true); setPubAccess(true); setShowPass(false); }} />

      <div style={{ background: `linear-gradient(135deg, ${dept.color}15, ${dept.color}08)`, borderRadius: 20, padding: "28px 28px 20px", marginBottom: 24, border: `1px solid ${dept.color}25` }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div>
            <button onClick={onBack} style={{ background: "none", border: "none", fontFamily: "'DM Sans'", fontSize: 12, color: "#7a756e", cursor: "pointer", padding: 0, marginBottom: 12 }}>← All Departments</button>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 8 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, background: `linear-gradient(135deg, ${dept.color}, ${dept.color}cc)`, boxShadow: `0 4px 16px ${dept.color}40` }}>{dept.icon}</div>
              <div>
                <h2 style={{ margin: 0, fontFamily: "'Instrument Serif', serif", fontSize: 28 }}>{dept.name}</h2>
                <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 13, color: "#7a756e" }}>{dept.description}</p>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 24 }}>
            {isAdmin && <Badge color="#1a7f37" bg="#dafbe1">✓ Admin Mode</Badge>}
            {dept.restricted && !isAdmin && <Badge color="#cf222e" bg="#ffebe9">🔒 Restricted</Badge>}
            {!isAdmin ? (
              <button onClick={() => setShowPass(true)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 20, background: "#1a1714", color: "#e8e4df", border: "none", cursor: "pointer", fontFamily: "'DM Sans'", fontSize: 11, fontWeight: 600 }}>🔐 Admin</button>
            ) : (
              <button onClick={() => setIsAdmin(false)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 20, background: "#f5f3f0", color: "#7a756e", border: "1px solid #d0ccc7", cursor: "pointer", fontFamily: "'DM Sans'", fontSize: 11, fontWeight: 600 }}>Lock</button>
            )}
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, marginTop: 18, background: "#fff", borderRadius: 12, padding: 4, border: "1px solid #e8e4df", flexWrap: "wrap" }}>
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
              flex: 1, minWidth: 80, padding: "9px 14px", borderRadius: 10, border: "none",
              background: activeTab === t.key ? (t.key === "admin" ? "#1a1714" : dept.color) : "transparent",
              color: activeTab === t.key ? "#fff" : "#7a756e",
              fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, cursor: "pointer",
            }}>{t.label} {t.count !== undefined ? `(${t.count})` : ""}</button>
          ))}
        </div>
      </div>

      {activeTab === "resources" && (
        <>
          <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
              <input type="text" placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: "100%", padding: "10px 16px 10px 36px", borderRadius: 10, border: "1px solid #d0ccc7", fontFamily: "'DM Sans'", fontSize: 13, background: "#fff" }} />
              <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 14, opacity: 0.4 }}>🔍</span>
            </div>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} style={{ padding: "10px 16px", borderRadius: 10, border: "1px solid #d0ccc7", fontFamily: "'DM Sans'", fontSize: 13, background: "#fff", cursor: "pointer" }}>
              <option value="all">All Types</option>
              {types.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
          </div>
          {pinned.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <h4 style={{ fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 700, color: "#9a958e", textTransform: "uppercase", letterSpacing: 1, margin: "0 0 12px" }}>📌 Pinned</h4>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
                {pinned.map((r) => <ResourceCard key={r.id} resource={r} dept={dept} />)}
              </div>
            </div>
          )}
          <h4 style={{ fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 700, color: "#9a958e", textTransform: "uppercase", letterSpacing: 1, margin: "0 0 12px" }}>All Resources</h4>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
            {unpinned.map((r) => <ResourceCard key={r.id} resource={r} dept={dept} />)}
          </div>
          {filtered.length === 0 && <div style={{ textAlign: "center", padding: 40, color: "#9a958e", fontFamily: "'DM Sans'" }}>No resources found.</div>}
        </>
      )}

      {activeTab === "sops" && (
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", overflow: "hidden" }}>
          <div style={{ padding: "18px 24px", borderBottom: "1px solid #e8e4df" }}>
            <h4 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 700 }}>📋 {dept.name} SOPs</h4>
            <p style={{ margin: "4px 0 0", fontFamily: "'DM Sans'", fontSize: 12, color: "#9a958e" }}>Standard Operating Procedures — always public, accessible to all staff</p>
          </div>
          <div style={{ padding: "8px 12px 12px" }}>
            {sops.map(sop => (
              <a key={sop.id} href={sop.url} target="_blank" rel="noreferrer" style={{ display: "block", padding: "14px 16px", margin: "4px 0", borderRadius: 10, textDecoration: "none", background: "#faf9f7", border: "1px solid #e8e4df" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <span style={{ fontSize: 16 }}>📋</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: "0 0 4px", fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, color: "#1a1714" }}>{sop.name}</p>
                    <p style={{ margin: "0 0 4px", fontFamily: "'DM Sans'", fontSize: 12, color: "#7a756e", lineHeight: 1.4 }}>{sop.description}</p>
                    <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 10, color: "#9a958e" }}>Updated: {sop.lastUpdated}</p>
                  </div>
                  <span style={{ fontFamily: "'DM Sans'", fontSize: 12, color: dept.color, fontWeight: 600 }}>Open ↗</span>
                </div>
              </a>
            ))}
            {sops.length === 0 && <p style={{ padding: 20, textAlign: "center", fontFamily: "'DM Sans'", fontSize: 13, color: "#9a958e" }}>No SOPs published yet.</p>}
          </div>
        </div>
      )}

      {activeTab === "zoom" && zoomData && <ZoomPanel deptKey={deptKey} zoomData={zoomData} />}
      {activeTab === "recordings" && zoomData && (
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", padding: 24, textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎥</div>
          <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, margin: "0 0 8px" }}>{dept.name} Recordings</h3>
          <p style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "#7a756e", margin: "0 0 20px" }}>Host: <strong>{dept.zoomHost}</strong></p>
          <a href={zoomData.driveLink} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 28px", borderRadius: 12, background: dept.color, color: "#fff", textDecoration: "none", fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 600 }}>Open Google Drive ↗</a>
          <div style={{ marginTop: 24, background: "#faf9f7", borderRadius: 12, padding: 20, border: "1px solid #e8e4df", textAlign: "left" }}>
            <h4 style={{ margin: "0 0 12px", fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600 }}>All Recording Drives</h4>
            {Object.keys(DEFAULT_ZOOM).map((k) => {
              const zd = Storage.get(`zoom_${k}`) || DEFAULT_ZOOM[k];
              return (
                <a key={k} href={zd.driveLink} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", marginBottom: 6, borderRadius: 10, background: k === deptKey ? `${DEPARTMENTS[k].color}12` : "#fff", border: `1px solid ${k === deptKey ? DEPARTMENTS[k].color + "30" : "#e8e4df"}`, textDecoration: "none" }}>
                  <span style={{ fontSize: 20 }}>{DEPARTMENTS[k].icon}</span>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, color: "#1a1714" }}>{DEPARTMENTS[k].name}</span>
                    <span style={{ fontFamily: "'DM Sans'", fontSize: 11, color: "#9a958e", display: "block" }}>{DEPARTMENTS[k].zoomHost}</span>
                  </div>
                  <span style={{ fontFamily: "'DM Sans'", fontSize: 12, color: DEPARTMENTS[k].color, fontWeight: 600 }}>Open ↗</span>
                </a>
              );
            })}
          </div>
        </div>
      )}
      {activeTab === "admin" && isAdmin && <AdminPanel deptKey={deptKey} resources={resources} zoomData={zoomData} sops={sops} saveResources={saveResources} saveZoom={saveZoom} saveSops={saveSops} />}
    </div>
  );
}



// ─── TOOLS HUB ─────────────────────────────────────────────────────

function ToolsHub({ tools, saveTools }: { tools: Tool[]; saveTools: (t: Tool[]) => void }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [editTool, setEditTool] = useState<Tool | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState("all");
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2500); };

  const saveTool = (t: Tool) => {
    const i = tools.findIndex(x => x.id === t.id);
    if (i >= 0) { const u = [...tools]; u[i] = t; saveTools(u); }
    else saveTools([...tools, t]);
    flash(i >= 0 ? "Tool updated" : "Tool added");
  };
  const delTool = (id: string) => { saveTools(tools.filter(t => t.id !== id)); flash("Removed"); };

  const categories = [...new Set(tools.map(t => t.category))];
  const filtered = filterCat === "all" ? tools : tools.filter(t => t.category === filterCat);

  return (
    <div>
      {toast && <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000, padding: "12px 24px", background: "#1a1714", color: "#fff", borderRadius: 12, fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>✓ {toast}</div>}
      <PasscodeModal open={showPass} onClose={() => setShowPass(false)} deptKey="technology" onSuccess={() => { setIsAdmin(true); setShowPass(false); }} label="Tools Admin (Technology)" />
      <ToolEditorModal open={showEditor} onClose={() => { setShowEditor(false); setEditTool(null); }} tool={editTool} onSave={saveTool} />

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 28, margin: "0 0 6px" }}>SPPG Toolbox</h2>
          <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "#7a756e", margin: 0 }}>All the platforms and tools SPPG uses for day-to-day operations.</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {isAdmin && <Btn onClick={() => { setEditTool(null); setShowEditor(true); }} bg="#0A84FF" color="#fff" small>+ Add Tool</Btn>}
          {!isAdmin ? (
            <button onClick={() => setShowPass(true)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 20, background: "#1a1714", color: "#e8e4df", border: "none", cursor: "pointer", fontFamily: "'DM Sans'", fontSize: 11, fontWeight: 600 }}>🔐 Manage Tools</button>
          ) : (
            <button onClick={() => setIsAdmin(false)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 20, background: "#dafbe1", color: "#1a7f37", border: "none", cursor: "pointer", fontFamily: "'DM Sans'", fontSize: 11, fontWeight: 600 }}>✓ Admin Mode — Lock</button>
          )}
        </div>
      </div>

      {/* Category filter */}
      <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
        <button onClick={() => setFilterCat("all")} style={{ padding: "6px 14px", borderRadius: 20, border: filterCat === "all" ? "2px solid #1a1714" : "1px solid #d0ccc7", background: filterCat === "all" ? "#1a1714" : "#fff", color: filterCat === "all" ? "#fff" : "#5a554e", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>All ({tools.length})</button>
        {categories.map(cat => {
          const count = tools.filter(t => t.category === cat).length;
          return <button key={cat} onClick={() => setFilterCat(cat)} style={{ padding: "6px 14px", borderRadius: 20, border: filterCat === cat ? "2px solid #1a1714" : "1px solid #d0ccc7", background: filterCat === cat ? "#1a1714" : "#fff", color: filterCat === cat ? "#fff" : "#5a554e", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>{cat} ({count})</button>;
        })}
      </div>

      {/* Tools grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
        {filtered.map(tool => (
          <div key={tool.id} style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", overflow: "hidden", transition: "all 0.2s ease", position: "relative" }}>
            <a href={tool.url} target="_blank" rel="noreferrer" style={{ display: "block", padding: "20px 18px", textDecoration: "none" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, background: "#f5f3f0", flexShrink: 0 }}>{tool.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <h4 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 700, color: "#1a1714" }}>{tool.name}</h4>
                    <Badge color="#0550ae" bg="#ddf4ff">{tool.category}</Badge>
                  </div>
                  <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 12, color: "#7a756e", lineHeight: 1.5 }}>{tool.description}</p>
                </div>
                <span style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#0A84FF", fontWeight: 600, flexShrink: 0 }}>↗</span>
              </div>
            </a>
            {isAdmin && (
              <div style={{ padding: "0 18px 14px", display: "flex", gap: 4 }}>
                <button onClick={() => { setEditTool(tool); setShowEditor(true); }} style={{ background: "none", border: "1px solid #e8e4df", borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 11, fontFamily: "'DM Sans'" }}>✏️ Edit</button>
                <button onClick={() => delTool(tool.id)} style={{ background: "none", border: "1px solid #ffebe9", borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontSize: 11, fontFamily: "'DM Sans'", color: "#cf222e" }}>🗑️ Remove</button>
              </div>
            )}
          </div>
        ))}
      </div>
      {filtered.length === 0 && <div style={{ textAlign: "center", padding: 40, color: "#9a958e", fontFamily: "'DM Sans'", fontSize: 14 }}>No tools in this category.</div>}
    </div>
  );
}

// ─── SOPs HUB (public, read-only) ─────────────────────────────────────

function SOPsHub() {
  const [allSops, setAllSops] = useState<Record<string, SOP[]>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  useEffect(() => { const a: Record<string, SOP[]> = {}; Object.keys(DEPARTMENTS).forEach(k => { a[k] = Storage.get(`sops_${k}`) || DEFAULT_SOPS[k] || []; }); setAllSops(a); }, []);
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 28, margin: "0 0 6px" }}>Standard Operating Procedures</h2>
        <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "#7a756e", margin: 0 }}>SOPs across all departments — always public, accessible to all staff.</p>
      </div>
      {Object.entries(DEPARTMENTS).map(([k, dept]) => {
        const ds = allSops[k] || []; const isOpen = expanded === k;
        return (
          <div key={k} style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", marginBottom: 12, overflow: "hidden" }}>
            <div onClick={() => setExpanded(isOpen ? null : k)} style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", background: isOpen ? `${dept.color}08` : "#fff", borderBottom: isOpen ? "1px solid #e8e4df" : "none" }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, background: `linear-gradient(135deg, ${dept.color}, ${dept.color}bb)` }}>{dept.icon}</div>
              <div style={{ flex: 1 }}><h4 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 700 }}>{dept.name}</h4><p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 12, color: "#9a958e" }}>{ds.length} SOP{ds.length !== 1 ? "s" : ""}</p></div>
              <span style={{ fontSize: 14, color: "#9a958e", transition: "transform 0.2s", transform: isOpen ? "rotate(180deg)" : "none" }}>▼</span>
            </div>
            {isOpen && <div style={{ padding: "8px 12px 12px" }}>
              {ds.map(sop => (
                <a key={sop.id} href={sop.url} target="_blank" rel="noreferrer" style={{ display: "block", padding: "14px 16px", margin: "4px 0", borderRadius: 10, textDecoration: "none", background: "#faf9f7", border: "1px solid #e8e4df" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <span style={{ fontSize: 16 }}>📋</span>
                    <div style={{ flex: 1 }}><p style={{ margin: "0 0 4px", fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, color: "#1a1714" }}>{sop.name}</p><p style={{ margin: "0 0 4px", fontFamily: "'DM Sans'", fontSize: 12, color: "#7a756e", lineHeight: 1.4 }}>{sop.description}</p><p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 10, color: "#9a958e" }}>Updated: {sop.lastUpdated}</p></div>
                    <span style={{ fontFamily: "'DM Sans'", fontSize: 12, color: dept.color, fontWeight: 600, flexShrink: 0 }}>Open ↗</span>
                  </div>
                </a>
              ))}
              {ds.length === 0 && <p style={{ padding: 20, textAlign: "center", fontFamily: "'DM Sans'", fontSize: 13, color: "#9a958e" }}>No SOPs published yet.</p>}
            </div>}
          </div>
        );
      })}
    </div>
  );
}

// ─── EXPERIENCE LEAD DASHBOARD ─────────────────────────────────────────

function ExperienceLeadDashboard({ events, saveEvents, onBack }: { events: SPPGEvent[]; saveEvents: (e: SPPGEvent[]) => void; onBack: () => void; }) {
  const [editEvent, setEditEvent] = useState<SPPGEvent | null>(null);
  const [showEventEd, setShowEventEd] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"calendar" | "events" | "sops">("calendar");
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2500); };
  const saveEvent = (e: SPPGEvent) => { const i = events.findIndex(x => x.id === e.id); if (i >= 0) { const u = [...events]; u[i] = e; saveEvents(u); } else saveEvents([...events, e]); flash(i >= 0 ? "Event updated" : "Event added"); };
  const delEvent = (id: string) => { saveEvents(events.filter(e => e.id !== id)); flash("Event removed"); };

  return (
    <div>
      {toast && <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000, padding: "12px 24px", background: "#1a1714", color: "#fff", borderRadius: 12, fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, boxShadow: "0 8px 32px rgba(0,0,0,0.2)" }}>✓ {toast}</div>}
      <EventEditorModal open={showEventEd} onClose={() => { setShowEventEd(false); setEditEvent(null); }} event={editEvent} onSave={saveEvent} />
      <div style={{ background: "linear-gradient(135deg, #FF2D5515, #FF9F0A10)", borderRadius: 20, padding: "28px 28px 20px", marginBottom: 24, border: "1px solid #FF2D5525" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", fontFamily: "'DM Sans'", fontSize: 12, color: "#7a756e", cursor: "pointer", padding: 0, marginBottom: 12 }}>← Back to Dashboard</button>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, background: "linear-gradient(135deg, #FF2D55, #FF9F0A)", boxShadow: "0 4px 16px rgba(255,45,85,0.3)" }}>🎯</div>
          <div><h2 style={{ margin: 0, fontFamily: "'Instrument Serif', serif", fontSize: 28 }}>Experience Lead</h2><p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 13, color: "#7a756e" }}>Calendar management, event coordination & SOP oversight</p></div>
        </div>
        <div style={{ display: "flex", gap: 4, background: "#fff", borderRadius: 12, padding: 4, border: "1px solid #e8e4df" }}>
          {([["calendar", "📅 Calendar"], ["events", "📋 Events"], ["sops", "📋 All SOPs"]] as const).map(([k, l]) => (
            <button key={k} onClick={() => setActiveTab(k)} style={{ flex: 1, padding: "9px 14px", borderRadius: 10, border: "none", background: activeTab === k ? "#1a1714" : "transparent", color: activeTab === k ? "#fff" : "#7a756e", fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{l}</button>
          ))}
        </div>
      </div>
      {activeTab === "calendar" && <SPPGCalendar events={events} isCalendarAdmin onAddEvent={() => { setEditEvent(null); setShowEventEd(true); }} onEditEvent={(e) => { setEditEvent(e); setShowEventEd(true); }} />}
      {activeTab === "events" && (
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid #e8e4df" }}>
            <h4 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 700 }}>All Events ({events.length})</h4>
            <Btn onClick={() => { setEditEvent(null); setShowEventEd(true); }} bg="#1a1714" color="#fff" small>+ Add Event</Btn>
          </div>
          <div style={{ maxHeight: 500, overflowY: "auto" }}>
            {[...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(ev => {
              const ed = new Date(ev.date); const past = ed < new Date(); const dept = DEPARTMENTS[ev.dept];
              return (
                <div key={ev.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "11px 20px", borderBottom: "1px solid #f5f3f0", opacity: past ? 0.4 : 1 }}>
                  <div style={{ width: 42, textAlign: "center", flexShrink: 0 }}><p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 10, fontWeight: 700, color: "#9a958e", textTransform: "uppercase" }}>{ed.toLocaleString("en", { month: "short" })}</p><p style={{ margin: 0, fontFamily: "'Instrument Serif', serif", fontSize: 20 }}>{ed.getDate()}</p></div>
                  <div style={{ flex: 1 }}><p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600 }}>{ev.title}</p><p style={{ margin: "2px 0 0", fontFamily: "'DM Sans'", fontSize: 11, color: "#9a958e" }}>{dept?.name}</p></div>
                  <Badge color={TYPE_COLORS[ev.type] ? "#fff" : "#666"} bg={TYPE_COLORS[ev.type] || "#eee"}>{ev.type}</Badge>
                  <button onClick={() => { setEditEvent(ev); setShowEventEd(true); }} style={{ background: "none", border: "1px solid #e8e4df", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>✏️</button>
                  <button onClick={() => delEvent(ev.id)} style={{ background: "none", border: "1px solid #ffebe9", borderRadius: 6, padding: "4px 8px", cursor: "pointer", fontSize: 12 }}>🗑️</button>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {activeTab === "sops" && <SOPsHub />}
    </div>
  );
}


// ─── LOGIN GATE ────────────────────────────────────────────────────

function LoginGate({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleLogin = () => {
    if (username === PLATFORM_USERNAME && password === PLATFORM_PASSWORD) {
      if (typeof window !== "undefined") sessionStorage.setItem("sppg_auth", "true");
      onLogin();
    } else {
      setError(true);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === "Enter") handleLogin(); };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "linear-gradient(160deg, #1a1714 0%, #2a2520 40%, #1a1714 100%)",
      fontFamily: "'DM Sans', sans-serif", padding: 24,
    }}>
      <div className="slide-up" style={{
        width: "100%", maxWidth: 420, background: "#fff", borderRadius: 24,
        boxShadow: "0 32px 80px rgba(0,0,0,0.3)", overflow: "hidden",
      }}>
        {/* Header with logo */}
        <div style={{
          padding: "36px 36px 24px", textAlign: "center",
          background: "linear-gradient(160deg, #f5f3f0, #fff)",
          borderBottom: "1px solid #e8e4df",
        }}>
          <img src="/sppg-logo.jpg" alt="SPPG" style={{ height: 60, marginBottom: 16, objectFit: "contain" }} />
          <h1 style={{
            fontFamily: "'Instrument Serif', serif", fontSize: 26, color: "#1a1714",
            margin: "0 0 4px", letterSpacing: -0.3,
          }}>Digital Secretariat</h1>
          <p style={{ fontFamily: "'DM Sans'", fontSize: 13, color: "#9a958e", margin: 0 }}>
            Internal Operations Hub
          </p>
        </div>

        {/* Login form */}
        <div style={{ padding: "28px 36px 36px" }}>
          <div style={{ transform: shake ? "translateX(-6px)" : "none", transition: "transform 0.1s ease" }}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 600, color: "#5a554e", marginBottom: 6 }}>Email</label>
              <input
                type="email" value={username} onChange={e => { setUsername(e.target.value); setError(false); }}
                onKeyDown={handleKeyDown}
                placeholder="your@email.com"
                style={{
                  width: "100%", padding: "12px 16px", borderRadius: 12,
                  border: error ? "1px solid #cf222e" : "1px solid #d0ccc7",
                  fontFamily: "'DM Sans'", fontSize: 14, background: "#faf9f7",
                  outline: "none", transition: "all 0.15s ease",
                }}
              />
            </div>
            <div style={{ marginBottom: 8 }}>
              <label style={{ display: "block", fontFamily: "'DM Sans'", fontSize: 12, fontWeight: 600, color: "#5a554e", marginBottom: 6 }}>Password</label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPw ? "text" : "password"} value={password}
                  onChange={e => { setPassword(e.target.value); setError(false); }}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter password"
                  style={{
                    width: "100%", padding: "12px 44px 12px 16px", borderRadius: 12,
                    border: error ? "1px solid #cf222e" : "1px solid #d0ccc7",
                    fontFamily: "'DM Sans'", fontSize: 14, background: "#faf9f7",
                    outline: "none", transition: "all 0.15s ease",
                  }}
                />
                <button onClick={() => setShowPw(!showPw)} style={{
                  position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", cursor: "pointer", fontSize: 16,
                  color: "#9a958e", padding: 0,
                }}>{showPw ? "🙈" : "👁️"}</button>
              </div>
            </div>
          </div>

          {error && (
            <p style={{ fontFamily: "'DM Sans'", fontSize: 12, color: "#cf222e", margin: "8px 0 0" }}>
              Invalid credentials. Please try again.
            </p>
          )}

          <button onClick={handleLogin} style={{
            width: "100%", padding: "13px 20px", borderRadius: 12, border: "none",
            background: "#1a1714", color: "#fff", fontFamily: "'DM Sans'",
            fontSize: 14, fontWeight: 600, cursor: "pointer", marginTop: 20,
            transition: "all 0.2s ease",
          }}>Sign In</button>

          <p style={{
            fontFamily: "'DM Sans'", fontSize: 11, color: "#b5b0a9", margin: "20px 0 0",
            textAlign: "center", lineHeight: 1.6,
          }}>
            Access is restricted to authorized SPPG staff only.
            <br />Contact the Technology department for credentials.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ──────────────────────────────────────────────────────────

export default function SPPGDigitalLibrary() {
  const [authed, setAuthed] = useState(false);

  // Check session on mount
  useEffect(() => {
    if (typeof window !== "undefined" && sessionStorage.getItem("sppg_auth") === "true") {
      setAuthed(true);
    }
  }, []);

  if (!authed) return <LoginGate onLogin={() => setAuthed(true)} />;

  return <SPPGMain />;
}

function SPPGMain() {
  const [view, setView] = useState("home");
  const [selDept, setSelDept] = useState<string | null>(null);
  const [gSearch, setGSearch] = useState("");
  const [section, setSection] = useState("departments");
  const [allRes, setAllRes] = useState<Record<string, Resource[]>>({});
  const { events, saveEvents } = useEvents();
  const { tools, saveTools } = useTools();
  const [isExpLead, setIsExpLead] = useState(false);
  const [showExpPass, setShowExpPass] = useState(false);

  useEffect(() => {
    const a: Record<string, Resource[]> = {};
    Object.keys(DEPARTMENTS).forEach((k) => { a[k] = Storage.get(`resources_${k}`) || DEFAULT_RESOURCES[k] || []; });
    setAllRes(a);
  }, [view]);

  const openDept = (k: string) => { setSelDept(k); setView("department"); };
  const goHome = () => { setView("home"); setSelDept(null); setSection("departments"); };

  const searchRes = gSearch.trim().length > 1
    ? Object.entries(allRes).flatMap(([dk, res]) => res.filter((r) => r.name.toLowerCase().includes(gSearch.toLowerCase())).map((r) => ({ ...r, deptKey: dk })))
    : [];

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: "#f5f3f0", minHeight: "100vh" }}>
      <PasscodeModal open={showExpPass} onClose={() => setShowExpPass(false)} onSuccess={() => { setIsExpLead(true); setShowExpPass(false); setView("experience_lead"); }} label="Experience Lead Access" />
      {/* NAV */}
      <div style={{ background: "#1a1714", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 56, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div onClick={goHome} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 10 }}>
            <img src="/sppg-logo.jpg" alt="SPPG" style={{ height: 32, borderRadius: 6, objectFit: "contain" }} />
            <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 19, color: "#fff" }}>SPPG Digital Secretariat</span>
          </div>
          <div style={{ width: 1, height: 22, background: "#3a3530", margin: "0 6px" }} />
          <span style={{ fontFamily: "'DM Sans'", fontSize: 10, color: "#7a756e", fontWeight: 500, letterSpacing: 0.5, textTransform: "uppercase" }}>Internal Operations Hub</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ position: "relative" }}>
          <input type="text" placeholder="Search…" value={gSearch} onChange={(e) => setGSearch(e.target.value)} style={{ width: 260, padding: "7px 14px 7px 32px", borderRadius: 10, border: "1px solid #3a3530", background: "#2a2520", color: "#e8e4df", fontFamily: "'DM Sans'", fontSize: 13, outline: "none" }} />
          <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", fontSize: 13, opacity: 0.4 }}>🔍</span>
          {searchRes.length > 0 && (
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 4, background: "#fff", borderRadius: 12, border: "1px solid #e8e4df", boxShadow: "0 12px 40px rgba(0,0,0,0.15)", maxHeight: 360, overflowY: "auto", zIndex: 200 }}>
              {searchRes.slice(0, 10).map((r) => (
                <div key={r.id} onClick={() => { openDept(r.deptKey); setGSearch(""); }} style={{ padding: "10px 16px", cursor: "pointer", borderBottom: "1px solid #f5f3f0", display: "flex", alignItems: "center", gap: 10 }}>
                  <span>{DEPARTMENTS[r.deptKey].icon}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "#1a1714" }}>{r.name}</p>
                    <p style={{ margin: 0, fontSize: 11, color: "#9a958e" }}>{DEPARTMENTS[r.deptKey].name}</p>
                  </div>
                  <VisibilityBadge visibility={r.visibility} />
                </div>
              ))}
            </div>
          )}
        </div>
        <button onClick={() => { if (typeof window !== "undefined") { sessionStorage.removeItem("sppg_auth"); window.location.reload(); } }} style={{ background: "none", border: "1px solid #3a3530", borderRadius: 8, padding: "6px 12px", fontFamily: "'DM Sans'", fontSize: 11, fontWeight: 500, color: "#9a958e", cursor: "pointer", whiteSpace: "nowrap" }}>Sign out</button>
        </div>
      </div>

      {/* BODY */}
      <div style={{ display: "flex", minHeight: "calc(100vh - 56px)" }}>
        {/* SIDEBAR */}
        <div style={{ width: 250, background: "#fff", borderRight: "1px solid #e8e4df", padding: "18px 0", flexShrink: 0, position: "sticky", top: 56, height: "calc(100vh - 56px)", overflowY: "auto" }}>
          <div style={{ padding: "0 14px", marginBottom: 14 }}>
            <button onClick={goHome} style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: "none", background: view === "home" ? "#1a1714" : "transparent", color: view === "home" ? "#fff" : "#5a554e", fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 8 }}>🏠 Dashboard</button>
          </div>
          <div style={{ padding: "0 14px" }}>
            <p style={{ fontFamily: "'DM Sans'", fontSize: 10, fontWeight: 700, color: "#9a958e", textTransform: "uppercase", letterSpacing: 1.2, margin: "0 0 8px", padding: "0 4px" }}>Departments</p>
            {Object.entries(DEPARTMENTS).map(([k, d]) => (
              <button key={k} onClick={() => openDept(k)} style={{ width: "100%", padding: "8px 12px", borderRadius: 10, border: "none", background: selDept === k ? `${d.color}15` : "transparent", color: selDept === k ? d.color : "#5a554e", fontFamily: "'DM Sans'", fontSize: 13, fontWeight: selDept === k ? 600 : 400, cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 10, marginBottom: 1 }}>
                <span style={{ fontSize: 15 }}>{d.icon}</span>
                <span style={{ flex: 1 }}>{d.name}</span>
                {d.restricted && <span style={{ fontSize: 10 }}>🔒</span>}
                {d.hasZoom && <span style={{ fontSize: 10 }}>📹</span>}
              </button>
            ))}
          </div>
          <div style={{ height: 1, background: "#e8e4df", margin: "14px 14px" }} />
          <div style={{ padding: "0 14px" }}>
            <p style={{ fontFamily: "'DM Sans'", fontSize: 10, fontWeight: 700, color: "#9a958e", textTransform: "uppercase", letterSpacing: 1.2, margin: "0 0 8px", padding: "0 4px" }}>Quick Access</p>
            {[
              { icon: "🛠️", label: "Toolbox", s: "tools" },
              { icon: "📋", label: "All SOPs", s: "sops" },
              { icon: "📹", label: "All Zoom Links", s: "zoom" },
              { icon: "🎥", label: "Zoom Recordings", s: "recordings" },
              { icon: "📅", label: "SPPG Calendar", s: "calendar" },
            ].map((it, i) => (
              <button key={i} onClick={() => { setSection(it.s); setView("home"); setSelDept(null); }} style={{ width: "100%", padding: "8px 12px", borderRadius: 10, border: "none", background: "transparent", color: "#5a554e", fontFamily: "'DM Sans'", fontSize: 13, cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 10, marginBottom: 1 }}><span style={{ fontSize: 14 }}>{it.icon}</span> {it.label}</button>
            ))}
          </div>

          <div style={{ height: 1, background: "#e8e4df", margin: "14px 14px" }} />
          <div style={{ padding: "0 14px" }}>
            <p style={{ fontFamily: "'DM Sans'", fontSize: 10, fontWeight: 700, color: "#9a958e", textTransform: "uppercase", letterSpacing: 1.2, margin: "0 0 8px", padding: "0 4px" }}>Special Access</p>
            <button onClick={() => { if (isExpLead) { setView("experience_lead"); } else { setShowExpPass(true); } }} style={{
              width: "100%", padding: "10px 12px", borderRadius: 10, border: "none",
              background: view === "experience_lead" ? "linear-gradient(135deg, #FF2D5520, #FF9F0A15)" : "transparent",
              color: view === "experience_lead" ? "#FF2D55" : "#5a554e",
              fontFamily: "'DM Sans'", fontSize: 13, fontWeight: view === "experience_lead" ? 600 : 400,
              cursor: "pointer", textAlign: "left" as const, display: "flex", alignItems: "center", gap: 10,
            }}>
              <span style={{ fontSize: 15 }}>🎯</span><span style={{ flex: 1 }}>Experience Lead</span>{!isExpLead && <span style={{ fontSize: 10 }}>🔐</span>}
            </button>
          </div>
          <div style={{ height: 1, background: "#e8e4df", margin: "14px 14px" }} />
          <div style={{ padding: "0 18px" }}>
            <div style={{ padding: "14px 16px", borderRadius: 12, background: "linear-gradient(135deg, #1a1714, #2a2520)" }}>
              <p style={{ margin: "0 0 4px", fontFamily: "'DM Sans'", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, color: "#FF9F0A" }}>SPPG</p>
              <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 11, color: "#9a958e", lineHeight: 1.5 }}>Empowering Africa&apos;s next generation of public leaders.</p>
            </div>
          </div>
        </div>

        {/* MAIN */}
        <div style={{ flex: 1, padding: "24px 28px", maxWidth: 960, overflowY: "auto" }}>
          {view === "experience_lead" && isExpLead ? (
            <div className="fade-in"><ExperienceLeadDashboard events={events} saveEvents={saveEvents} onBack={goHome} /></div>
          ) : view === "department" && selDept ? (
            <div className="fade-in"><DepartmentLibrary deptKey={selDept} onBack={goHome} /></div>
          ) : (
            <div className="fade-in">
              <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 36, margin: "0 0 6px", letterSpacing: -0.5 }}>Digital Secretariat</h1>
                <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "#7a756e", margin: 0 }}>Your centralized hub for documents, links, recordings, and resources across SPPG.</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
                {[
                  { l: "Departments", v: "7", i: "🏢", c: "#0A84FF" },
                  { l: "Resources", v: String(Object.values(allRes).flat().length), i: "📄", c: "#30D158" },
                  { l: "Zoom Rooms", v: String(Object.values(DEFAULT_ZOOM).flatMap((a) => a.links).length), i: "📹", c: "#BF5AF2" },
                  { l: "Tools", v: String(tools.length), i: "🛠️", c: "#FF9F0A" },
                ].map((s, i) => (
                  <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "16px 18px", border: "1px solid #e8e4df" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <div style={{ width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, background: `${s.c}15` }}>{s.i}</div>
                      <span style={{ fontFamily: "'DM Sans'", fontSize: 10, color: "#9a958e", fontWeight: 500, textTransform: "uppercase", letterSpacing: 0.5 }}>{s.l}</span>
                    </div>
                    <p style={{ margin: 0, fontFamily: "'Instrument Serif', serif", fontSize: 30 }}>{s.v}</p>
                  </div>
                ))}
              </div>

              {section === "departments" && (
                <>
                  <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, margin: "0 0 14px" }}>Department Libraries</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 12, marginBottom: 32 }}>
                    {Object.entries(DEPARTMENTS).map(([k, d]) => (
                      <div key={k} onClick={() => openDept(k)} style={{ background: "#fff", borderRadius: 16, padding: "20px 18px", cursor: "pointer", border: "1px solid #e8e4df", transition: "all 0.2s ease", position: "relative", overflow: "hidden" }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = d.color + "60"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "#e8e4df"; }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                          <div style={{ width: 42, height: 42, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, background: `linear-gradient(135deg, ${d.color}, ${d.color}bb)` }}>{d.icon}</div>
                          <div>
                            <h4 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 700 }}>{d.name}</h4>
                            <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 11, color: "#9a958e" }}>{(allRes[k] || []).length} resources</p>
                          </div>
                        </div>
                        <p style={{ margin: "0 0 10px", fontFamily: "'DM Sans'", fontSize: 12, color: "#7a756e", lineHeight: 1.5 }}>{d.description}</p>
                        <div style={{ display: "flex", gap: 6 }}>
                          {d.restricted ? <Badge color="#cf222e" bg="#ffebe9">🔒 Restricted</Badge> : <Badge color="#1a7f37" bg="#dafbe1">Open</Badge>}
                          {d.hasZoom && <Badge color="#6e5494" bg="#fbefff">📹 Zoom</Badge>}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {section === "tools" && (
                <><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}><div /><Btn onClick={() => setSection("departments")} small>← Back</Btn></div><ToolsHub tools={tools} saveTools={saveTools} /></>
              )}

              {section === "sops" && (
                <><div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}><div /><Btn onClick={() => setSection("departments")} small>← Back</Btn></div><SOPsHub /></>
              )}

              {section === "zoom" && (
                <>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                    <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, margin: 0 }}>All Zoom Links</h3>
                    <Btn onClick={() => setSection("departments")} small>← Back</Btn>
                  </div>
                  {Object.keys(DEFAULT_ZOOM).map((k) => {
                    const zd = Storage.get(`zoom_${k}`) || DEFAULT_ZOOM[k];
                    return <div key={k} style={{ marginBottom: 18 }}><ZoomPanel deptKey={k} zoomData={zd} /></div>;
                  })}
                </>
              )}

              {section === "recordings" && (
                <>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                    <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, margin: 0 }}>Zoom Recordings</h3>
                    <Btn onClick={() => setSection("departments")} small>← Back</Btn>
                  </div>
                  <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", padding: 24 }}>
                    <p style={{ fontFamily: "'DM Sans'", fontSize: 14, color: "#5a554e", margin: "0 0 20px", lineHeight: 1.6 }}>Recordings on Google Drive, organized by licensed Zoom user account.</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
                      {Object.keys(DEFAULT_ZOOM).map((k) => {
                        const zd = Storage.get(`zoom_${k}`) || DEFAULT_ZOOM[k];
                        return (
                          <a key={k} href={zd.driveLink} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 14, background: `${DEPARTMENTS[k].color}08`, border: `1px solid ${DEPARTMENTS[k].color}25`, textDecoration: "none" }}>
                            <div style={{ width: 42, height: 42, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, background: `linear-gradient(135deg, ${DEPARTMENTS[k].color}, ${DEPARTMENTS[k].color}bb)` }}>🎥</div>
                            <div>
                              <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600, color: "#1a1714" }}>{DEPARTMENTS[k].name}</p>
                              <p style={{ margin: "2px 0 0", fontFamily: "'DM Sans'", fontSize: 11, color: "#9a958e" }}>{DEPARTMENTS[k].zoomHost}</p>
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {(section === "departments" || section === "calendar") && (
                <>
                  {section === "calendar" && (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                      <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, margin: 0 }}>SPPG Calendar</h3>
                      <Btn onClick={() => setSection("departments")} small>← Back</Btn>
                    </div>
                  )}
                  {section === "departments" && <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, margin: "0 0 14px" }}>SPPG Calendar</h3>}
                  <SPPGCalendar events={events} />
                  <div style={{ marginTop: 18, background: "#fff", borderRadius: 16, border: "1px solid #e8e4df", overflow: "hidden" }}>
                    <div style={{ padding: "14px 20px", borderBottom: "1px solid #e8e4df" }}>
                      <h4 style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 14, fontWeight: 700 }}>Upcoming Events</h4>
                    </div>
                    <div style={{ maxHeight: 300, overflowY: "auto" }}>
                      {[...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((ev, i) => {
                        const ed = new Date(ev.date);
                        const past = ed < new Date();
                        return (
                          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "11px 20px", borderBottom: "1px solid #f5f3f0", opacity: past ? 0.4 : 1 }}>
                            <div style={{ width: 42, textAlign: "center", flexShrink: 0 }}>
                              <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 10, fontWeight: 700, color: "#9a958e", textTransform: "uppercase" }}>{ed.toLocaleString("en", { month: "short" })}</p>
                              <p style={{ margin: 0, fontFamily: "'Instrument Serif', serif", fontSize: 20 }}>{ed.getDate()}</p>
                            </div>
                            <div style={{ flex: 1 }}>
                              <p style={{ margin: 0, fontFamily: "'DM Sans'", fontSize: 13, fontWeight: 600 }}>{ev.title}</p>
                              <p style={{ margin: "2px 0 0", fontFamily: "'DM Sans'", fontSize: 11, color: "#9a958e" }}>{DEPARTMENTS[ev.dept]?.name}</p>
                            </div>
                            <Badge color={ev.type === "flagship" ? "#cf222e" : ev.type === "statutory" ? "#0550ae" : "#6e5494"} bg={ev.type === "flagship" ? "#ffebe9" : ev.type === "statutory" ? "#ddf4ff" : "#fbefff"}>{ev.type}</Badge>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
