// Arabic dictionary. Mirrors locales/en; scripts/check-i18n.mjs reports missing keys.
import { common } from './locales/ar/common'
import { account } from './locales/ar/account'
import { routes } from './locales/ar/routes'
import { onboarding } from './locales/ar/onboarding'
import { discover } from './locales/ar/discover'
import { booking } from './locales/ar/booking'
import { checkout } from './locales/ar/checkout'
import { games } from './locales/ar/games'
import { membership } from './locales/ar/membership'

export const ar = {
  ...common,
  ...account,
  ...routes,
  ...onboarding,
  ...discover,
  ...booking,
  ...checkout,
  ...games,
  ...membership,
}
