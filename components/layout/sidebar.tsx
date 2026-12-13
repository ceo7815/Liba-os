"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bot,
  Cable,
  Calculator,
  ChevronDown,
  Contact,
  KeyRound,
  LayoutDashboard,
  Landmark,
  BarChart3,
  Users,
  FileSpreadsheet,
  FileText,
  ListChecks,
  GraduationCap,
  Building2,
  LineChart,
  Megaphone,
  PieChart,
  Wallet,
} from "lucide-react";
import { LogoBadge } from "@/components/brand/logo-badge";
import { agents } from "@/lib/agents.config";
import { cn } from "@/lib/utils";
import type { Profile } from "@/lib/types";
import { EMPLOYEE_AGREEMENTS_PATH, EMPLOYEE_PAYROLL_PATH } from "@/lib/employees/access";
import {
  canAccessFinance,
  canAccessFinanceSection,
  canAccessSettledCommissions,
  EXPENSES_PATH,
  GENERAL_PNL_PATH,
  INSURANCE_AGREEMENTS_PATH,
  LEDGER_PATH,
  SETTLED_COMMISSIONS_PATH,
  SOURCE_PNL_PATH,
} from "@/lib/finance/access";
import {
  canAccessSalesDashboard,
  SALES_BY_SOURCE_PATH,
  SALES_EXCEL_REPORT_PATH,
  CAMPAIGNS_PATH,
} from "@/lib/sales-dashboard/access";
import { canViewFormulas, FORMULAS_PATH } from "@/lib/formulas/access";
import { canViewOffice } from "@/lib/office/access";
import { LEAD_CONTROL_PATH } from "@/lib/lead-control/rules";
import { activePath } from "@/lib/nav-path";
import { canViewInterfaces, INTERFACES_PATH } from "@/lib/interfaces/access";
import {
  canManageUsers,
  canViewAgents,
  canViewEmployeeAgreements,
  canViewEmployees,
  canViewVault,
} from "@/lib/permissions/access";
import {
  ACADEMY_CATALOG_PATH,
  ACADEMY_MANAGE_PATH,
  ACADEMY_PATH,
  ACADEMY_TEAM_PATH,
  canLearnAcademy,
  canManageAcademy,
  canViewAcademyTeam,
} from "@/lib/academy/access";

type SidebarProps = {
  profile: Profile;
  className?: string;
};

type OpenSection = "agents" | null;

function sectionFromPath(pathname: string): OpenSection {
  if (pathname === "/agents" || pathname.startsWith("/agents/")) return "agents";
  return null;
}

