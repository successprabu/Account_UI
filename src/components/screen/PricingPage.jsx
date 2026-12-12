import { useTx } from '../../language/site';
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';

import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import { Link as RouterLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import VolunteerActivismOutlinedIcon from '@mui/icons-material/VolunteerActivismOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import ConstructionOutlinedIcon from '@mui/icons-material/ConstructionOutlined';

import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import StarIcon from '@mui/icons-material/StarBorder';
import SecurityIcon from '@mui/icons-material/Security';
import PublicIcon from '@mui/icons-material/Public';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import GroupsIcon from '@mui/icons-material/Groups';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import LockIcon from '@mui/icons-material/Lock';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

import AutorenewIcon from '@mui/icons-material/Autorenew';
import { cancelAutoPay, myAutoPay, reconcilePayments, reportPaymentFailure, startAutoPay, verifyAutoPay } from '../../api/autoPay';
import { loadCheckout } from '../../api/mahalOps';
import { REACT_APP_RAZORPAY_KEY_ID, SAVE_PAYMENT_ORDER_API, VERIFY_PAYMENT_API } from '../common/CommonApiURL';
import { SCHOOL_PRICING_URL } from '../public/products';
import { notify } from '../ui';
import { ACCESS_TERMS, MOI_PLANS, MOI_PRICES } from '../billing/moiPlans';
import { getPlanStatus } from '../billing/PlanLimit';
import PassBuyDialog from '../billing/PassBuyDialog';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';

/** Products with their own price list. School ERP keeps its price list on the School ERP site. */
const PRODUCT_TABS = [
  { id: 'moitech', label: 'DigiMoi', icon: <VolunteerActivismOutlinedIcon /> },
  { id: 'mahal', label: 'Mahal Management', icon: <ApartmentOutlinedIcon /> },
  { id: 'school', label: 'School ERP', icon: <SchoolOutlinedIcon />, href: SCHOOL_PRICING_URL },
  // Construction is only in the Android app: sign up there (1 month free); plans are bought by WhatsApp for now.
  { id: 'construction', label: 'Construction App', icon: <ConstructionOutlinedIcon /> },
];

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch (e) {
    return null;
  }
};

const inr = (v) => Number(v).toLocaleString('en-IN');

