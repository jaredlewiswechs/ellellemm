'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  {
    href: '/studio',
    label: 'Studio',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill={active ? 'currentColor' : 'none'} stroke={active ? 'none' : 'currentColor'} strokeWidth={1.8}>
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    href: '/traffic',
    label: 'Traffic',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill={active ? 'currentColor' : 'none'} stroke={active ? 'none' : 'currentColor'} strokeWidth={1.8}>
        <rect x="8" y="2" width="8" height="20" rx="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" fill="none" />
        <circle cx="12" cy="7" r="1.5" fill={active ? 'white' : 'currentColor'} />
        <circle cx="12" cy="12" r="1.5" fill={active ? 'white' : 'currentColor'} />
        <circle cx="12" cy="17" r="1.5" fill={active ? 'white' : 'currentColor'} />
      </svg>
    ),
  },
  {
    href: '/ledger',
    label: 'Ledger',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
      </svg>
    ),
  },
  {
    href: '/about',
    label: 'About',
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill={active ? 'currentColor' : 'none'} stroke={active ? 'none' : 'currentColor'} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" stroke="currentColor" fill="none" />
        <path d="M12 16v-4M12 8h.01" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
      </svg>
    ),
  },
]

export default function TabBar() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-t border-ios-gray5 dark:border-gray-800 safe-area-bottom">
      <div className="max-w-lg mx-auto flex items-stretch">
        {TABS.map((tab) => {
          const active = pathname.startsWith(tab.href)
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 pb-safe min-h-[49px] transition-colors ${
                active
                  ? 'text-ios-blue'
                  : 'text-ios-gray1 dark:text-gray-500 hover:text-ios-blue'
              }`}
            >
              {tab.icon(active)}
              <span
                className={`text-[10px] font-medium leading-none ${
                  active ? 'text-ios-blue' : 'text-ios-gray1 dark:text-gray-500'
                }`}
              >
                {tab.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
