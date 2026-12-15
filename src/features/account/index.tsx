// Account area router (screens 48–57).
import { ProfileScreen } from './ProfileScreen'
import { ChangeNumberScreen, EditProfileScreen } from './EditProfileScreen'
import { NotificationCentre, NotificationSettings } from './NotificationScreens'
import { PaymentsScreen } from './PaymentsScreen'
import { LanguageScreen, PrivacyScreen } from './SettingsScreens'
import { AboutScreen, HelpScreen } from './InfoScreens'
import type { AccountContext, AccountRoute } from './types'
import './account.css'

export { accountRoutes } from './types'
export type { AccountContext, AccountRoute } from './types'

// Screens that need a signed-in account fall back to the profile hub for guests.
const membersOnly: AccountRoute[] = ['edit-profile', 'change-number', 'notification-settings']

export function AccountScreens({ route, ctx }: { route: AccountRoute; ctx: AccountContext }) {
  const shown = !ctx.signedIn && membersOnly.includes(route) ? 'my-profile' : route
  switch (shown) {
    case 'edit-profile':
      return <EditProfileScreen ctx={ctx} />
    case 'change-number':
      return <ChangeNumberScreen ctx={ctx} />
    case 'notifications':
      return <NotificationCentre ctx={ctx} />
    case 'notification-settings':
      return <NotificationSettings ctx={ctx} />
    case 'payments':
      return <PaymentsScreen ctx={ctx} />
    case 'language-settings':
      return <LanguageScreen ctx={ctx} />
    case 'privacy':
      return <PrivacyScreen ctx={ctx} />
    case 'about':
      return <AboutScreen ctx={ctx} />
    case 'help':
      return <HelpScreen ctx={ctx} />
    default:
      return <ProfileScreen ctx={ctx} />
  }
}
