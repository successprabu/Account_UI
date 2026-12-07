/**
 * Products as the public website shows them, in this order. Wording matches src/components/public/products.jsx so
 * the existing translations apply. Links starting with / go to the app (login, registration, demos) or to
 * another public page; full URLs open in a new tab.
 */
export const SCHOOL_ERP_URL = 'https://myschool-d5f9fueuajgvdkaj.westus3-01.azurewebsites.net/';
export const SCHOOL_PRICING_URL = 'https://myschool-d5f9fueuajgvdkaj.westus3-01.azurewebsites.net/pricing';

export const CONTACT = {
  email: 'mysuccesstechnologies@gmail.com',
  phoneDisplay: '+91 80503 86769',
  phoneTel: '+918050386769',
  whatsapp: '918050386769',
  city: 'Bangalore, India',
  hours: 'Mon – Sat, 9:00 AM – 8:00 PM IST',
};

export const PRODUCTS = [
  {
    id: 'mahal',
    icon: 'mahal',
    color: '#d4a64a',
    title: 'Mahal Management',
    tagline: 'Bookings, payments and expenses for marriage halls',
    summary:
      'See which dates are free, book events, record advances and balances, and keep every hall expense in one place.',
    features: [
      'Online booking site: customers find your hall, check free dates and send requests',
      'Booking calendar with real-time availability and no double bookings',
      'Approve requests, take direct bookings for marriages, birthdays and more',
      'Advance, balance and payment records',
    ],
    cta: { label: 'Register your mahal', href: '/mahal-reg' },
    demo: { label: 'Register your mahal, 1 month free', href: '/mahal-reg' },
    pricing: '/pricing?product=mahal',
    showcase: true,
  },
  {
    id: 'school',
    icon: 'school',
    color: '#1f8a64',
    title: 'School Website with ERP',
    tagline: 'A school website and office system in one',
    summary:
      'A public website for your school plus the office tools behind it: students, attendance, exams, fees and a portal for parents and teachers.',
    features: [
      'Student records and admissions',
      'Attendance and exam results',
      'Fee collection and receipts',
      'Portal for teachers, students and parents',
    ],
    cta: { label: 'Open School ERP', href: SCHOOL_ERP_URL, external: true },
    demo: { label: 'Open the School ERP demo', href: SCHOOL_ERP_URL, external: true },
    pricing: SCHOOL_PRICING_URL,
    showcase: true,
  },
  {
    id: 'moitech',
    icon: 'moi',
    color: '#6b1328',
    title: 'DigiMoi',
    tagline: 'Moi and function accounting, done in minutes',
    summary:
      'Record every moi gift by name, village and amount during the function, then see totals, expenses and the handover summary the same evening.',
    features: [
      'Record moi entries by name, village and amount',
      'Type names in Tamil from an English keyboard',
      'Income, expense and village-wise reports as PDF or Excel',
      'Handover summary for the family at the end',
    ],
    cta: { label: 'Try DigiMoi free', href: '/purchase' },
    demo: { label: 'Start the free trial', href: '/purchase' },
    pricing: '/pricing?product=moitech',
    showcase: true,
  },
  {
    id: 'construction',
    icon: 'construction',
    color: '#b5651d',
    title: 'Construction App',
    mobileOnly: true,
    tagline: 'Run every building site from your phone',
    summary:
      'An Android app for builders and contractors: attendance, daily reports with photos, materials, tasks and wages for every site, even where there is no signal.',
    features: [
      'Attendance in seconds: Present, Half day or Absent, overtime, or "Same as yesterday" in one tap',
      'Daily report with weather, voice typing and site photos; send for approval or share as PDF on WhatsApp',
      'Materials received, used, wasted and returned, with stock on site',
      'Works offline at the site and sends everything when the signal is back',
    ],
    cta: { label: 'Get the Android app', href: '/download-app?app=construction' },
    demo: { label: 'Get the Android app, 1 month free', href: '/download-app?app=construction' },
    pricing: '/pricing?product=construction',
    showcase: true,
  },
  {
    id: 'custom',
    icon: 'custom',
    color: '#2b3a7a',
    title: 'Custom Software',
    tagline: 'Software built around your business',
    summary:
      'Tell us how your business works. We design and build software made for your process and deliver it within a month.',
    cta: { label: 'Tell us your requirement', href: '/contactus?topic=Custom%20Software' },
  },
  {
    id: 'healthcare',
    icon: 'health',
    color: '#9b2c2c',
    title: 'Healthcare Software',
    comingSoon: true,
    tagline: 'Clinic and hospital management, coming soon',
    summary:
      'Appointments, patient records, billing and pharmacy stock for clinics and small hospitals, with reminders for patients and reports for doctors.',
    cta: { label: 'Register interest', href: '/contactus?topic=Healthcare%20Software' },
  },
];