export function Sidebar({ profile, className }: SidebarProps) {
  const pathname = activePath(usePathname(), useSearchParams().get("view"));
  const showAgents = canViewAgents(profile);
  const showVault = canViewVault(profile);
  const showFinance = canAccessFinance(profile);
  const showSalesDashboard = canAccessSalesDashboard(profile);
  const showEmployees =
    canViewEmployees(profile) || canViewEmployeeAgreements(profile);
  const showUsers = canManageUsers(profile);
  const showFormulas = canViewFormulas(profile);
  const showInterfaces = canViewInterfaces(profile);
  const showPlGeneral = canAccessFinanceSection(profile, "finance.pl_general");
  const showSourcePnl = canAccessFinanceSection(profile, "finance.source_pnl");
  const showFixedExpenses = canAccessFinanceSection(
    profile,
    "finance.fixed_expenses",
  );
  const showInsurance = canAccessFinanceSection(profile, "finance.insurance");
  const showSettled = canAccessSettledCommissions(profile);
  const showOrganization = showUsers || showVault || showFormulas;
  const showAcademyLearn = canLearnAcademy(profile);
  const showAcademyTeam = canViewAcademyTeam(profile);
  const showAcademyManage = canManageAcademy(profile);
  const showAcademy = showAcademyLearn || showAcademyTeam || showAcademyManage;
  const showOffice = canViewOffice(profile);

  const agentsActive = pathname === "/agents" || pathname.startsWith("/agents/");
  const vaultActive = pathname === "/vault" || pathname.startsWith("/vault/");
  const generalPnlActive = pathname === GENERAL_PNL_PATH;
  const sourcePnlActive = pathname === SOURCE_PNL_PATH;
  const insuranceAgreementsActive = pathname === INSURANCE_AGREEMENTS_PATH;
  const settledActive = pathname === SETTLED_COMMISSIONS_PATH;
  const fixedExpensesActive =
    pathname === EXPENSES_PATH ||
    pathname.startsWith(`${EXPENSES_PATH}/`) ||
    pathname === "/finance/fixed-expenses";
  const employeeAgreementsActive = pathname === EMPLOYEE_AGREEMENTS_PATH;
  const payrollActive =
    pathname === EMPLOYEE_PAYROLL_PATH || pathname.startsWith(`${EMPLOYEE_PAYROLL_PATH}/`);
  const employeesActive = pathname === "/employees";
  const salesBySourceActive =
    pathname === SALES_BY_SOURCE_PATH ||
    pathname.startsWith(`${SALES_BY_SOURCE_PATH}/`);
  const salesExcelActive =
    pathname === SALES_EXCEL_REPORT_PATH ||
    pathname.startsWith(`${SALES_EXCEL_REPORT_PATH}/`);
  const campaignsActive =
    pathname === CAMPAIGNS_PATH || pathname.startsWith(`${CAMPAIGNS_PATH}/`);
  const leadControlActive =
    pathname === LEAD_CONTROL_PATH || pathname.startsWith(`${LEAD_CONTROL_PATH}/`);
  const academyHomeActive = pathname === ACADEMY_PATH;
  const academyCatalogActive =
    pathname === ACADEMY_CATALOG_PATH || pathname.startsWith(`${ACADEMY_CATALOG_PATH}/`);
  const academyTeamActive = pathname === ACADEMY_TEAM_PATH;
  const academyManageActive =
    pathname === ACADEMY_MANAGE_PATH || pathname.startsWith(`${ACADEMY_MANAGE_PATH}/`);
  const academyCourseActive =
    pathname.startsWith("/academy/courses/") ||
    pathname.startsWith("/academy/lessons/") ||
    pathname.startsWith("/academy/exams/");

  const [openSection, setOpenSection] = useState<OpenSection>(() =>
    sectionFromPath(pathname),
  );

  useEffect(() => {
    const fromPath = sectionFromPath(pathname);
    if (fromPath) setOpenSection(fromPath);
  }, [pathname]);

  function toggleSection(section: Exclude<OpenSection, null>) {
    setOpenSection((current) => (current === section ? null : section));
  }

  return (
    <aside
      className={cn(
        "flex w-[18.5rem] shrink-0 flex-col bg-transparent p-4 pe-3",
        className,
      )}
    >
      <div className="side-glass flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] border border-black/[0.06] bg-white/70 text-sidebar-foreground shadow-card backdrop-blur-xl backdrop-saturate-150">
      <div className="flex flex-col items-center px-5 pb-5 pt-7">
        <LogoBadge centered className="w-full" />
        <div className="mt-5 h-px w-full bg-sidebar-border">
          <div className="mx-auto h-px w-10 bg-module" />
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 pb-4">
        <NavSection title="עבודה">
          <NavItem
            href="/dashboard"
            label="לוח בקרה"
            icon={LayoutDashboard}
            tone="sun"
            active={pathname === "/dashboard"}
          />
          {showOffice ? (
            <NavItem
              href="/office"
              label="ניהול ועמלות"
              icon={Landmark}
              tone="sun"
              active={pathname === "/office" || pathname.startsWith("/office/")}
            />
          ) : null}
          {showSalesDashboard ? (
            <NavItem
              href={LEAD_CONTROL_PATH}
              label="בקרת לידים"
              icon={ListChecks}
              tone="teal"
              active={leadControlActive}
            />
          ) : null}
          {showSalesDashboard ? (
            <NavItem
              href={SALES_BY_SOURCE_PATH}
              label="פילוח מכירות"
              icon={PieChart}
              active={salesBySourceActive}
            />
          ) : null}
          {showSalesDashboard || showSourcePnl ? (
            <NavItem
              href={CAMPAIGNS_PATH}
              label="קמפיינים"
              icon={Megaphone}
              tone="violet"
              active={campaignsActive}
            />
          ) : null}
          {showSalesDashboard ? (
            <NavItem
              href={SALES_EXCEL_REPORT_PATH}
              label="שורות מכירה"
              icon={FileSpreadsheet}
              active={salesExcelActive}
            />
          ) : null}
        </NavSection>

        {showFinance ? (
          <NavSection title="כספים">
            <NavItem
              href={LEDGER_PATH}
              label="רישום תנועות"
              icon={Wallet}
              tone="green"
              active={pathname === LEDGER_PATH}
            />
            {showPlGeneral ? (
              <NavItem
                href={GENERAL_PNL_PATH}
                label="רווח והפסד"
                icon={LineChart}
                tone="green"
                active={generalPnlActive}
              />
            ) : null}
            {showSourcePnl || showSettled ? (
              <NavItem
                href={showSourcePnl ? SOURCE_PNL_PATH : SETTLED_COMMISSIONS_PATH}
                label="רווח לפי מקור"
                icon={BarChart3}
                active={sourcePnlActive || settledActive}
              />
            ) : null}
            {showFixedExpenses ? (
              <NavItem
                href={EXPENSES_PATH}
                label="הוצאות"
                icon={Building2}
                active={fixedExpensesActive}
              />
            ) : null}
            {showInsurance ? (
              <NavItem
                href={INSURANCE_AGREEMENTS_PATH}
                label="הסכמי ביטוח"
                icon={FileText}
                active={insuranceAgreementsActive}
              />
            ) : null}
          </NavSection>
        ) : null}

        {showEmployees || showAcademy ? (
          <NavSection title="אנשים">
            {showEmployees ? (
              <>
                <NavItem
                  href="/employees"
                  label="עובדים"
                  icon={Contact}
                  active={employeesActive || employeeAgreementsActive}
                />
                <NavItem
                  href={EMPLOYEE_PAYROLL_PATH}
                  label="משכורות"
                  icon={Wallet}
                  active={payrollActive}
                />
              </>
            ) : null}
            {showAcademy ? (
              <NavItem
                href={
                  showAcademyLearn
                    ? ACADEMY_PATH
                    : showAcademyTeam
                      ? ACADEMY_TEAM_PATH
                      : ACADEMY_MANAGE_PATH
                }
                label="הדרכה"
                icon={GraduationCap}
                active={
                  academyHomeActive ||
                  academyCatalogActive ||
                  academyTeamActive ||
                  academyManageActive ||
                  academyCourseActive
                }
              />
            ) : null}
          </NavSection>
        ) : null}

        {showAgents || showOrganization ? (
          <NavSection title="מערכת">
            {showAgents ? (
              <ExpandableNav
                href="/agents"
                label="סוכני AI"
                icon={Bot}
                sectionActive={agentsActive}
                overviewActive={pathname === "/agents"}
                open={openSection === "agents"}
                onToggle={() => toggleSection("agents")}
                toggleLabel={
                  openSection === "agents"
                    ? "סגירת רשימת סוכנים"
                    : "פתיחת רשימת סוכנים"
                }
              >
                {agents.map((agent) => (
                  <SubNavItem
                    key={agent.slug}
                    href={agent.href}
                    label={agent.name}
                    active={
                      pathname === agent.href ||
                      pathname.startsWith(`${agent.href}/`)
                    }
                  />
                ))}
              </ExpandableNav>
            ) : null}
            {showUsers ? (
              <NavItem
                href="/dashboard/users"
                label="משתמשים"
                icon={Users}
                active={pathname.startsWith("/dashboard/users")}
              />
            ) : null}
            {showFormulas ? (
              <NavItem
                href={FORMULAS_PATH}
                label="נוסחאות חישוב"
                icon={Calculator}
                active={pathname.startsWith(FORMULAS_PATH)}
              />
            ) : null}
            {showVault ? (
              <NavItem
                href="/vault"
                label="כספת"
                icon={KeyRound}
                active={vaultActive}
              />
            ) : null}
          </NavSection>
        ) : null}
      </nav>

      {showInterfaces ? (
        <div className="px-3 pb-3">
          <Link
            href={INTERFACES_PATH}
            prefetch
            className={cn(
              "block rounded-2xl border px-3.5 py-3 transition-colors",
              pathname === INTERFACES_PATH || pathname.startsWith(`${INTERFACES_PATH}/`)
                ? "border-emerald-300 bg-emerald-50"
                : "border-emerald-200/80 bg-[#f4faf6] hover:border-emerald-300",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-emerald-800/70">ממשקים</p>
              <span className="flex items-center gap-1" aria-hidden>
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span className="size-1.5 rounded-full bg-emerald-500" />
              </span>
            </div>
            <span className="mt-1.5 flex items-center gap-2 text-[13px] font-medium text-foreground">
              <Cable className="size-4 text-emerald-800" />
              ממשקים מחוברים
            </span>
          </Link>
        </div>
      ) : null}

      <div className="border-t border-sidebar-border px-5 py-4 text-center">
        <p className="text-[11px] font-semibold text-foreground">ליבה OS</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          מערכת ניהול פנימית
        </p>
      </div>
      </div>
    </aside>
  );
}

function ExpandableNav({
  href,
  label,
  icon: Icon,
  sectionActive,
  overviewActive,
  open,
  onToggle,
  toggleLabel,
  children,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  sectionActive: boolean;
  overviewActive: boolean;
  open: boolean;
  onToggle: () => void;
  toggleLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-0.5">
        <Link
          href={href}
          className={cn(
            "relative flex min-w-0 flex-1 items-center gap-2.5 rounded-full px-3 py-2 text-[13px] font-medium transition-colors duration-rise ease-out",
            sectionActive
              ? "nav-live"
              : "text-muted-foreground hover:bg-white/70 hover:text-foreground",
          )}
        >
          {overviewActive && <span className="size-1.5 shrink-0 rounded-full bg-white/80" />}
          <Icon
            className={cn(
              "h-4 w-4 shrink-0",
              sectionActive ? "text-sidebar-foreground" : "text-muted-foreground",
            )}
          />
          <span className="truncate">{label}</span>
        </Link>
        <button
          type="button"
          aria-label={toggleLabel}
          aria-expanded={open}
          onClick={onToggle}
          className={cn(
            "flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
            open && "text-foreground",
          )}
        >
          <ChevronDown
            className={cn("h-4 w-4 transition-transform", open && "rotate-180")}
          />
        </button>
      </div>
      {open && (
        <ul className="mt-0.5 space-y-0.5 border-s border-sidebar-border ms-4 ps-2">
          {children}
        </ul>
      )}
    </div>
  );
}

function SubNavItem({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "relative flex items-center gap-2 rounded-full px-2.5 py-1.5 text-[12px] font-medium transition-colors duration-rise ease-out",
        active
          ? "nav-live"
          : "text-muted-foreground hover:bg-white/70 hover:text-foreground",
        )}
      >
        {active && <span className="size-1.5 shrink-0 rounded-full bg-white/80" />}
        {label}
      </Link>
    </li>
  );
}

function NavSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {title}
      </p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function NavItem({
  href,
  label,
  icon: Icon,
  active,
  tone,
}: {
  href: string;
  label: string;
  active: boolean;
  tone?: "sun" | "teal" | "violet" | "green" | "coral";
  icon: React.ComponentType<{ className?: string }>;
}) {
  const router = useRouter();

  return (
    <Link
      href={href}
      prefetch
      onMouseEnter={() => router.prefetch(href)}
      onFocus={() => router.prefetch(href)}
      className={cn(
        "relative flex items-center gap-2.5 rounded-full px-3 py-2 text-[13px] font-medium text-foreground transition-colors duration-rise ease-out",
        active
          ? "nav-live"
          : "text-muted-foreground hover:bg-white/70 hover:text-foreground",
      )}
    >
      {active && <span className="size-1.5 shrink-0 rounded-full bg-white/80" />}
      <span data-tone={tone} className="nav-icon inline-flex">
        <Icon className="h-4 w-4 shrink-0" />
      </span>
      <span className="truncate">{label}</span>
    </Link>
  );
}