const PricingPage = () => {
  const tx = useTx();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useSearchParams();
  const wanted = params.get('product');
  const product = wanted === 'mahal' || wanted === 'construction' ? wanted : 'moitech';
  const [selectedPlan, setSelectedPlan] = useState('premium');
  // DigiMoi is sold yearly. Monthly (Standard ₹149) shows for a link with cycle=monthly (the renew screen, or renewing
  // a monthly plan) and for accounts whose access has ended or ends within 7 days.
  const [monthlyLink] = useState(() => params.get('cycle') === 'monthly');
  const [monthlyOpen, setMonthlyOpen] = useState(false);
  const monthlyRenew = monthlyLink || monthlyOpen;
  const [billingCycle, setBillingCycle] = useState(() => (product === 'moitech' && params.get('cycle') !== 'monthly' ? 'yearly' : 'monthly'));
  const [passOpen, setPassOpen] = useState(false);
  // 'once' = pay for one period (old flow); 'auto' = Razorpay subscription that renews by itself.
  const [payWay, setPayWay] = useState('once');
  const [autoPay, setAutoPay] = useState(null);
  const [stopping, setStopping] = useState(false);

  const loadAutoPay = useCallback(async () => {
    if (!readUser()?.primary_phone) return;
    const r = await myAutoPay(product);
    setAutoPay(r.ok ? r.data?.autoPay || null : null);
  }, [product]);
  useEffect(() => { loadAutoPay(); }, [loadAutoPay]);
  useEffect(() => {
    if (product !== 'moitech' || !readUser()?.primary_phone) return;
    getPlanStatus().then((r) => {
      const s = r.ok ? r.data : null;
      if (!s?.accessEnd) return;
      if (s.locked || new Date(s.accessEnd) - Date.now() < 7 * 86400000) {
        setMonthlyOpen(true);
        setBillingCycle('monthly');
      }
    });
  }, [product]);

  // Signed out: send to login with the chosen plan in ?next=, so payment opens as soon as they are back.
  const goSignIn = (plan) => {
    const back = `${pathname}?product=${product}&plan=${plan.id}&cycle=${plan.cycle}&way=${payWay}`;
    navigate(`/login?next=${encodeURIComponent(back)}`);
  };

  const autoPayOn = autoPay && ['created', 'authenticated', 'active', 'pending'].includes(autoPay.status);

  const stopAutoPay = async () => {
    setStopping(true);
    const r = await cancelAutoPay(product);
    setStopping(false);
    if (r.ok) {
      notify.success(tx('AutoPay stopped. Your plan stays on until the end of this period.'));
      loadAutoPay();
    } else notify.error(r.message || tx('Could not stop AutoPay. Please try again.'));
  };

  const handleAutoPay = async (plan) => {
    const user = readUser();
    if (!user?.primary_phone) {
      notify.info(tx('Please sign in. We will bring you back to pay for this plan.'));
      goSignIn(plan);
      return;
    }
    setLoading(true);
    try {
      const [Razorpay, start] = await Promise.all([loadCheckout(), startAutoPay(plan.id, plan.cycle)]);
      if (!start.ok) {
        notify.error(start.message || tx('Could not start AutoPay. Please try again.'));
        return;
      }
      if (!Razorpay) {
        notify.error(tx('Could not open the payment window. Check your connection and try again.'));
        return;
      }
      const d = start.data;
      const rzp = new Razorpay({
        key: d.keyId,
        subscription_id: d.subscriptionId,
        name: 'My Success',
        description: `${d.name} · ${tx(plan.cycle === 'yearly' ? 'Yearly' : 'Monthly')} AutoPay`,
        prefill: { contact: user.primary_phone },
        theme: { color: '#6366F1' },
        handler: async (resp) => {
          const v = await verifyAutoPay(resp);
          if (v.ok) {
            notify.success(tx('AutoPay is on. Your plan renews by itself.'));
            loadAutoPay();
          } else notify.error(v.message || tx('Payment could not be verified. If money was taken, contact us.'));
        },
      });
      rzp.open();
    } finally {
      setLoading(false);
    }
  };

  // DigiMoi: free trial, the one-function pass, Standard and Premium (shared with the public pricing page).
  const MOI_LOOK = {
    free: { color: '#6366F1', icon: <WbSunnyIcon /> },
    pass: { color: '#DC2626', icon: <ConfirmationNumberOutlinedIcon /> },
    standard: { color: '#10B981', icon: <StarIcon /> },
    premium: { color: '#F59E0B', icon: <EmojiEventsIcon /> },
  };
  const MONTHLY = { standard: MOI_PRICES.monthly, premium: 199 };
  const moitechPlans = MOI_PLANS.map((p) => {
    const monthly = monthlyRenew && billingCycle === 'monthly' && MONTHLY[p.id];
    return {
      ...p,
      ...MOI_LOOK[p.id],
      cycle: monthly ? 'monthly' : p.cycle,
      price: monthly ? MONTHLY[p.id] : p.price,
      period: monthly ? '/month' : p.period,
      features: p.features.map(([included, text]) => ({ included, text })),
    };
  });

  const mahalFeatures = [
    'Your hall on the online booking site',
    'Customers check free dates and send requests',
    'Unlimited bookings for marriages, birthdays and more',
    'Booking calendar with no double bookings',
    'Advance, balance and payment records',
    'Dashboard and monthly booking reports',
  ];
  const mahalPlans = [
    {
      id: 'mahal-free',
      name: 'Free trial',
      cycle: 'trial',
      price: 0,
      period: 'for 1 month',
      color: '#6366F1',
      icon: <WbSunnyIcon />,
      popular: false,
      features: [...mahalFeatures.map((text) => ({ included: true, text })), { included: false, text: 'Priority support' }],
      buttonText: 'Start 1 month free',
      description: 'Every feature free for your first month',
    },
    {
      id: 'mahal-monthly',
      name: 'Monthly',
      cycle: 'monthly',
      price: 4999,
      period: '/month',
      color: '#10B981',
      icon: <StarIcon />,
      popular: false,
      features: [...mahalFeatures.map((text) => ({ included: true, text })), { included: true, text: 'Phone and WhatsApp support' }],
      buttonText: 'Choose Monthly',
      description: 'Pay month by month, stop anytime',
    },
    {
      id: 'mahal-yearly',
      name: 'Yearly',
      cycle: 'yearly',
      price: 49999,
      period: '/year',
      color: '#F59E0B',
      icon: <EmojiEventsIcon />,
      popular: true,
      saving: tx('Save ₹{{amount}} a year', { amount: inr(4999 * 12 - 49999) }),
      features: [...mahalFeatures.map((text) => ({ included: true, text })), { included: true, text: 'Priority support and free setup' }],
      buttonText: 'Choose Yearly',
      description: 'Best value: about 2 months free',
    },
  ];

  // Construction App (Android only). Sign up in the app; a paid plan is arranged with us on WhatsApp,
  // because the app has no online plan payment yet.
  const constructionFeatures = [
    'Sites with their own site team',
    'Daily attendance with overtime',
    'Daily reports with site photos, PDF and WhatsApp',
    'Materials, tasks and site issues',
    'Workers, wages, advances and payments',
    'Works offline at the site',
  ];
  const constructionPlans = [
    {
      id: 'construction-free',
      name: 'Free trial',
      cycle: 'trial',
      price: 0,
      period: 'for 1 month',
      color: '#6366F1',
      icon: <WbSunnyIcon />,
      popular: false,
      features: constructionFeatures.map((text) => ({ included: true, text })),
      buttonText: 'Get the app, 1 month free',
      description: 'Every feature free for your first month',
    },
    {
      id: 'construction-monthly',
      name: 'Monthly',
      cycle: 'monthly',
      price: 399,
      period: '/month',
      color: '#10B981',
      icon: <StarIcon />,
      popular: false,
      features: [...constructionFeatures.map((text) => ({ included: true, text })), { included: true, text: 'Phone and WhatsApp support' }],
      buttonText: 'Choose Monthly',
      description: 'Pay month by month, stop anytime',
      inApp: true,
    },
    {
      id: 'construction-yearly',
      name: 'Yearly',
      cycle: 'yearly',
      price: 3990,
      period: '/year',
      color: '#F59E0B',
      icon: <EmojiEventsIcon />,
      popular: true,
      saving: tx('Save ₹{{amount}} a year', { amount: inr(399 * 12 - 3990) }),
      features: [...constructionFeatures.map((text) => ({ included: true, text })), { included: true, text: 'Priority support and free setup' }],
      buttonText: 'Choose Yearly',
      description: 'Best value: 2 months free',
      inApp: true,
    },
  ];


  const plans = product === 'mahal' ? mahalPlans : product === 'construction' ? constructionPlans : moitechPlans;

  // Back from sign-in with ?plan=: pick the same cycle and way, then open payment once.
  const resumed = useRef(false);
  const wantPlan = params.get('plan');
  const wantCycle = params.get('cycle') === 'yearly' || (product === 'moitech' && !monthlyRenew) ? 'yearly' : 'monthly';
  const wantWay = params.get('way') === 'auto' ? 'auto' : 'once';
  useEffect(() => {
    if (!wantPlan || resumed.current || !readUser()?.primary_phone) return;
    if (wantPlan === 'pass') {
      resumed.current = true;
      setParams({}, { replace: true });
      setPassOpen(true);
      return;
    }
    if (billingCycle !== wantCycle) { setBillingCycle(wantCycle); return; }
    if (payWay !== wantWay) { setPayWay(wantWay); return; }
    const plan = plans.find((p) => p.id === wantPlan && p.cycle !== 'trial');
    resumed.current = true;
    setParams(product === 'moitech' ? {} : { product }, { replace: true });
    if (!plan) return;
    setSelectedPlan(plan.id);
    loadCheckout().then(() => (wantWay === 'auto' ? handleAutoPay : handlePayment)(plan));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wantPlan, billingCycle, payWay]);
  const switchProduct = (_, id) => {
    const tab = PRODUCT_TABS.find((p) => p.id === id);
    if (!tab || tab.href || tab.to) return;
    setParams(id === 'moitech' ? {} : { product: id }, { replace: true });
    setSelectedPlan(id === 'mahal' ? 'mahal-yearly' : id === 'construction' ? 'construction-yearly' : 'premium');
  };

  const faqs = [
    {
      question: 'How does the free trial work?',
      answer: product === 'mahal'
        ? 'Register your mahal and use every feature free for one month. No card needed. Choose monthly or yearly when you are ready.'
        : product === 'construction'
        ? 'Install the app, pick Construction and tap Sign up. Every feature is free for one month. No card needed. Then choose monthly or yearly.'
        : 'Use DigiMoi free for 7 days: the admin login only, one function and up to 300 entries. No card needed. Then buy the ₹299 pass for that one function, or choose Standard or Premium for all your functions.'
    },
    {
      question: 'Can I change plans later?',
      answer: 'Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.'
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'We accept all major credit/debit cards, UPI, Net Banking, and mobile wallets through Razorpay.'
    },
    {
      question: 'Is there a setup fee?',
      answer: 'No setup fees. You pay only the price of the plan you choose.'
    },
    {
      question: 'Do you offer refunds?',
      answer: 'We offer a 30-day money-back guarantee on annual plans if you\'re not satisfied.'
    }
  ];

  const benefits = [
    { icon: <SecurityIcon />, title: 'Secure payments', description: 'Payments are handled by Razorpay over an encrypted connection' },
    { icon: <PublicIcon />, title: 'UPI, cards and net banking', description: 'Pay the way you prefer, including UPI apps and wallets' },
    { icon: <AccessTimeIcon />, title: 'Instant Activation', description: 'Get started immediately after payment' },
    { icon: <GroupsIcon />, title: 'Help when you need it', description: 'Reach us by phone, email or WhatsApp' }
  ];

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handlePayment = async (plan) => {
    // The subscription is activated for the signed-in account, so payment needs a login.
    const user = readUser();
    if (!user?.primary_phone) {
      notify.info(tx('Please sign in. We will bring you back to pay for this plan.'));
      goSignIn(plan);
      return;
    }
    const cycle = plan.cycle;
    setLoading(true);

    try {
      const payload = {
        amount: plan.price, // In rupees; the API converts to paise for Razorpay
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
        plan: plan.id,
        billingCycle: cycle,
        customerEmail: '',
        customerPhone: user.primary_phone
      };

      const orderResponse = await axios.post(SAVE_PAYMENT_ORDER_API, payload);
      console.log('Create order raw response:', orderResponse);
      const orderData = orderResponse && orderResponse.data ? orderResponse.data : {};
      console.log('Create order response data:', orderData);
      const nested = orderData.data || orderData.result || {};
      const amountFromResponse = orderData.amount || nested.amount || payload.amount;
      const orderId = orderData.orderId || orderData.id || orderData.order_id || nested.orderId || nested.id || nested.order_id;

      if (!orderId) {
        console.error('create-order API did not return an order id. Response:', orderResponse);
        setLoading(false);
        alert('Payment initialization failed: server did not return an order id. Check console/network for details.');
        return;
      }

      // Initialize Razorpay
      let completed = false;
      const options = {
        // The key the server made the order with (Azure Razorpay__KeyId); the built-in one only as a fallback.
        key: nested.key || nested.Key || orderData.key || REACT_APP_RAZORPAY_KEY_ID,
        amount: amountFromResponse,
        currency: 'INR',
        name: 'MySuccess.Com',
        description: `${product === 'mahal' ? 'Mahal Management' : 'DigiMoi'} ${plan.name} - ${cycle === 'monthly' ? 'Monthly' : 'Yearly'}`,
        image: 'logo-badge.png',
        order_id: orderId,
        handler: async function (response) {
          completed = true;
          try {
            console.log('Razorpay handler response:', response);

            const razorpayOrderId = response.razorpay_order_id || response.order_id || response.id;
            const razorpayPaymentId = response.razorpay_payment_id || response.payment_id || response.razorpay_paymentid;
            const razorpaySignature = response.razorpay_signature || response.signature || response.razorpay_signature;

            const verificationPayload = {
              RazorpayOrderId: razorpayOrderId,
              RazorpayPaymentId: razorpayPaymentId,
              RazorpaySignature: razorpaySignature,
              Plan: plan.id,
              BillingCycle: cycle,
              amount: plan.price,
              CustomerPhone: user.primary_phone,
              CustomerName: user.name || '',
              createdBy: "System"
            };

            console.log('Verification payload:', verificationPayload);

            const verificationResponse = await axios.post(VERIFY_PAYMENT_API, verificationPayload);
            console.log('Verification response:', verificationResponse);
            const verificationData = verificationResponse.data;

            if (verificationData && verificationData.result) {
              alert('Payment successful! Your plan has been activated.');
              loadAutoPay();
              return;
            }
            console.error('Verification failed response:', verificationData);
          } catch (err) {
            console.error('Payment verification error:', err);
          }
          // The money may still have been taken: ask Razorpay directly and switch the plan on if it was.
          const again = await reconcilePayments();
          if (again.ok && again.data?.activated?.length) {
            alert('Payment successful! Your plan has been activated.');
            loadAutoPay();
          } else {
            alert(`We could not confirm the payment yet. If money was taken, your plan switches on by itself when you open My plan or the dashboard; or contact support with payment id ${response.razorpay_payment_id || ''}.`);
          }
        },
        prefill: {
          name: user.name || '',
          contact: user.primary_phone
        },
        notes: {
          plan: plan.id,
          billing_cycle: cycle
        },
        theme: {
          color: plan.color
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
            // Closed without paying: keep it in the payment trail (a later success still wins on the server).
            if (!completed) reportPaymentFailure({ orderId, cancelled: true });
          }
        }
      };

      const rzp = new window.Razorpay(options);
      // A failed attempt (declined, timed out…): the customer can retry in the same window; we keep the reason.
      rzp.on('payment.failed', (resp) => {
        const e = resp?.error || {};
        reportPaymentFailure({ orderId, paymentId: e.metadata?.payment_id, reason: [e.description, e.reason].filter(Boolean).join(' · ') });
      });
      rzp.open();

    } catch (error) {
      console.error('Payment error:', error);
      if (error && error.response) {
        console.error('Server responded with:', error.response.status, error.response.data);
      }
      alert('Payment failed. Please try again. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  // The free trial starts by registering: Moitech for a demo account, Mahal for the hall.
  const handleFreeTrial = () => {
    navigate(product === 'mahal' ? '/mahal-reg' : product === 'construction' ? '/download-app?app=construction' : '/purchase');
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
      {/* Hero */}
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Stack direction="row" spacing={1} justifyContent="center" alignItems="center" sx={{ mb: 2 }}>
            <AutoAwesomeIcon color="primary" />
            <Typography variant="overline">{tx("Simple Pricing")}</Typography>
          </Stack>
          <Typography variant="h1" component="h1" gutterBottom sx={{ fontSize: { xs: 32, md: 44 } }}>
            {tx("Choose the Perfect Plan for Your ")}<Box component="span" sx={{ color: 'primary.main' }}>{tx(product === 'mahal' ? 'Mahal' : 'Business')}</Box>
          </Typography>

          <Tabs
            value={product}
            onChange={switchProduct}
            variant="scrollable"
            scrollButtons={false}
            sx={{ mt: 2, mb: 2, '& .MuiTab-root': { minHeight: 56, px: { xs: 1.5, sm: 2 } }, '& .MuiTabs-flexContainer': { justifyContent: { md: 'center' } } }}
            aria-label="Product"
          >
            {PRODUCT_TABS.map((p) =>
              p.href ? (
                <Tab key={p.id} value={p.id} icon={p.icon} iconPosition="start" label={<Stack direction="row" spacing={0.5} alignItems="center"><span>{tx(p.label)}</span><OpenInNewIcon sx={{ fontSize: 14 }} /></Stack>} component="a" href={p.href} target="_blank" rel="noopener noreferrer" />
              ) : p.to ? (
                <Tab key={p.id} value={p.id} icon={p.icon} iconPosition="start" label={tx(p.label)} component={RouterLink} to={p.to} />
              ) : (
                <Tab key={p.id} value={p.id} icon={p.icon} iconPosition="start" label={tx(p.label)} />
              )
            )}
          </Tabs>

          <Typography variant="subtitle1" color="text.secondary">
            {tx(product === 'mahal'
              ? 'Take marriage, birthday and event bookings online. First month free, no card needed.'
              : product === 'construction'
              ? 'Run every building site from the Android app. First month free, no card needed.'
              : 'Start with a 7-day free trial. Then pay ₹299 once for one function, or choose a yearly plan.')}
          </Typography>

          <Box sx={{ mt: 3, display: product === 'moitech' && monthlyRenew ? 'flex' : 'none', justifyContent: 'center' }}>
            <ToggleButtonGroup
              value={billingCycle}
              exclusive
              onChange={(e, val) => { if (val) setBillingCycle(val); }}
              size="small"
            >
              <ToggleButton value="monthly">{tx("Monthly")}</ToggleButton>
              <ToggleButton value="yearly">{tx("Yearly")}</ToggleButton>
            </ToggleButtonGroup>
            <Chip label={tx('Yearly saves more')} color="secondary" sx={{ ml: 2 }} />
          </Box>
        </motion.div>
      </Box>

      {/* Pay once or AutoPay */}
      <Box sx={{ textAlign: 'center', mb: 3, display: product === 'construction' ? 'none' : 'block' }}>
        <ToggleButtonGroup exclusive size="small" color="primary" value={payWay} onChange={(e, v) => v && setPayWay(v)}>
          <ToggleButton value="once"><CreditCardIcon fontSize="small" sx={{ mr: 0.75 }} />{tx('Pay once')}</ToggleButton>
          <ToggleButton value="auto"><AutorenewIcon fontSize="small" sx={{ mr: 0.75 }} />{tx('AutoPay (renews by itself)')}</ToggleButton>
        </ToggleButtonGroup>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {tx(payWay === 'auto'
            ? 'Approve once with UPI AutoPay or card. We charge the same price every period. Stop any time.'
            : 'Pay for one period. Renew yourself when it ends.')}
        </Typography>
        {autoPayOn && (
          <Box sx={{ mt: 2, display: 'inline-flex', alignItems: 'center', gap: 1.5, px: 2, py: 1, borderRadius: 2, border: 1, borderColor: 'success.light', flexWrap: 'wrap', justifyContent: 'center' }}>
            <AutorenewIcon color="success" fontSize="small" />
            <Typography variant="body2"><b>{tx('AutoPay is on')}</b> · {autoPay.plan} · {tx(autoPay.billingCycle === 'yearly' ? 'Yearly' : 'Monthly')} · ₹{inr(autoPay.amount)}</Typography>
            <Button size="small" color="error" disabled={stopping} onClick={stopAutoPay}>{tx('Stop AutoPay')}</Button>
          </Box>
        )}
      </Box>

      {/* Pricing cards */}
      <Grid container spacing={3} justifyContent="center">
        {plans.map((plan, index) => (
          <Grid item xs={12} sm={6} md={product === 'moitech' ? 3 : 4} key={`${product}-${plan.id}`}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} style={{ height: '100%' }}>
              <Card
                onClick={() => setSelectedPlan(plan.id)}
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderWidth: plan.popular ? 2 : 1,
                  borderColor: plan.popular ? 'primary.main' : 'divider',
                  position: 'relative',
                }}
              >
                <CardContent sx={{ flex: 1 }}>
                  {plan.popular && <Chip label={tx(product === 'moitech' ? 'Most popular' : 'Best value')} color="primary" size="small" sx={{ mb: 2 }} />}
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
                    <Box sx={{ color: plan.color }}>{plan.icon}</Box>
                    <Box>
                      <Typography variant="h6">{tx(plan.name)}</Typography>
                      <Typography variant="body2" color="text.secondary">{tx(plan.description)}</Typography>
                    </Box>
                  </Stack>

                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 2 }}>
                    <Typography variant="h2" component="p" sx={{ fontVariantNumeric: 'tabular-nums' }}>₹{inr(plan.price)}</Typography>
                    <Typography variant="body2" color="text.secondary">{tx(plan.period)}</Typography>
                  </Box>
                  {plan.saving && <Chip label={plan.saving} color="success" variant="outlined" size="small" sx={{ mb: 2, mt: -1 }} />}

                  <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
                    {plan.features.map((f, i) => (
                      <Box component="li" key={i} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        {f.included ? <CheckIcon color="primary" sx={{ mr: 1 }} /> : <CloseIcon color="disabled" sx={{ mr: 1 }} />}
                        <Typography variant="body2">{tx(f.text)}</Typography>
                      </Box>
                    ))}
                  </Box>
                </CardContent>
                <CardActions sx={{ flexDirection: 'column', alignItems: 'stretch', gap: 1.5, px: 2.5, pb: 2.5, '& > :not(style) ~ :not(style)': { ml: 0 } }}>
                  {plan.cycle === 'trial' ? (
                    <Button fullWidth size="large" variant="outlined" startIcon={<RocketLaunchIcon />} onClick={() => { setSelectedPlan(plan.id); handleFreeTrial(); }}>
                      {tx(plan.buttonText)}
                    </Button>
                  ) : plan.id === 'pass' ? (
                    <Button fullWidth size="large" variant="outlined" color="error" startIcon={<ConfirmationNumberOutlinedIcon />} onClick={() => {
                      setSelectedPlan(plan.id);
                      if (!readUser()?.primary_phone) {
                        notify.info(tx('Please sign in. We will bring you back to buy the pass.'));
                        navigate(`/login?next=${encodeURIComponent('/checkout?plan=pass')}`);
                      } else setPassOpen(true);
                    }}>
                      {tx(plan.buttonText)}
                    </Button>
                  ) : plan.inApp ? (
                    <Button fullWidth size="large" variant={plan.popular ? 'contained' : 'outlined'} startIcon={<CreditCardIcon />} component="a" href="/download-app?app=construction">
                      {tx(plan.buttonText)}
                    </Button>
                  ) : (
                    <Button
                      fullWidth
                      size="large"
                      variant={plan.popular ? 'contained' : 'outlined'}
                      startIcon={<CreditCardIcon />}
                      onClick={() => { setSelectedPlan(plan.id); (payWay === 'auto' ? handleAutoPay : handlePayment)(plan); }}
                      disabled={loading}
                    >
                      {loading && selectedPlan === plan.id ? <CircularProgress size={18} sx={{ mr: 1 }} /> : null}
                      {tx(plan.buttonText)}{payWay === 'auto' ? ` · ${tx('AutoPay')}` : ''}
                    </Button>
                  )}

                  {plan.inApp && (
                    <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
                      {tx('Pay in the Construction app: open Plans and prices and pay by UPI, card or net banking.')}
                    </Typography>
                  )}
                  {plan.note && (
                    <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>{tx(plan.note)}</Typography>
                  )}
                  {plan.cycle !== 'trial' && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                      <LockIcon fontSize="small" />{tx(" Secure payment powered by Razorpay")}
                    </Typography>
                  )}
                </CardActions>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {product === 'moitech' && (
        <Alert severity="info" icon={false} sx={{ mt: 3 }}>
          <Typography variant="subtitle2" gutterBottom>{tx('How long DigiMoi stays open')}</Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
            {ACCESS_TERMS.map((x) => <Typography component="li" variant="body2" key={x}>{tx(x)}</Typography>)}
          </Box>
        </Alert>
      )}
      {product === 'moitech' && (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 3 }}>
          <a href="/terms#digimoi-pass">{tx('How the ₹299 Function Pass works')}</a>{' · '}
          <a href="/terms#digimoi">{tx('Terms and conditions')}</a>
        </Typography>
      )}
      <PassBuyDialog open={passOpen} onClose={() => setPassOpen(false)} />

      {/* Benefits */}
      <Box sx={{ mt: 6 }}>
        <Grid container spacing={3}>
          {benefits.map((b, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Card variant="outlined" sx={{ p: 2 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box sx={{ color: 'primary.main' }}>{b.icon}</Box>
                  <Box>
                    <Typography variant="subtitle1">{tx(b.title)}</Typography>
                    <Typography variant="body2" color="text.secondary">{tx(b.description)}</Typography>
                  </Box>
                </Stack>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* FAQ */}
      <Box sx={{ mt: 6 }}>
        <Typography variant="h5" gutterBottom>{tx("Frequently Asked Questions")}</Typography>
        <Grid container spacing={2}>
          {faqs.map((faq, i) => (
            <Grid item xs={12} md={6} key={i}>
              <Card variant="outlined">
                <CardContent>
                  <Stack direction="row" spacing={2} alignItems="flex-start">
                    <HelpOutlineIcon color="action" />
                    <Box>
                      <Typography variant="subtitle1">{tx(faq.question)}</Typography>
                      <Typography variant="body2" color="text.secondary">{tx(faq.answer)}</Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Container>
  );
};

export default PricingPage;
