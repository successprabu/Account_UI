/**
 * Products as the public website shows them, in this order. Wording matches src/components/public/products.jsx so
 * the existing translations apply. Links starting with / go to the app (login, registration, demos) or to
 * another public page; full URLs open in a new tab.
 */
export const SCHOOL_ERP_URL = 'https://myschool-d5f9fueuajgvdkaj.westus3-01.azurewebsites.net/';
export const SCHOOL_PRICING_URL = 'https://myschool-d5f9fueuajgvdkaj.westus3-01.azurewebsites.net/pricing';

export const CONTACT = {
  supportEmail: 'support@mysuccessai.in',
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
    who: 'For marriage hall and party hall owners',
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
      'Hall expense tracking',
      'Booking and payment reports',
    ],
    cta: { label: 'Register your mahal', href: '/mahal-reg' },
    demo: { label: 'Register your mahal, 1 month free', href: '/mahal-reg' },
    pricing: '/pricing?product=mahal',
    showcase: true,
  },
  {
    id: 'school',
    who: 'For school admins, staff and parents',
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
      'School website with news and updates',
    ],
    cta: { label: 'Open School ERP', href: SCHOOL_ERP_URL, external: true },
    demo: { label: 'Open the School ERP demo', href: SCHOOL_ERP_URL, external: true },
    pricing: SCHOOL_PRICING_URL,
    showcase: true,
  },
  {
    id: 'moitech',
    who: 'For families recording moi (gifts) at their function',
    icon: 'moi',
    color: '#6b1328',
    title: 'DigiMoi',
    tagline: 'Moi and function accounting, done in minutes',
    summary:
      'Record every moi gift by name, village and amount during the function, then see totals, expenses and the handover summary the same evening.',
    features: [
      'Record moi entries by name, village and amount',
      'Type names in Tamil from an English keyboard',
      'Track function expenses and other receipts',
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
    who: 'For builders, contractors and their site staff',
    icon: 'construction',
    color: '#b5651d',
    title: 'Construction App',
    mobileOnly: true,
    tagline: 'Run every building site from your phone',
    summary:
      'An Android app for builders and contractors: attendance, daily reports with photos, materials, tasks and wages for every site, even where there is no signal.',
    features: [
      'Attendance in seconds: Present, Half day or Absent, overtime, or "Same as yesterday" in one tap',
      'Projects with their own site team: logins for supervisors and engineers',
      'Daily report with weather, voice typing and site photos; send for approval or share as PDF on WhatsApp',
      'Materials received, used, wasted and returned, with stock on site',
      'Tasks with due dates, and site issues that flag what is holding up the work',
      'Wages worked out from attendance; record wages and advances paid by cash, UPI or bank',
      'Week or month report and site timeline to share with your client',
      'Works offline at the site and sends everything when the signal is back',
    ],
    cta: { label: 'Get the Android app', href: '/download-app?app=construction' },
    demo: { label: 'Get the Android app, 1 month free', href: '/download-app?app=construction' },
    pricing: '/pricing?product=construction',
    showcase: true,
  },
  {
    id: 'custom',
    who: 'For any business that needs its own software',
    icon: 'custom',
    color: '#2b3a7a',
    title: 'Custom Software',
    tagline: 'Software built around your business',
    summary:
      'Tell us how your business works. We design and build software made for your process and deliver it within a month.',
    features: [
      'Free consultation to understand your business',
      'Web and mobile apps designed around how you work',
      'Billing, stock, bookings, customers, staff and reports',
      'In English and Indian languages, on any device',
      'Ready within a month, with training and ongoing support',
    ],
    cta: { label: 'Tell us your requirement', href: '/contactus?topic=Custom%20Software' },
  },
  {
    id: 'healthcare',
    who: 'For clinics and small hospitals',
    icon: 'health',
    color: '#9b2c2c',
    title: 'Healthcare Software',
    comingSoon: true,
    tagline: 'Clinic and hospital management, coming soon',
    summary:
      'Appointments, patient records, billing and pharmacy stock for clinics and small hospitals, with reminders for patients and reports for doctors.',
    features: [
      'Appointment booking and queue display',
      'Patient records, prescriptions and visit history',
      'Billing, receipts and insurance details',
      'Pharmacy and consumables stock',
      'SMS and WhatsApp reminders for patients',
    ],
    cta: { label: 'Register interest', href: '/contactus?topic=Healthcare%20Software' },
  },
];
