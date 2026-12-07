import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import LocalHospitalOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined';
import DashboardCustomizeOutlinedIcon from '@mui/icons-material/DashboardCustomizeOutlined';
import ConstructionOutlinedIcon from '@mui/icons-material/ConstructionOutlined';
import { Link as RouterLink } from 'react-router-dom';

export const SCHOOL_ERP_URL = 'https://myschool-d5f9fueuajgvdkaj.westus3-01.azurewebsites.net/';
export const SCHOOL_PRICING_URL = 'https://myschool-d5f9fueuajgvdkaj.westus3-01.azurewebsites.net/pricing';

/** Props that make a MUI Button or MenuItem follow a product link: in-app route or external site. */
export const linkProps = (link) =>
  link?.href
    ? { component: 'a', href: link.href, target: '_blank', rel: 'noopener noreferrer' } // 'a' so menu items (li by default) also open the link
    : { component: RouterLink, to: link?.to };

/**
 * The MySuccess products, in the order the site shows them (Mahal Management, School ERP, DigiMoi, Construction, then the rest). Each live product has its own demo and pricing link. Titles and long descriptions come from the
 * translation files (titleKey / descriptionKey) so they show in all languages.
 */
export const PRODUCTS = [
  {
    id: 'mahal',
    who: 'For marriage hall and party hall owners',
    titleKey: 'mahalManagement',
    title: 'Mahal Management',
    descriptionKey: 'mahalDescription',
    tagline: 'Bookings, payments and expenses for marriage halls',
    summary:
      'See which dates are free, book events, record advances and balances, and keep every hall expense in one place.',
    icon: <ApartmentOutlinedIcon />,
    color: '#f59e0b',
    features: [
      'Online booking site: customers find your hall, check free dates and send requests',
      'Booking calendar with real-time availability and no double bookings',
      'Approve requests, take direct bookings for marriages, birthdays and more',
      'Advance, balance and payment records',
      'Hall expense tracking',
      'Booking and payment reports',
    ],
    cta: { label: 'Register your mahal', to: '/mahal-reg' },
    // For hall owners: register the mahal and use the app free for 1 month.
    demo: { label: 'Register your mahal, 1 month free', to: '/mahal-reg' },
    pricing: { to: '/pricing?product=mahal' },
    start: {
      title: 'Own a mahal? Try it free for 1 month',
      steps: [
        'Register your mahal with your mobile number.',
        'Sign in with your mobile number and password.',
        'Add your hall details, switch on online booking and start taking bookings.',
      ],
      action: { label: 'Register your mahal', to: '/mahal-reg' },
      signIn: true,
      note: 'Looking for a hall for your event? Use Book a mahal instead.',
      noteLink: { label: 'Book a mahal', to: '/mahals' },
    },
  },
  {
    id: 'school',
    who: 'For school admins, staff and parents',
    titleKey: 'schoolWebsiteERP',
    title: 'School Website with ERP',
    descriptionKey: 'schoolDescription',
    tagline: 'A school website and office system in one',
    summary:
      'A public website for your school plus the office tools behind it: students, attendance, exams, fees and a portal for parents and teachers.',
    icon: <SchoolOutlinedIcon />,
    color: '#10b981',
    features: [
      'Student records and admissions',
      'Attendance and exam results',
      'Fee collection and receipts',
      'Portal for teachers, students and parents',
      'School website with news and updates',
    ],
    cta: { label: 'Open School ERP', href: SCHOOL_ERP_URL },
    demo: { label: 'Open the School ERP demo', href: SCHOOL_ERP_URL },
    // School has its own price list on the School ERP site
    pricing: { href: SCHOOL_PRICING_URL },
  },
  {
    id: 'moitech',
    who: 'For families recording moi (gifts) at their function',
    titleKey: 'moitech',
    title: 'DigiMoi',
    descriptionKey: 'moitechDescription',
    tagline: 'Moi and function accounting, done in minutes',
    summary:
      'Record every moi gift by name, village and amount during the function, then see totals, expenses and the handover summary the same evening.',
    icon: <VolunteerActivismOutlinedIcon />,
    color: '#6366f1',
    features: [
      'Record moi entries by name, village and amount',
      'Type names in Tamil from an English keyboard',
      'Track function expenses and other receipts',
      'Income, expense and village-wise reports as PDF or Excel',
      'Handover summary for the family at the end',
    ],
    cta: { label: 'Try DigiMoi free', to: '/purchase' },
    demo: { label: 'Start the free trial', to: '/purchase' },
    pricing: { to: '/pricing?product=moitech' },
    // Shown when someone picks Moitech from the footer.
    start: {
      title: 'Want to try DigiMoi?',
      steps: [
        'Register with your mobile number. The first 7 days are free.',
        'Sign in with your mobile number and password.',
        'Add your function and start recording moi entries.',
      ],
      action: { label: 'Register for free', to: '/purchase' },
      signIn: true,
    },
  },
  {
    id: 'construction',
    who: 'For builders, contractors and their site staff',
    titleKey: 'constructionApp',
    title: 'Construction App',
    descriptionKey: 'constructionDescription',
    // Only in the Android app: there is no website sign-up; people sign up inside the app.
    mobileOnly: true,
    tagline: 'Run every building site from your phone',
    summary:
      'An Android app for builders and contractors: attendance, daily reports with photos, materials, tasks and wages for every site, even where there is no signal.',
    icon: <ConstructionOutlinedIcon />,
    color: '#ea580c',
    features: [
      'Projects with their own site team: logins for supervisors and engineers',
      'Attendance in seconds: Present, Half day or Absent, overtime, or "Same as yesterday" in one tap',
      'Daily report with weather, voice typing and site photos; send for approval or share as PDF on WhatsApp',
      'Materials received, used, wasted and returned, with stock on site',
      'Tasks with due dates, and site issues that flag what is holding up the work',
      'Wages worked out from attendance; record wages and advances paid by cash, UPI or bank',
      'Week or month report and site timeline to share with your client',
      'Works offline at the site and sends everything when the signal is back',
    ],
    cta: { label: 'Get the Android app', to: '/download-app?app=construction' },
    demo: { label: 'Get the Android app, 1 month free', to: '/download-app?app=construction' },
    pricing: { to: '/pricing?product=construction' },
    start: {
      title: 'Run your building sites from your phone',
      steps: [
        'Install the MySuccess app on your Android phone.',
        'Open the app, pick Construction and tap Create an account. Verify your mobile with an OTP and set a password. The first month is free.',
        'Add your site, workers and site staff, then mark attendance and send daily reports.',
      ],
      action: { label: 'Get the Android app', to: '/download-app?app=construction' },
    },
  },
  {
    id: 'custom',
    who: 'For any business that needs its own software',
    titleKey: 'customSoftware',
    title: 'Custom Software',
    descriptionKey: 'customSoftwareDescription',
    tagline: 'Software built around your business',
    summary:
      'Tell us how your business works. We design and build software made for your process and deliver it within a month.',
    icon: <DashboardCustomizeOutlinedIcon />,
    color: '#0ea5e9',
    features: [
      'Free consultation to understand your business',
      'Web and mobile apps designed around how you work',
      'Billing, stock, bookings, customers, staff and reports',
      'In English and Indian languages, on any device',
      'Ready within a month, with training and ongoing support',
    ],
    cta: { label: 'Tell us your requirement', to: '/contactus?topic=Custom%20Software' },
    start: {
      title: 'Need software for your business?',
      steps: [
        'Tell us what your business does and how you work today.',
        'We call you within one working day to understand the details.',
        'Your software is ready within a month, with training.',
      ],
      action: { label: 'Tell us your requirement', to: '/contactus?topic=Custom%20Software' },
    },
  },
  {
    id: 'healthcare',
    who: 'For clinics and small hospitals',
    titleKey: 'healthcareSoftware',
    title: 'Healthcare Software',
    descriptionKey: 'healthcareDescription',
    tagline: 'Clinic and hospital management, coming soon',
    summary:
      'Appointments, patient records, billing and pharmacy stock for clinics and small hospitals, with reminders for patients and reports for doctors.',
    icon: <LocalHospitalOutlinedIcon />,
    color: '#ef4444',
    comingSoon: true,
    features: [
      'Appointment booking and queue display',
      'Patient records, prescriptions and visit history',
      'Billing, receipts and insurance details',
      'Pharmacy and consumables stock',
      'SMS and WhatsApp reminders for patients',
    ],
    cta: { label: 'Register interest', to: '/contactus?topic=Healthcare%20Software' },
    start: {
      title: 'Healthcare Software is coming soon',
      steps: [
        'Leave your name and number with the topic "Healthcare Software".',
        'We will tell you as soon as it is ready and set up a demo for you.',
      ],
      action: { label: 'Register interest', to: '/contactus?topic=Healthcare%20Software' },
    },
  },
];

/** Products people can use today. */
export const LIVE_PRODUCTS = PRODUCTS.filter((p) => !p.comingSoon);

/** Products with a demo to try (Custom Software starts with a conversation instead). */
export const DEMO_PRODUCTS = LIVE_PRODUCTS.filter((p) => p.demo);

export const CONTACT = {
  supportEmail: 'support@mysuccessai.in',
  email: 'mysuccesstechnologies@gmail.com',
  phoneDisplay: '+91 80503 86769',
  phoneTel: '+918050386769',
  whatsapp: '918050386769',
  city: 'Bangalore, India',
  hours: 'Mon – Sat, 9:00 AM – 8:00 PM IST',
};
