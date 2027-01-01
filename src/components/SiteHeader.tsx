"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ALL_LAB_PATHS,
  ECG_NAV_LINKS,
  EXAM_PREP_LINKS,
  LABS_NAV_GROUPS,
  NOTES_HIERARCHY,
  PRIMARY_NAV,
  SITE,
} from "@/lib/site";
import { BrandLogo } from "./BrandLogo";
import { GlobalSearchModal } from "./GlobalSearchModal";
import {
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  MinusIcon,
  PlusIcon,
} from "./Icons";
import { ThemeToggle } from "./ThemeToggle";

type OpenMenu = "notes" | "exams" | "ecg" | "labs" | null;

export function SiteHeader() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileNotesOpen, setMobileNotesOpen] = useState(false);
  const [mobileExamsOpen, setMobileExamsOpen] = useState(false);
  const [mobileEcgOpen, setMobileEcgOpen] = useState(false);
  const [mobileLabsOpen, setMobileLabsOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const notesMenuId = useId();
  const examsMenuId = useId();
  const ecgMenuId = useId();
  const labsMenuId = useId();
  const mobileDrawerId = useId();

  // Reset transient dropdown/drawer state when Activity hides this tree (Next.js cacheComponents).
  useLayoutEffect(() => {
    return () => {
      setOpenMenu(null);
      setMobileOpen(false);
    };
  }, []);

  // Close menus on outside click or Escape.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }

    function handlePointerDown(event: MouseEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  // Lock body scroll when mobile drawer is open.
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const isExamPrepRoute =
    pathname === "/cardiology-notes/second-year-exam-preparation" ||
    pathname === "/cardiology-notes/third-year-exam-preparation";
  const isNotesRoute =
    pathname.startsWith("/cardiology-notes") && !isExamPrepRoute;
  const isEcgRoute =
    pathname === "/ecg-lab" ||
    pathname.startsWith("/ecg-lab/") ||
    pathname === "/ecg-library" ||
    pathname.startsWith("/ecg-library/");
  const isLabsRoute =
    pathname !== "/ecg-lab" &&
    ALL_LAB_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full border-b border-border bg-surface"
    >
      <div className="page-container flex h-14 items-center justify-between gap-2 lg:h-[72px] xl:gap-3">
        <Link
          href="/"
          onNavigate={closeAll}
          className="inline-flex shrink-0 items-center no-underline transition-opacity duration-150 ease-out hover:opacity-90"
          aria-label={SITE.name}
          aria-current={pathname === "/" || pathname === "/home" ? "page" : undefined}
        >
          <BrandLogo className="h-8 w-auto sm:h-9 lg:h-8 xl:h-10" />
        </Link>

        {/* Desktop navigation (lg+) */}
        <nav aria-label="Primary" className="hidden items-center lg:flex">
          <ul className="flex items-center lg:gap-3 xl:gap-5">
            {/* Cardiology Notes dropdown */}
            <li className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "notes"}
                aria-controls={notesMenuId}
                onClick={() =>
                  setOpenMenu((prev) => (prev === "notes" ? null : "notes"))
                }
                className={`inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap border-b-2 px-0.5 text-[12.5px] font-semibold transition-colors duration-150 ease-out xl:text-[13.5px] 2xl:text-[14px] ${
                  isNotesRoute
                    ? "border-primary text-primary"
                    : "border-transparent text-text-primary hover:text-primary"
                }`}
              >
                <span>
                  <span className="hidden xl:inline">Cardiology </span>Notes
                </span>
                <ChevronDownIcon
                  width={16}
                  height={16}
                  className={`transition-transform duration-200 ease-out ${
                    openMenu === "notes" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "notes" && (
                <div
                  id={notesMenuId}
                  className="dropdown-slide absolute left-0 top-full z-50 mt-0 w-[560px] border border-border bg-surface p-5"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                    <span className="overline-label text-text-secondary">
                      Study Year Libraries
                    </span>
                    <Link
                      href="/cardiology-notes"
                      onNavigate={closeAll}
                      className="text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
                    >
                      All Cardiology Notes
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    {NOTES_HIERARCHY.map((group) => (
                      <div key={group.year}>
                        <Link
                          href={group.href}
                          onNavigate={closeAll}
                          className="mb-2 flex min-h-[44px] items-center border-b border-border font-serif text-base font-bold text-text-primary transition-colors duration-150 ease-out hover:text-primary"
                        >
                          {group.year}
                        </Link>
                        <ul>
                          {group.subjects.map((subject) => (
                            <li key={subject.href}>
                              <Link
                                href={subject.href}
                                onNavigate={closeAll}
                                aria-current={
                                  pathname === subject.href ? "page" : undefined
                                }
                                className={`flex min-h-[44px] items-center py-2 text-sm leading-snug transition-colors duration-150 ease-out ${
                                  pathname === subject.href
                                    ? "bg-primary-tint px-2 font-semibold text-primary"
                                    : "text-text-primary hover:bg-primary-tint hover:px-2 hover:text-primary"
                                }`}
                              >
                                {subject.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </li>

            {/* Exam Preparation dropdown */}
            <li className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "exams"}
                aria-controls={examsMenuId}
                onClick={() =>
                  setOpenMenu((prev) => (prev === "exams" ? null : "exams"))
                }
                className={`inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap border-b-2 px-0.5 text-[12.5px] font-semibold transition-colors duration-150 ease-out xl:text-[13.5px] 2xl:text-[14px] ${
                  isExamPrepRoute
                    ? "border-primary text-primary"
                    : "border-transparent text-text-primary hover:text-primary"
                }`}
              >
                <span>Exam Preparation</span>
                <ChevronDownIcon
                  width={16}
                  height={16}
                  className={`transition-transform duration-200 ease-out ${
                    openMenu === "exams" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "exams" && (
                <div
                  id={examsMenuId}
                  className="dropdown-slide absolute left-0 top-full z-50 mt-0 w-[340px] border border-border bg-surface p-3"
                >
                  <ul>
                    {EXAM_PREP_LINKS.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onNavigate={closeAll}
                          aria-current={
                            pathname === item.href ? "page" : undefined
                          }
                          className={`block min-h-[44px] border-b border-border p-3 last:border-b-0 transition-colors duration-150 ease-out ${
                            pathname === item.href
                              ? "bg-primary-tint text-primary"
                              : "hover:bg-primary-tint"
                          }`}
                        >
                          <span className="block text-sm font-semibold text-text-primary">
                            {item.label}
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed text-text-secondary">
                            {item.description}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>

            {/* ECG dropdown (ECG Lab + ECG Library) */}
            <li className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "ecg"}
                aria-controls={ecgMenuId}
                onClick={() =>
                  setOpenMenu((prev) => (prev === "ecg" ? null : "ecg"))
                }
                className={`inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap border-b-2 px-0.5 text-[12.5px] font-semibold transition-colors duration-150 ease-out xl:text-[14px] ${
                  isEcgRoute
                    ? "border-primary text-primary"
                    : "border-transparent text-text-primary hover:text-primary"
                }`}
              >
                <span>ECG</span>
                <ChevronDownIcon
                  width={16}
                  height={16}
                  className={`transition-transform duration-200 ease-out ${
                    openMenu === "ecg" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "ecg" && (
                <div
                  id={ecgMenuId}
                  className="dropdown-slide absolute left-0 top-full z-50 mt-0 w-[330px] border border-border bg-surface p-3"
                >
                  <ul>
                    {ECG_NAV_LINKS.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onNavigate={closeAll}
                          aria-current={
                            pathname === item.href ? "page" : undefined
                          }
                          className={`block min-h-[44px] border-b border-border p-3 last:border-b-0 transition-colors duration-150 ease-out ${
                            pathname === item.href
                              ? "bg-primary-tint text-primary"
                              : "hover:bg-primary-tint"
                          }`}
                        >
                          <span className="block text-sm font-semibold text-text-primary">
                            {item.label}
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed text-text-secondary">
                            {item.description}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>

            {/* Labs & ICU mega-dropdown (all 18 interactive tools) */}
            <li className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "labs"}
                aria-controls={labsMenuId}
                onClick={() =>
                  setOpenMenu((prev) => (prev === "labs" ? null : "labs"))
                }
                className={`inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap border-b-2 px-0.5 text-[12.5px] font-semibold transition-colors duration-150 ease-out xl:text-[13.5px] 2xl:text-[14px] ${
                  isLabsRoute
                    ? "border-primary text-primary"
                    : "border-transparent text-text-primary hover:text-primary"
                }`}
              >
                <span>Labs &amp; ICU</span>
                <ChevronDownIcon
                  width={16}
                  height={16}
                  className={`transition-transform duration-200 ease-out ${
                    openMenu === "labs" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openMenu === "labs" && (
                <div
                  id={labsMenuId}
                  className="dropdown-slide absolute left-1/2 top-full z-50 mt-0 w-[640px] max-w-[calc(100vw-2rem)] -translate-x-1/2 border border-border bg-surface p-5"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                    <span className="overline-label text-text-secondary">
                      Interactive Clinical Labs &amp; ICU Tools
                    </span>
                    <Link
                      href="/dashboard"
                      onNavigate={closeAll}
                      className="text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
                    >
                      All 18 Labs &amp; Dashboard
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-5">
                    {LABS_NAV_GROUPS.map((group) => (
                      <div key={group.heading}>
                        <p className="overline-label mb-2 text-[10px] text-primary">
                          {group.heading}
                        </p>
                        <ul className="space-y-1">
                          {group.items.map((item) => (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onNavigate={closeAll}
                                aria-current={
                                  pathname === item.href ? "page" : undefined
                                }
                                className={`flex min-h-[34px] items-center justify-between gap-2 px-2 py-1 text-xs font-medium no-underline transition-colors ${
                                  pathname === item.href
                                    ? "bg-primary-tint font-semibold text-primary"
                                    : "text-text-primary hover:bg-primary-tint hover:text-primary"
                                }`}
                              >
                                <span className="truncate">{item.label}</span>
                                <span className="shrink-0 border border-border bg-background px-1.5 py-0.5 text-[9px] font-semibold uppercase text-text-secondary">
                                  {item.tag}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </li>

            {/* Remaining primary links */}
            {PRIMARY_NAV.map((item) => {
              const active = isActive(item.href);
              const compactLabel =
                item.href === "/echo-library" ? (
                  <>
                    Echo<span className="hidden xl:inline"> Library</span>
                  </>
                ) : item.href === "/ai-mock-tests" ? (
                  <>
                    <span className="hidden xl:inline">AI </span>Mock Tests
                  </>
                ) : item.href === "/animation-lab" ? (
                  <>
                    Animation<span className="hidden xl:inline"> Lab</span>
                  </>
                ) : (
                  item.label
                );
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onNavigate={closeAll}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-[44px] items-center whitespace-nowrap border-b-2 px-0.5 text-[12.5px] font-semibold transition-colors duration-150 ease-out xl:text-[13.5px] 2xl:text-[14px] ${
                      active
                        ? "border-primary text-primary"
                        : "border-transparent text-text-primary hover:text-primary"
                    }`}
                  >
                    {compactLabel}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right controls: Search + Theme toggle + Mobile menu trigger */}
        <div className="flex shrink-0 items-center gap-2">
          <GlobalSearchModal />
          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls={mobileDrawerId}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-11 w-11 items-center justify-center border border-border bg-surface text-text-primary transition-colors duration-150 ease-out hover:border-primary hover:text-primary lg:hidden"
          >
            {mobileOpen ? (
              <CloseIcon width={22} height={22} />
            ) : (
              <MenuIcon width={22} height={22} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile full-height navigation panel */}
      {mobileOpen && (
        <div
          id={mobileDrawerId}
          className="fixed inset-x-0 bottom-0 top-14 z-50 overflow-y-auto border-t border-border bg-surface lg:hidden"
        >
          <nav aria-label="Mobile primary" className="page-container py-4">
            <ul className="divide-y divide-border border-y border-border">
              <li>
                <Link
                  href="/"
                  onNavigate={closeAll}
                  aria-current={
                    pathname === "/" || pathname === "/home" ? "page" : undefined
                  }
                  className={`flex min-h-[48px] items-center px-2 text-base font-semibold ${
                    pathname === "/" || pathname === "/home"
                      ? "bg-primary-tint text-primary"
                      : "text-text-primary"
                  }`}
                >
                  Home
                </Link>
              </li>

              {/* Cardiology Notes accordion */}
              <li>
                <button
                  type="button"
                  aria-expanded={mobileNotesOpen}
                  onClick={() => setMobileNotesOpen((prev) => !prev)}
                  className={`flex min-h-[48px] w-full items-center justify-between px-2 text-left text-base font-semibold ${
                    isNotesRoute ? "text-primary" : "text-text-primary"
                  }`}
                >
                  <span>Cardiology Notes</span>
                  {mobileNotesOpen ? (
                    <MinusIcon width={18} height={18} />
                  ) : (
                    <PlusIcon width={18} height={18} />
                  )}
                </button>
                {mobileNotesOpen && (
                  <div className="border-t border-border bg-background px-4 py-3">
                    <Link
                      href="/cardiology-notes"
                      onNavigate={closeAll}
                      className="mb-3 flex min-h-[44px] items-center text-sm font-semibold text-primary underline underline-offset-4"
                    >
                      All Cardiology Notes
                    </Link>
                    {NOTES_HIERARCHY.map((group) => (
                      <div key={group.year} className="mb-4 last:mb-0">
                        <Link
                          href={group.href}
                          onNavigate={closeAll}
                          className="flex min-h-[44px] items-center font-serif text-sm font-bold text-text-primary"
                        >
                          {group.year}
                        </Link>
                        <ul className="border-l-2 border-border pl-3">
                          {group.subjects.map((subject) => (
                            <li key={subject.href}>
                              <Link
                                href={subject.href}
                                onNavigate={closeAll}
                                aria-current={
                                  pathname === subject.href ? "page" : undefined
                                }
                                className={`flex min-h-[44px] items-center text-sm ${
                                  pathname === subject.href
                                    ? "font-semibold text-primary"
                                    : "text-text-secondary"
                                }`}
                              >
                                {subject.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </li>

              {/* Exam Preparation accordion */}
              <li>
                <button
                  type="button"
                  aria-expanded={mobileExamsOpen}
                  onClick={() => setMobileExamsOpen((prev) => !prev)}
                  className={`flex min-h-[48px] w-full items-center justify-between px-2 text-left text-base font-semibold ${
                    isExamPrepRoute ? "text-primary" : "text-text-primary"
                  }`}
                >
                  <span>Exam Preparation</span>
                  {mobileExamsOpen ? (
                    <MinusIcon width={18} height={18} />
                  ) : (
                    <PlusIcon width={18} height={18} />
                  )}
                </button>
                {mobileExamsOpen && (
                  <ul className="border-t border-border bg-background px-4 py-2">
                    {EXAM_PREP_LINKS.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onNavigate={closeAll}
                          aria-current={
                            pathname === item.href ? "page" : undefined
                          }
                          className={`flex min-h-[44px] items-center text-sm ${
                            pathname === item.href
                              ? "font-semibold text-primary"
                              : "text-text-secondary"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>

              {/* ECG accordion */}
              <li>
                <button
                  type="button"
                  aria-expanded={mobileEcgOpen}
                  onClick={() => setMobileEcgOpen((prev) => !prev)}
                  className={`flex min-h-[48px] w-full items-center justify-between px-2 text-left text-base font-semibold ${
                    isEcgRoute ? "text-primary" : "text-text-primary"
                  }`}
                >
                  <span>ECG</span>
                  {mobileEcgOpen ? (
                    <MinusIcon width={18} height={18} />
                  ) : (
                    <PlusIcon width={18} height={18} />
                  )}
                </button>
                {mobileEcgOpen && (
                  <ul className="border-t border-border bg-background px-4 py-2">
                    {ECG_NAV_LINKS.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onNavigate={closeAll}
                          aria-current={
                            pathname === item.href ? "page" : undefined
                          }
                          className={`flex min-h-[44px] items-center text-sm ${
                            pathname === item.href
                              ? "font-semibold text-primary"
                              : "text-text-secondary"
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>

              {/* Labs & ICU accordion */}
              <li>
                <button
                  type="button"
                  aria-expanded={mobileLabsOpen}
                  onClick={() => setMobileLabsOpen((prev) => !prev)}
                  className={`flex min-h-[48px] w-full items-center justify-between px-2 text-left text-base font-semibold ${
                    isLabsRoute ? "text-primary" : "text-text-primary"
                  }`}
                >
                  <span>Labs &amp; ICU Tools (18)</span>
                  {mobileLabsOpen ? (
                    <MinusIcon width={18} height={18} />
                  ) : (
                    <PlusIcon width={18} height={18} />
                  )}
                </button>
                {mobileLabsOpen && (
                  <div className="space-y-4 border-t border-border bg-background px-4 py-3">
                    {LABS_NAV_GROUPS.map((group) => (
                      <div key={group.heading}>
                        <p className="overline-label mb-1.5 text-[10px] text-primary">
                          {group.heading}
                        </p>
                        <ul>
                          {group.items.map((item) => (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onNavigate={closeAll}
                                aria-current={
                                  pathname === item.href ? "page" : undefined
                                }
                                className={`flex min-h-[42px] items-center justify-between text-sm ${
                                  pathname === item.href
                                    ? "font-semibold text-primary"
                                    : "text-text-secondary"
                                }`}
                              >
                                <span>{item.label}</span>
                                <span className="text-[10px] font-semibold uppercase opacity-75">
                                  {item.tag}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </li>

              {PRIMARY_NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onNavigate={closeAll}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-[48px] items-center px-2 text-base font-semibold ${
                        active
                          ? "bg-primary-tint text-primary"
                          : "text-text-primary"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <p className="mt-6 text-xs leading-relaxed text-text-secondary">
              {SITE.disclaimerShort}
            </p>
          </nav>
        </div>
      )}
    </header>
  );
}
