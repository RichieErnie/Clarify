import type { ProjectStatus, TaskStatus } from "@prisma/client";

/**
 * Sample data for the Clarify demo.
 *
 * This file is intentionally pure — no Prisma client, no `server-only`, no
 * `new Date()` at module scope — so it can be imported from BOTH the Next.js
 * runtime (the demo-login action) and a plain Node script (`prisma/seed.ts`).
 *
 * Dates are expressed as integer day offsets, not concrete `Date`s, and turned
 * into real dates relative to "now" at seed time (see `lib/demo/reset.ts`). That
 * way the dashboard's "upcoming" and "recent" always look current, no matter
 * when the demo is seeded or reset.
 *
 * Everything here is fictional. Companies, people, and notes are invented;
 * emails use the reserved `.example` domain (RFC 2606 — can never resolve to a
 * real inbox) and phone numbers are masked (`XXX XXXX`), so nothing points to a
 * real business or person.
 */

/** The fixed demo account. `password` is plaintext here; it's hashed with bcrypt
 * before it ever touches the database (same as a real signup). The email uses
 * the reserved `.example` domain so it can't collide with a real address. */
export const DEMO_USER = {
  name: "Adaeze Okoro",
  email: "demo@clarify.example",
  password: "clarify-demo",
} as const;

// A small "team" that tasks get assigned to, for realism. All fictional.
const TEAM = {
  adaeze: "Adaeze Okoro", // the demo account owner
  emeka: "Emeka Bello",
  ngozi: "Ngozi Adeyemi",
  tunde: "Tunde Musa",
} as const;

export type TaskSeed = {
  title: string;
  description?: string;
  status: TaskStatus;
  assignee: string;
  /** Days from "now" until due; omit or null for no due date. */
  dueInDays?: number | null;
  /** Days before "now" the task was created — drives the dashboard ordering. */
  createdDaysAgo: number;
};

export type ProjectSeed = {
  name: string;
  description: string;
  status: ProjectStatus;
  /** Presence marks the project billed and records the amount. */
  billedTotal?: number;
  createdDaysAgo: number;
  tasks: TaskSeed[];
};

export type ClientSeed = {
  name: string;
  contactEmail: string;
  contactPhone?: string;
  notes: string;
  createdDaysAgo: number;
  projects: ProjectSeed[];
};

/**
 * The demo portfolio: 5 clients, 11 projects (a balanced spread of statuses so
 * the dashboard donut has all three segments and several billed totals), and 27
 * tasks with staggered creation dates and a run of near-term due dates so the
 * "Upcoming" and "Recent" lists are always populated.
 */
