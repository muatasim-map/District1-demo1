// Screens 01–09: splash, language, onboarding slides and account setup.
export const onboarding = {
  splash: { enter: 'Enter District 1', tap: 'Tap to continue' },
  lang: { welcome: 'Welcome', choose: 'Choose your preferred language.', options: 'Available languages', englishDetail: 'Left-to-right interface' },
  slide: {
    arena: { category: 'Play · Connect', title: 'Your arena.\nYour game.', detail: 'Discover football, padel and badminton at District 1.', alt: 'Floodlit sports pavilion at dusk' },
    padel: { category: 'Instant reservation', title: 'Book. Play.\nRepeat.', detail: 'Find an available court and reserve your game in just a few taps.', alt: 'Padel player in a glass court', caption: 'Padel · Court 01' },
    team: { category: 'Gather · Belong', title: 'Every game\nconnects.', detail: 'Bring your people together and make District 1 part of your routine.', alt: 'Football teammates celebrating together' },
    skip: 'Skip', getStarted: 'Get Started', guest: 'Continue as Guest', progress: 'Onboarding {n} of 3', page: 'Onboarding page {n}',
  },
  auth: {
    language: 'Switch language', title: "Let's play.", detail: 'Enter your mobile number to get started.', mobile: 'Mobile number',
    badStart: 'Enter a Saudi mobile number starting with 5.', hint: 'Use a sample number to try demo verification.', or: 'or',
    agree: 'By continuing, you agree to District 1’s {terms} and {privacy}.', terms: 'Terms & Conditions', privacy: 'Privacy Notice',
  },
  verify: {
    eyebrow: 'SMS verification', changeEyebrow: 'Confirm new number', title: 'Verify your number', detail: 'Enter the six-digit code for', edit: 'Edit number',
    label: 'Verification code', resendIn: 'Resend in {time}', needCode: 'Need a new code?', resend: 'Resend code', refreshed: 'Demo code refreshed.',
    mismatch: 'That code does not match. Try {code}.', demo: 'Demo code {code}', submit: 'Verify & Continue', change: 'Change mobile number',
  },
  setup: {
    step: 'Step 2 of 2', title: 'Make it yours.', detail: 'Tell us a little about yourself.', photo: 'Choose a profile photo (optional)', selected: 'Selected profile photo',
    name: 'Full name', namePlaceholder: 'Muatasim Ahmed', mobile: 'Mobile number', email: 'Email address',
    agree: 'I agree to District 1’s {terms} and {privacy}.', updates: 'Send me club news and invitations', optional: '(optional)', create: 'Create Account',
  },
  welcome: { eyebrow: 'Play · Connect · Gather · Belong', title: 'Welcome to\nDistrict 1.', allSet: "You're all set, {name}.", explore: 'Explore District 1', bookFirst: 'Book Your First Game' },
}
