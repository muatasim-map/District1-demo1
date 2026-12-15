// Persistent bottom navigation bar shared across the primary tabs.
import type { ComponentType } from 'react'
import { CalendarDays, House, Plus, UserRound, WalletCards } from 'lucide-react'
import { t } from '../i18n'
import { haptic } from '../platform/haptics'
import '../sports.css'

export function ArenaNav({ page, go }: { page: string; go: (name: string) => void }) {
  const tap = (target: string) => {
    if (page !== target) {
      haptic('tap')
      go(target)
    }
  }
  const item = (target: string, Icon: ComponentType, label: string) => (
    <button aria-current={page === target ? 'page' : undefined} onClick={() => tap(target)}>
      <Icon />
      {label}
    </button>
  )
  return (
    <nav className="arena-nav" aria-label={t('nav.label')}>
      {item('home', House, t('nav.home'))}
      {item('my-games', CalendarDays, t('nav.games'))}
      <button className="nav-book" aria-current={page === 'sports' ? 'page' : undefined} onClick={() => tap('sports')}>
        <span>
          <Plus />
        </span>
        {t('nav.book')}
      </button>
      {item('membership', WalletCards, t('nav.membership'))}
      {item('my-profile', UserRound, t('nav.profile'))}
    </nav>
  )
}
