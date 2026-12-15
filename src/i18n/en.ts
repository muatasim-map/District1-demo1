// English dictionary. Each feature keeps its strings in locales/en/<feature>.ts.
import { common } from './locales/en/common'
import { account } from './locales/en/account'
import { routes } from './locales/en/routes'
import { onboarding } from './locales/en/onboarding'
import { discover } from './locales/en/discover'
import { booking } from './locales/en/booking'
import { checkout } from './locales/en/checkout'
import { games } from './locales/en/games'
import { membership } from './locales/en/membership'

export const en = {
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
