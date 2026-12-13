export type OfficePersonaId = "shai" | "nadav" | "reut" | "doron" | "shalev" | "yoed";

export type OfficeRole = "principal" | "partner" | "controller" | "team_lead" | "rep";

export type OfficeCapability =
  | "audit"
  | "approve_lock"
  | "approve_outbound"
  | "see_all_rows"
  | "see_override"
  | "see_company_profit"
  | "switch_entity"
  | "sales"
  | "redemptions"
  | "collections";

export type OfficePersona = {
  id: OfficePersonaId;
  name: string;
  role: OfficeRole;
  roleLabel: string;
  repKey: "doron" | "shalev" | "yoed" | null;
  /** Companies this person is licensed to sell in the demo. Null means every company. */
  blockedInsurers: string[];
};

export const PERSONAS: OfficePersona[] = [
  {
    id: "shai",
    name: "שי בר־און",
    role: "principal",
    roleLabel: "מנהל ראשי",
    repKey: null,
    blockedInsurers: [],
  },
  {
    id: "nadav",
    name: "נדב לוי",
    role: "partner",
    roleLabel: "שותף",
    repKey: null,
    blockedInsurers: [],
  },
  {
    id: "reut",
    name: "רעות",
    role: "controller",
    roleLabel: "תפעול ובקרת הבוס",
    repKey: null,
    blockedInsurers: [],
  },
  {
    id: "doron",
    name: "דורון שושני",
    role: "team_lead",
    roleLabel: "מכירות וניהול צוות",
    repKey: "doron",
    blockedInsurers: [],
  },
  {
    id: "shalev",
    name: "שלו צפניה",
    role: "rep",
    roleLabel: "נציג",
    repKey: "shalev",
    blockedInsurers: ["shlomo"],
  },
  {
    id: "yoed",
    name: "יועד",
    role: "rep",
    roleLabel: "נציג",
    repKey: "yoed",
    blockedInsurers: [],
  },
];

const CAPABILITIES: Record<OfficeRole, OfficeCapability[]> = {
  principal: [
    "audit",
    "approve_lock",
    "approve_outbound",
    "see_all_rows",
    "see_override",
    "see_company_profit",
    "switch_entity",
    "sales",
    "redemptions",
    "collections",
  ],
  partner: [
    "audit",
    "approve_lock",
    "see_all_rows",
    "see_override",
    "see_company_profit",
    "switch_entity",
    "sales",
    "redemptions",
    "collections",
  ],
  controller: [
    "audit",
    "see_all_rows",
    "see_override",
    "see_company_profit",
    "switch_entity",
    "sales",
    "redemptions",
    "collections",
  ],
  team_lead: ["see_override", "switch_entity", "sales", "redemptions", "collections"],
  rep: ["switch_entity", "sales", "redemptions", "collections"],
};

const REP_FALLBACK = PERSONAS.find((persona) => persona.id === "shalev")!;

/** Missing query means the demo opens as Shai. An unknown value does not. */
export function personaById(id: string | null | undefined): OfficePersona {
  if (id == null || id === "") return PERSONAS[0];
  return PERSONAS.find((persona) => persona.id === id) ?? REP_FALLBACK;
}

export function isKnownPersona(id: string | null | undefined): boolean {
  if (id == null || id === "") return true;
  return PERSONAS.some((persona) => persona.id === id);
}

export function can(persona: OfficePersona, capability: OfficeCapability): boolean {
  return CAPABILITIES[persona.role].includes(capability);
}

export function seesOwnRowsOnly(persona: OfficePersona): boolean {
  return !can(persona, "see_all_rows");
}

/** Managers see every rep. Doron sees his team. A rep sees only himself. */
export function visibleRepKeys(persona: OfficePersona): "all" | Array<"doron" | "shalev" | "yoed"> {
  if (can(persona, "see_all_rows")) return "all";
  if (persona.role === "team_lead") return ["doron", "shalev", "yoed"];
  return persona.repKey ? [persona.repKey] : [];
}

export function canSeeRep(persona: OfficePersona, repKey: "doron" | "shalev" | "yoed"): boolean {
  const keys = visibleRepKeys(persona);
  return keys === "all" || keys.includes(repKey);
}