export const DEMO_CLIENTS: ClientSeed[] = [
  {
    name: "Zuma Ridge Coffee Roasters",
    contactEmail: "hello@zumaridge.example",
    contactPhone: "+234 803 XXX XXXX",
    notes:
      "Specialty coffee roaster in Abuja expanding into online wholesale. Prefers WhatsApp for quick updates; loops in their operations lead on anything touching fulfilment.",
    createdDaysAgo: 24,
    projects: [
      {
        name: "Brand refresh & packaging",
        description:
          "New visual identity and retail packaging for the flagship relaunch.",
        status: "DONE",
        billedTotal: 12500,
        createdDaysAgo: 22,
        tasks: [
          {
            title: "Finalize logo variations",
            status: "DONE",
            assignee: TEAM.emeka,
            createdDaysAgo: 20,
          },
          {
            title: "Deliver packaging print files",
            description: "Bag, box, and label dielines to the printer.",
            status: "DONE",
            assignee: TEAM.ngozi,
            createdDaysAgo: 16,
          },
          {
            title: "Brand guidelines PDF",
            status: "DONE",
            assignee: TEAM.emeka,
            createdDaysAgo: 14,
          },
        ],
      },
      {
        name: "E-commerce storefront",
        description:
          "Direct-to-consumer store with subscriptions and gift bundles.",
        status: "IN_PROGRESS",
        createdDaysAgo: 12,
        tasks: [
          {
            title: "Design homepage hero",
            status: "DONE",
            assignee: TEAM.emeka,
            createdDaysAgo: 10,
          },
          {
            title: "Set up product catalog",
            description: "Import SKUs, variants, and roast-level metadata.",
            status: "IN_PROGRESS",
            assignee: TEAM.adaeze,
            dueInDays: 2,
            createdDaysAgo: 8,
          },
          {
            title: "Payment gateway integration",
            status: "TODO",
            assignee: TEAM.ngozi,
            dueInDays: 6,
            createdDaysAgo: 5,
          },
          {
            title: "QA checkout flow",
            status: "TODO",
            assignee: TEAM.tunde,
            dueInDays: 9,
            createdDaysAgo: 3,
          },
        ],
      },
      {
        name: "Wholesale ordering portal",
        description:
          "Self-serve reordering for cafés and grocers, with net-30 terms.",
        status: "NOT_STARTED",
        createdDaysAgo: 4,
        tasks: [
          {
            title: "Gather wholesale requirements",
            status: "TODO",
            assignee: TEAM.adaeze,
            dueInDays: 4,
            createdDaysAgo: 2,
          },
          {
            title: "Draft data model",
            status: "TODO",
            assignee: TEAM.ngozi,
            createdDaysAgo: 2,
          },
        ],
      },
    ],
  },
  {
    name: "Lekki Strength Collective",
    contactEmail: "team@lekkistrength.example",
    contactPhone: "+234 806 XXX XXXX",
    notes:
      "Boutique gym with three branches across Lagos. Very responsive — wants a short check-in every week.",
    createdDaysAgo: 20,
    projects: [
      {
        name: "Membership app redesign",
        description:
          "Refreshed member app with a smoother onboarding and class booking.",
        status: "IN_PROGRESS",
        createdDaysAgo: 15,
        tasks: [
          {
            title: "User research interviews",
            status: "DONE",
            assignee: TEAM.tunde,
            createdDaysAgo: 13,
          },
          {
            title: "New onboarding flow",
            status: "IN_PROGRESS",
            assignee: TEAM.emeka,
            dueInDays: 3,
            createdDaysAgo: 6,
          },
          {
            title: "Accessibility pass",
            description: "Contrast, focus order, and screen-reader labels.",
            status: "TODO",
            assignee: TEAM.adaeze,
            dueInDays: 8,
            createdDaysAgo: 4,
          },
        ],
      },
      {
        name: "Class booking automation",
        description: "Automate waitlists and no-show handling across branches.",
        status: "NOT_STARTED",
        createdDaysAgo: 3,
        tasks: [
          {
            title: "Map current booking process",
            status: "TODO",
            assignee: TEAM.ngozi,
            dueInDays: 5,
            createdDaysAgo: 1,
          },
        ],
      },
    ],
  },
  {
    name: "Harmattan Legal Partners",
    contactEmail: "admin@harmattanlegal.example",
    contactPhone: "+234 809 XXX XXXX",
    notes:
      "Mid-size law firm, compliance-sensitive. Document decisions carefully and keep an audit trail.",
    createdDaysAgo: 18,
    projects: [
      {
        name: "Website accessibility audit",
        description: "WCAG 2.2 AA audit of the public site plus a fix plan.",
        status: "DONE",
        billedTotal: 6800,
        createdDaysAgo: 17,
        tasks: [
          {
            title: "WCAG 2.2 audit report",
            status: "DONE",
            assignee: TEAM.tunde,
            createdDaysAgo: 15,
          },
          {
            title: "Remediation handoff",
            status: "DONE",
            assignee: TEAM.adaeze,
            createdDaysAgo: 12,
          },
        ],
      },
      {
        name: "Client intake system",
        description:
          "Secure online intake with document upload and e-signatures.",
        status: "IN_PROGRESS",
        createdDaysAgo: 9,
        tasks: [
          {
            title: "Intake form schema",
            status: "DONE",
            assignee: TEAM.ngozi,
            createdDaysAgo: 8,
          },
          {
            title: "Secure document upload",
            description: "Virus scan on upload; encrypt at rest.",
            status: "IN_PROGRESS",
            assignee: TEAM.emeka,
            dueInDays: 7,
            createdDaysAgo: 5,
          },
          {
            title: "E-signature integration",
            status: "TODO",
            assignee: TEAM.adaeze,
            dueInDays: 12,
            createdDaysAgo: 2,
          },
        ],
      },
    ],
  },
  {
    name: "Savannah Greens Landscaping",
    contactEmail: "grow@savannahgreens.example",
    contactPhone: "+234 701 XXX XXXX",
    notes:
      "Seasonal business, busiest in the rainy season. The owner approves everything personally, so build in review time.",
    createdDaysAgo: 14,
    projects: [
      {
        name: "Seasonal campaign microsite",
        description: "Promo microsite with a booking request form.",
        status: "IN_PROGRESS",
        createdDaysAgo: 10,
        tasks: [
          {
            title: "Landing page copy",
            status: "IN_PROGRESS",
            assignee: TEAM.emeka,
            dueInDays: 1,
            createdDaysAgo: 4,
          },
          {
            title: "Photo shoot coordination",
            status: "TODO",
            assignee: TEAM.tunde,
            dueInDays: 10,
            createdDaysAgo: 3,
          },
        ],
      },
      {
        name: "CRM data migration",
        description: "Move legacy contacts and job history into the new CRM.",
        status: "DONE",
        billedTotal: 4200,
        createdDaysAgo: 13,
        tasks: [
          {
            title: "Export legacy contacts",
            status: "DONE",
            assignee: TEAM.ngozi,
            createdDaysAgo: 12,
          },
          {
            title: "Dedupe & import",
            status: "DONE",
            assignee: TEAM.adaeze,
            createdDaysAgo: 9,
          },
        ],
      },
    ],
  },
  {
    name: "Wuse Dental Studio",
    contactEmail: "frontdesk@wusedental.example",
    contactPhone: "+234 802 XXX XXXX",
    notes:
      "New client — two Abuja practices merging systems. Scope is still forming, so keep proposals modular.",
    createdDaysAgo: 8,
    projects: [
      {
        name: "Patient portal MVP",
        description:
          "Let patients view appointments and forms; privacy-conscious from day one (NDPA).",
        status: "NOT_STARTED",
        createdDaysAgo: 6,
        tasks: [
          {
            title: "Define MVP feature set",
            status: "TODO",
            assignee: TEAM.adaeze,
            dueInDays: 3,
            createdDaysAgo: 1,
          },
          {
            title: "Compliance checklist (NDPA)",
            status: "TODO",
            assignee: TEAM.tunde,
            dueInDays: 14,
            createdDaysAgo: 1,
          },
        ],
      },
      {
        name: "Appointment reminder system",
        description: "SMS and email reminders with easy opt-out handling.",
        status: "IN_PROGRESS",
        createdDaysAgo: 5,
        tasks: [
          {
            title: "SMS provider evaluation",
            status: "DONE",
            assignee: TEAM.ngozi,
            createdDaysAgo: 4,
          },
          {
            title: "Reminder scheduling logic",
            status: "IN_PROGRESS",
            assignee: TEAM.emeka,
            dueInDays: 2,
            createdDaysAgo: 0,
          },
          {
            title: "Opt-out handling",
            description: "Honor STOP replies and unsubscribe links.",
            status: "TODO",
            assignee: TEAM.adaeze,
            dueInDays: 6,
            createdDaysAgo: 0,
          },
        ],
      },
    ],
  },
];
