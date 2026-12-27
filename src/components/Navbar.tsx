'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Menu, Search, Ellipsis,
  X,
  Compass,
  GraduationCap,
  Sparkles,
  Workflow,
  FolderGit2,
  Wrench,
  Files,
  BookOpen,
  HelpCircle,
  Info,
  ChevronDown,
  Sun,
  Moon,
  Home,
  Rocket,
  Layers,
  Download,
  Gauge,
} from 'lucide-react';

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  description?: string;
  isPrimary?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { title: 'الرئيسية', href: '/', icon: Home, isPrimary: true },
  { title: 'ابدأ هنا', href: '/start', icon: Compass, isPrimary: false },
  { title: 'مسار التعلم', href: '/learn', icon: GraduationCap, badge: '6 مراحل', isPrimary: true },
  { title: 'مشروعي', href: '/prompts/launch', icon: FolderGit2, isPrimary: true },
  { title: 'مسار الإنتاج', href: '/learn/production', icon: Rocket, badge: '١٤–٢٠', isPrimary: false },
  { title: 'جلسة Stitch → Frontend', href: '/learn/stitch-to-frontend', icon: Sparkles, badge: '3 ساعات', isPrimary: false },
  { title: 'المتطلبات', href: '/learn/discovery-grill-me', icon: Workflow, badge: 'Idea → PRD', isPrimary: false },
  { title: 'Stitch MCP و DESIGN.md', href: '/learn/stitch-mcp-integration', icon: Sparkles, badge: 'Design → Code', isPrimary: false },
  { title: 'خارطة تنفيذ المشروع', href: '/start#project-path', icon: Workflow, badge: 'مسار متسلسل', isPrimary: false },
  { title: 'Cheatsheet البرومبتات', href: '/cheatsheet', icon: Sparkles, badge: 'نسخ مباشر', isPrimary: false },
  { title: 'مكتبة البرومبتات', href: '/prompts', icon: Sparkles, badge: 'بحث ونسخ', isPrimary: true },
  { title: 'دليل اختيار المخططات', href: '/diagrams', icon: BookOpen, badge: 'اختيار', isPrimary: false, description: 'حدّد المخطط المناسب لسؤالك ومدخلاته' },
  { title: 'مختبر المخططات التفاعلي', href: '/learn/diagram-lab', icon: Workflow, badge: 'تجربة', isPrimary: false, description: 'عاين المخططات وقارن بينها وجرّب مصادرها' },
  { title: 'ورشة BorrowHub', href: '/borrowhub', icon: FolderGit2, badge: 'حالة عملية', isPrimary: false },
  { title: 'المحتوى المحفوظ', href: '/saved', icon: Download, badge: 'أوفلاين', isPrimary: false },
  { title: 'الأدوات والتثبيت', href: '/tools', icon: Wrench, badge: '13 وكيلا', isPrimary: false },
  { title: 'مؤشر الموديلات', href: '/models', icon: Sparkles, badge: 'حسب المهمة', isPrimary: false, description: 'قارن على نفس الطلب قبل اختيار الموديل' },
  { title: 'لوحة التقدم', href: '/dashboard', icon: Gauge, badge: 'محلي', isPrimary: false, description: 'راجع نشاطك المحفوظ على هذا الجهاز' },
  { title: 'الملفات والقوالب', href: '/templates', icon: Files, badge: 'مراجع ومسودات', isPrimary: false, description: 'أوصاف للقوالب ومسودات Markdown قابلة للنسخ' },
  { title: 'فهرس أمثلة وأقسام الشرح', href: '/learn/examples', icon: BookOpen, isPrimary: false },
  { title: 'فهرس أسماء ملفات التدريب', href: '/learn/training-files', icon: Files, isPrimary: false },
  { title: 'فهرس أوراق دليل التقييم', href: '/learn/rubric-worksheets', icon: Gauge, isPrimary: false },
  { title: 'قاموس المصطلحات', href: '/glossary', icon: BookOpen, badge: '35 مصطلح', isPrimary: true, description: 'دليل المصطلحات الإنجليزية والعربية' },
  { title: 'الأسئلة الشائعة', href: '/faq', icon: HelpCircle, isPrimary: false, description: 'إجابات هندسية على استفسارات الطلاب' },
  { title: 'عن Ai_agents', href: '/about', icon: Info, isPrimary: false, description: 'مسار هندسة البرمجيات ووكلاء الذكاء الاصطناعي' },
];

export const Navbar: React.FC<{ faqQuestionCount: number }> = ({ faqQuestionCount }) => {
  const pathname = usePathname();
  // Speculative route scripts are not dependencies of the open lesson.
  const prefetchNavigation = !pathname?.startsWith('/learn/') ? undefined : false;
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isMoreDropdownOpen, setIsMoreDropdownOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [navigationReady, setNavigationReady] = useState(false);
  useEffect(() => setNavigationReady(true), []);

  const drawerRef = useRef<HTMLDivElement>(null);
  const drawerOpener = useRef<HTMLButtonElement>(null);
  const drawerButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const restoreDrawerFocus = useRef(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownButtonRef = useRef<HTMLButtonElement>(null);

  const dismissDrawer = useCallback(() => {
    restoreDrawerFocus.current = true;
    setIsDrawerOpen(false);
  }, []);

  function openNavigation(event: React.MouseEvent<HTMLButtonElement>) {
    drawerOpener.current = event.currentTarget;
    setIsMoreDropdownOpen(false);
    setIsDrawerOpen(true);
  }

  function followDrawerLink(href: string) {
    if (href === window.location.pathname + window.location.hash) dismissDrawer();
    else setIsDrawerOpen(false);
  }

  const navItems = NAV_ITEMS.map(item => item.href === '/faq' ? { ...item, badge: `${faqQuestionCount} سؤالًا` } : item);
  const primaryItems = navItems.filter((item) => item.isPrimary);
  const secondaryItems = navItems.filter((item) => !item.isPrimary);

  // Pick the most specific navigation branch. Fragment links are shortcuts
  // inside an existing page, not another current page in the menu.
  const currentHref = navItems.reduce<string | undefined>((best, { href }) => {
    const matches = !href.includes('#') && (pathname === href ||
      (href !== '/' && pathname?.startsWith(`${href}/`)));
    return matches && (!best || best.length < href.length) ? href : best;
  }, undefined);
  const isRouteActive = (href: string) => href === currentHref;
  const currentKind = pathname === currentHref ? 'page' : 'location';
  const isMoreActive = secondaryItems.some((item) => isRouteActive(item.href));

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initialDark = savedTheme ? savedTheme === 'dark' : prefersDark;
      setIsDark(initialDark);
      if (initialDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
        document.documentElement.classList.remove('dark');
      }
    } catch {
      // Graceful fallback for non-browser/restricted environments
    }
    const syncTheme = () => setIsDark(document.documentElement.dataset.theme === 'dark');
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    syncTheme();
    return () => observer.disconnect();
  }, []);

  // Toggle Theme handler
  const toggleTheme = () => {
    const nextDark = document.documentElement.dataset.theme !== 'dark';
    setIsDark(nextDark);
    const themeVal = nextDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', themeVal);
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      localStorage.setItem('theme', themeVal);
    } catch (e) {
      console.warn('Failed to persist theme:', e);
    }
  };

  // Close menus on route change
  useEffect(() => {
    setIsDrawerOpen(false);
    setIsMoreDropdownOpen(false);
  }, [pathname]);

  // The desktop dropdown is not modal; the drawer owns its keyboard handling below.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !isMoreDropdownOpen || e.defaultPrevented || e.isComposing) return;
      if (dropdownRef.current?.contains(document.activeElement)) {
        e.preventDefault();
        dropdownButtonRef.current?.focus({ preventScroll: true });
      }
      setIsMoreDropdownOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    function closeOnPhone() {
      if (desktop.matches || !isMoreDropdownOpen) return;
      const active = document.activeElement;
      setIsMoreDropdownOpen(false);
      // The desktop disclosure is now hidden. Keep the navigation reachable
      // by keyboard without auto-opening the phone drawer or stealing focus
      // when the learner moved somewhere else.
      if (dropdownRef.current?.contains(active) || active === document.body || active === document.documentElement) {
        (drawerOpener.current ?? drawerButtonRef.current)?.focus({ preventScroll: true });
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    desktop.addEventListener('change', closeOnPhone);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      desktop.removeEventListener('change', closeOnPhone);
    };
  }, [isMoreDropdownOpen]);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (!isDrawerOpen || !drawer) return;
    const desktop = window.matchMedia('(min-width: 1024px)');
    if (desktop.matches) {
      setIsDrawerOpen(false);
      return;
    }
    const originalOverflow = document.body.style.overflow;
    const background = Array.from(document.querySelectorAll<HTMLElement>(
      '#main-content, .studio-dock, body > [role="banner"], body > footer, body > a[href="#main-content"]',
    )).map(element => ({ element, wasInert: element.inert }));

    document.body.style.overflow = 'hidden';
    for (const { element } of background) element.inert = true;
    let focusFrame = 0;
    const moveInitialFocus = (attempt = 0) => {
      if (drawer.contains(document.activeElement)) return;
      (drawerCloseRef.current ?? drawer).focus({ preventScroll: true });
      // The visibility transition can make the first focus attempt a no-op.
      if (!drawer.contains(document.activeElement) && attempt < 24) {
        focusFrame = window.requestAnimationFrame(() => moveInitialFocus(attempt + 1));
      }
    };
    focusFrame = window.requestAnimationFrame(() => moveInitialFocus());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        dismissDrawer();
        return;
      }
      if (event.key !== 'Tab') return;
      const controls = Array.from(drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]'))
        .filter(element => element.tabIndex >= 0 && element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls.at(-1);
      const active = document.activeElement;
      if (!first || !last) {
        event.preventDefault();
        drawer.focus();
      } else if (event.shiftKey && (active === first || !drawer.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !drawer.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    let restoreOnDesktop = false;
    const closeOnDesktop = () => {
      if (!desktop.matches) return;
      const active = document.activeElement;
      restoreOnDesktop = drawer.contains(active) || active === document.body || active === document.documentElement;
      setIsDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('keydown', handleKeyDown);
      desktop.removeEventListener('change', closeOnDesktop);
      document.body.style.overflow = originalOverflow;
      for (const { element, wasInert } of background) element.inert = wasInert;
      if (restoreDrawerFocus.current && !desktop.matches) (drawerOpener.current ?? drawerButtonRef.current)?.focus({ preventScroll: true });
      if (restoreOnDesktop && desktop.matches) {
        const active = document.activeElement;
        // The mobile opener is hidden at this breakpoint, so use the
        // desktop navigation's equivalent entry without opening its menu.
        if (drawer.contains(active) || active === document.body || active === document.documentElement) {
          dropdownButtonRef.current?.focus({ preventScroll: true });
        }
      }
      restoreDrawerFocus.current = false;
    };
  }, [dismissDrawer, isDrawerOpen]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsMoreDropdownOpen(false);
      }
    };
    if (isMoreDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isMoreDropdownOpen]);

  return (
    <>
      <header
        className={`site-header-main sticky top-0 ${isMoreDropdownOpen ? 'z-[calc(var(--z-dropdown)+20)]' : 'z-[var(--z-header)]'} w-full bg-[var(--bg-surface)]/95 border-b border-[var(--border-color)] backdrop-blur-md transition-colors`}
        style={isMoreDropdownOpen ? { zIndex: 70 } : undefined}
        dir="rtl"
        role="banner"
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-2 sm:gap-4">
            
            {/* 1. Brand Logo & Identity (Right side in RTL) */}
            <div className="flex items-center gap-3 shrink-0">
              <Link prefetch={prefetchNavigation}
                href="/"
                className="group flex min-h-[44px] items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-lg p-1 transition-transform active:scale-95"
                aria-label="Ai_agents — الصفحة الرئيسية"
              >
                <Image src="/ai-agents-mark.svg" alt="" width={40} height={40} className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl shadow-sm transition-transform group-hover:scale-[1.03]" />

                <div className="flex flex-col text-right">
                  <span dir="ltr" className="font-brand text-sm sm:text-base font-extrabold text-[var(--text-main)] leading-tight group-hover:text-[var(--primary)] transition-colors">
                    Ai_agents
                  </span>

                </div>
              </Link>
            </div>

            {/* 2. Desktop Primary Navigation Links (Hidden on < lg) */}
            <nav
              className="hidden lg:flex items-center gap-1 xl:gap-1.5 flex-1 justify-start max-w-4xl min-w-0 overflow-visible"
              aria-label="شريط التنقل الرئيسي"
            >
              {primaryItems.map((item) => {
                const active = isRouteActive(item.href);
                return (
                  <Link prefetch={prefetchNavigation}
                    key={item.href}
                    href={item.href}
                    aria-current={active ? currentKind : undefined}
                    className={`relative min-h-[44px] px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-bold transition-all flex items-center gap-1.5 select-none whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                      active
                        ? 'bg-[var(--primary-light)] text-[var(--primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card-subtle)]'
                    }`}
                  >
                    <item.icon className={`w-3.5 h-3.5 ${active ? 'text-[var(--primary)]' : 'opacity-70'}`} />
                    <span>{item.title}</span>
                    {active && (
                      <span className="absolute bottom-0 inset-x-2 h-0.5 bg-[var(--primary)] rounded-full" />
                    )}
                  </Link>
                );
              })}

              {/* Non-modal navigation disclosure; the links use the normal tab order. */}
              <div className="relative" ref={dropdownRef} onBlur={(event) => {
                if (isMoreDropdownOpen && !event.currentTarget.contains(event.relatedTarget)) setIsMoreDropdownOpen(false);
              }}>
                <button
                  ref={dropdownButtonRef}
                  type="button"
                  disabled={!navigationReady}
                  onClick={() => setIsMoreDropdownOpen(open => !open)}
                  aria-expanded={isMoreDropdownOpen}
                  aria-controls="desktop-more-navigation"
                  aria-label="عرض المزيد من أقسام Ai_agents"
                  className={`min-h-[44px] px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-bold transition-all flex items-center gap-1 cursor-pointer select-none disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                    isMoreActive || isMoreDropdownOpen
                      ? 'bg-[var(--primary-light)] text-[var(--primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-card-subtle)]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 opacity-70" />
                  <span>المزيد</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${
                      isMoreDropdownOpen ? 'rotate-180 text-[var(--primary)]' : 'opacity-70'
                    }`}
                  />
                  {isMoreActive && (
                    <span className="absolute bottom-0 inset-x-2 h-0.5 bg-[var(--primary)] rounded-full" />
                  )}
                </button>

                {/* Dropdown Content */}
                <div id="desktop-more-navigation" hidden={!isMoreDropdownOpen}
                  className="absolute left-0 mt-2 w-72 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xl p-2 z-[calc(var(--z-dropdown)+30)] max-h-[calc(100vh-5rem)] overflow-y-auto">
                  <div className="text-xs font-extrabold text-[var(--text-muted)] px-3 py-1 border-b border-[var(--border-color)] mb-1">
                    أقسام ومراجع إضافية
                  </div>
                  {secondaryItems.map((item) => {
                    const active = isRouteActive(item.href);
                    return (
                      <Link prefetch={prefetchNavigation}
                        key={item.href}
                        href={item.href}
                        aria-current={active ? currentKind : undefined}
                        className={`flex min-h-[44px] items-start gap-3 p-2.5 rounded-xl transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                          active
                            ? 'bg-[var(--primary-light)] text-[var(--primary)]'
                            : 'text-[var(--text-main)] hover:bg-[var(--bg-card-subtle)]'
                        }`}
                      >
                        <div
                          className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                            active
                              ? 'bg-[var(--action-bg)] text-[var(--action-text)]'
                              : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)]'
                          }`}
                        >
                          <item.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold leading-none">{item.title}</span>
                            {item.badge && (
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[var(--text-muted)]">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-xs text-[var(--text-muted)] truncate mt-1">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </nav>

            {/* 3. Action Utility Controls (Left side in RTL) — isolated above nav layer */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 relative z-10 bg-[var(--bg-surface)]">
              <Link href="/#catalog-topic-search" prefetch={false} className="studio-search" aria-label="البحث في الدروس">
                <Search size={20} aria-hidden />
              </Link>
              <Link prefetch={prefetchNavigation}
                href="/dashboard"
                className="studio-dashboard hidden sm:inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold text-[var(--action-text)] bg-[var(--action-bg)] hover:bg-[var(--action-bg-hover)] shadow-xs transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <Gauge size={18} aria-hidden />
                <span>لوحة تعلّمي</span>
              </Link>

              {/* Theme Toggle Button */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'التحويل إلى النمط النهاري' : 'التحويل إلى النمط الليلي'}
                title={isDark ? 'التحويل إلى النمط النهاري' : 'التحويل إلى النمط الليلي'}
                className="size-[44px] shrink-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-main)] hover:bg-[var(--border-color)] transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700" />
                )}
              </button>

              {/* Mobile Drawer Trigger Hamburger Button (Hidden on lg+) */}
              <button
                ref={drawerButtonRef}
                type="button"
                disabled={!navigationReady}
                onClick={openNavigation}
                aria-expanded={isDrawerOpen}
                aria-controls="mobile-nav-drawer"
                aria-haspopup="dialog"
                aria-label="فتح قائمة التنقل الرئيسية"
                className="lg:hidden size-[44px] shrink-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-main)] hover:bg-[var(--border-color)] transition-colors flex items-center justify-center cursor-pointer disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>
      {navigationReady && <nav className="studio-dock" aria-label="اختصارات الهاتف">
        {primaryItems.filter(item => item.href !== '/glossary').map(({href, icon: Icon, title}) => (
          <Link key={href} href={href} prefetch={false} aria-current={isRouteActive(href) ? currentKind : undefined}>
            <Icon className="size-[21px]" aria-hidden />
            {href === '/learn' ? 'التعلّم' : href === '/prompts' ? 'البرومبتات' : title}
          </Link>
        ))}
        <button type="button" onClick={openNavigation} aria-expanded={isDrawerOpen} aria-controls="mobile-nav-drawer" aria-haspopup="dialog">
          <Ellipsis size={21} aria-hidden />المزيد
        </button>
      </nav>}

      {/* Keep native navigation in the page flow so opening it never covers a lesson anchor. */}
      <noscript>
        <details className="no-print mx-auto w-full max-w-7xl border-b border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-1">
          <summary className="inline-flex min-h-[44px] cursor-pointer items-center text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تصفّح الأقسام بدون JavaScript</summary>
          <nav aria-label="أقسام الموقع دون JavaScript" className="my-2 grid gap-3 sm:grid-cols-2">
            {[
              { label: 'مسار الدورة', items: primaryItems },
              { label: 'الورش والمراجع', items: secondaryItems },
            ].map(group => <div key={group.label} className="min-w-0">
              <p className="text-sm font-bold text-[var(--text-main)]">{group.label}</p>
              <ul aria-label={group.label} className="mt-1 flex min-w-0 flex-wrap gap-x-3 gap-y-1">
                {group.items.map(item => {
                  const active = isRouteActive(item.href);
                  return <li key={item.href} className="min-w-0">
                    <a href={item.href} aria-current={active ? currentKind : undefined}
                      className={`inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${active ? 'rounded-md bg-[var(--primary-light)] px-1' : ''}`}>{item.title}</a>
                  </li>;
                })}
              </ul>
            </div>)}
          </nav>
        </details>
      </noscript>

      {/* 4. Mobile Navigation Drawer (Slide-in from Right in RTL) */}
      <div
        id="mobile-nav-drawer"
        aria-hidden={!isDrawerOpen}
        inert={!isDrawerOpen}
        className={`fixed inset-0 z-[var(--z-drawer)] lg:hidden transition-visibility duration-300 ${
          isDrawerOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        {/* Backdrop Overlay */}
        <div
          onClick={dismissDrawer}
          className={`absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300 ${
            isDrawerOpen ? 'opacity-100' : 'opacity-0'
          }`}
          aria-label="إغلاق القائمة"
        />

        {/* Drawer Content Panel (Right aligned in RTL) */}
        <div
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="قائمة التنقل الجانبية"
          tabIndex={-1}
          dir="rtl"
          className={`absolute top-0 right-0 bottom-0 w-84 max-w-[85vw] bg-[var(--bg-surface)] border-l border-[var(--border-color)] shadow-2xl flex flex-col transition-transform duration-300 ease-out transform ${
            isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          <div className="h-16 px-4 border-b border-[var(--border-color)] flex items-center justify-between gap-3 bg-[var(--bg-card-subtle)]/50">
            <div className="flex items-center gap-2.5">
              <Image src="/ai-agents-mark.svg" alt="" width={32} height={32} className="h-8 w-8 rounded-lg" />
              <div className="text-right">
                <div dir="ltr" className="font-brand text-sm font-extrabold text-[var(--text-main)]">Ai_agents</div>
                <div className="text-[10px] text-[var(--text-muted)]">من الفكرة إلى منتج برمجي</div>
              </div>
            </div>

            <button
              ref={drawerCloseRef}
              type="button"
              onClick={dismissDrawer}
              aria-label="إغلاق القائمة"
              className="size-[44px] shrink-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Body — Categorized Links */}
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            {/* Group 1: الأساسيات والمسار التعليمي */}
            <div>
              <div className="text-xs font-extrabold text-[var(--text-muted)] px-3 mb-1.5 uppercase tracking-wider">
                المسار الأساسي
              </div>
              <div className="space-y-1">
                {navItems.slice(0, 4).map((item) => {
                  const active = isRouteActive(item.href);
                  return (
                    <Link prefetch={prefetchNavigation}
                      key={item.href}
                      href={item.href}
                      onClick={() => followDrawerLink(item.href)}
                      aria-current={active ? currentKind : undefined}
                      className={`flex min-h-[44px] items-center justify-between p-2.5 rounded-xl text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                        active
                          ? 'bg-[var(--action-bg)] text-[var(--action-text)] shadow-xs'
                          : 'text-[var(--text-main)] hover:bg-[var(--bg-card-subtle)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <item.icon className={`w-4 h-4 ${active ? 'text-[var(--action-text)]' : 'text-[var(--text-muted)]'}`} />
                        <span>{item.title}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                            active ? 'bg-black/10 text-[var(--action-text)]' : 'bg-[var(--border-color)] text-[var(--text-muted)]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Group 2: المختبرات والمشاريع العملية */}
            <div>
              <div className="text-xs font-extrabold text-[var(--text-muted)] px-3 mb-1.5 uppercase tracking-wider">
                المختبرات والمشاريع
              </div>
              <div className="space-y-1">
                {navItems.slice(4, 8).map((item) => {
                  const active = isRouteActive(item.href);
                  return (
                    <Link prefetch={prefetchNavigation}
                      key={item.href}
                      href={item.href}
                      onClick={() => followDrawerLink(item.href)}
                      aria-current={active ? currentKind : undefined}
                      className={`flex min-h-[44px] items-center justify-between p-2.5 rounded-xl text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                        active
                          ? 'bg-[var(--action-bg)] text-[var(--action-text)] shadow-xs'
                          : 'text-[var(--text-main)] hover:bg-[var(--bg-card-subtle)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <item.icon className={`w-4 h-4 ${active ? 'text-[var(--action-text)]' : 'text-[var(--text-muted)]'}`} />
                        <span>{item.title}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                            active ? 'bg-black/10 text-[var(--action-text)]' : 'bg-[var(--border-color)] text-[var(--text-muted)]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Group 3: المراجع والملفات والأسئلة */}
            <div>
              <div className="text-xs font-extrabold text-[var(--text-muted)] px-3 mb-1.5 uppercase tracking-wider">
                المراجع والدعم
              </div>
              <div className="space-y-1">
                {navItems.slice(8).map((item) => {
                  const active = isRouteActive(item.href);
                  return (
                    <Link prefetch={prefetchNavigation}
                      key={item.href}
                      href={item.href}
                      onClick={() => followDrawerLink(item.href)}
                      aria-current={active ? currentKind : undefined}
                      className={`flex min-h-[44px] items-center justify-between p-2.5 rounded-xl text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                        active
                          ? 'bg-[var(--action-bg)] text-[var(--action-text)] shadow-xs'
                          : 'text-[var(--text-main)] hover:bg-[var(--bg-card-subtle)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <item.icon className={`w-4 h-4 ${active ? 'text-[var(--action-text)]' : 'text-[var(--text-muted)]'}`} />
                        <span>{item.title}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                            active ? 'bg-black/10 text-[var(--action-text)]' : 'bg-[var(--border-color)] text-[var(--text-muted)]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-[var(--border-color)] bg-[var(--bg-card-subtle)]/40 space-y-3">
            <div className="text-center">
              <div className="text-[11px] font-bold text-[var(--accent)]">من الفكرة إلى منتج برمجي</div>
              <div className="text-[10px] text-[var(--text-muted)] mt-0.5">Ai_agents © 2026</div>
            </div>

            <Link prefetch={prefetchNavigation}
              href="/start"
              onClick={() => followDrawerLink('/start')}
              className="w-full min-h-[44px] py-2.5 rounded-xl text-xs font-extrabold text-[var(--action-text)] bg-[var(--action-bg)] hover:bg-[var(--action-bg-hover)] flex items-center justify-center gap-2 shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <Rocket className="w-4 h-4" />
              <span>ابدأ رحلة التعلم</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};
