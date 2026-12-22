import { useState } from "react";
import { useTranslation } from "react-i18next";
import "./LoginStories.css";

// Order: hall caption, gift caption, wedding, booked, total, reports, pause, play.
const labels = {
  en: ["Book dates and track advances.", "Record gifts by name and see the total.", "Wedding", "Booked", "Total", "PDF and Excel reports", "Pause animations", "Play animations"],
  ta: ["தேதி பதிவு செய்து முன்பணத்தைக் கண்காணிக்கவும்.", "பெயர் வாரியாக மொய்யைப் பதிவு செய்து மொத்தத்தைப் பாருங்கள்.", "திருமணம்", "பதிவானது", "மொத்தம்", "PDF மற்றும் Excel அறிக்கைகள்", "அசைவுகளை நிறுத்து", "அசைவுகளை இயக்கு"],
  hi: ["तारीख बुक करें और अग्रिम राशि देखें।", "नाम के साथ उपहार दर्ज करें और कुल राशि देखें।", "विवाह", "बुक किया गया", "कुल", "PDF और Excel रिपोर्ट", "एनिमेशन रोकें", "एनिमेशन चलाएँ"],
  te: ["తేదీ బుక్ చేసి అడ్వాన్స్‌ను చూడండి.", "పేరుతో కానుకలు నమోదు చేసి మొత్తం చూడండి.", "వివాహం", "బుక్ అయింది", "మొత్తం", "PDF మరియు Excel నివేదికలు", "యానిమేషన్లు ఆపండి", "యానిమేషన్లు ప్లే చేయండి"],
  kn: ["ದಿನಾಂಕ ಕಾಯ್ದಿರಿಸಿ ಮತ್ತು ಮುಂಗಡವನ್ನು ಗಮನಿಸಿ.", "ಹೆಸರಿನೊಂದಿಗೆ ಉಡುಗೊರೆ ದಾಖಲಿಸಿ ಮತ್ತು ಒಟ್ಟು ಮೊತ್ತ ನೋಡಿ.", "ಮದುವೆ", "ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ", "ಒಟ್ಟು", "PDF ಮತ್ತು Excel ವರದಿಗಳು", "ಅನಿಮೇಷನ್ ನಿಲ್ಲಿಸಿ", "ಅನಿಮೇಷನ್ ಆರಂಭಿಸಿ"],
  ml: ["തീയതി ബുക്ക് ചെയ്ത് മുൻകൂർ തുക പരിശോധിക്കുക.", "പേര് സഹിതം സമ്മാനങ്ങൾ രേഖപ്പെടുത്തി ആകെ തുക കാണുക.", "വിവാഹം", "ബുക്ക് ചെയ്തു", "ആകെ", "PDF, Excel റിപ്പോർട്ടുകൾ", "ആനിമേഷൻ നിർത്തുക", "ആനിമേഷൻ തുടങ്ങുക"],
};

function Hall() {
  return (
    <svg viewBox="0 0 124 112" aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="60" cy="55" r="48" fill="#ffebc0" />
      <path fill="#dfa154" d="M8 53 21 37h69l13 16Z" />
      <path fill="#fff" d="M13 53h85v34H13z" />
      {[20, 34, 70, 84].map(x => <rect key={x} x={x} y="60" width="8" height="16" rx="4" fill="#795486" />)}
      <path fill="#fde0a8" d="M40 39h31v48H40z" />
      <path fill="#973e68" d="M36 41Q31 29 48 23l7-7 8 7Q80 29 75 41ZM46 87V64a9.5 9.5 0 0 1 19 0v23Z" />
      <path stroke="#be7b42" strokeWidth="3" d="M10 87h89M55 17v-6" />
      <g className="ls-calendar">
        <rect x="72" y="56" width="44" height="45" rx="8" fill="white" stroke="#d9b89f" />
        <path fill="#c13f60" d="M72 70v-6q0-8 8-8h28q8 0 8 8v6Z" />
        <path stroke="#512d54" strokeWidth="4" d="M82 52v9m24-9v9" />
        <text x="94" y="93" textAnchor="middle" fontSize="22" fontWeight="bold" fill="#39284d">21</text>
      </g>
      <g className="ls-confirm">
        <circle cx="112" cy="99" r="11" fill="#08775b" />
        <path d="m106 99 4 4 8-9" fill="none" stroke="white" strokeWidth="3" />
      </g>
    </svg>
  );
}

function Gift() {
  return (
    <svg viewBox="0 0 124 112" aria-hidden="true" strokeLinejoin="round">
      <circle cx="62" cy="56" r="48" fill="#e4defe" />
      <path fill="#6641a4" d="M15 52 62 18l47 34v42H15Z" />
      <g className="ls-cash">
        <rect x="29" y="20" width="66" height="60" rx="6" fill="#fffbec" stroke="#edc261" />
        <circle cx="62" cy="44" r="19" fill="#ffcd57" stroke="#e4a32e" strokeWidth="2" />
        <text x="62" y="52" textAnchor="middle" fontWeight="bold" fontSize="22" fill="#6a4113">₹</text>
      </g>
      <path fill="#9879e6" d="m15 52 47 26 47-26v40q0 6-6 6H21q-6 0-6-6Z" />
      <path fill="#7951cf" d="M17 96 62 67l45 29q-1 2-5 2H22q-4 0-5-2Z" />
      <circle cx="62" cy="76" r="9" fill="#ffd36b" stroke="#fff2bd" strokeWidth="2" />
      <path className="ls-stars" fill="#c68a13" d="m15 21 3 8 8 3-8 3-3 8-3-8-8-3 8-3Zm92-10 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" />
    </svg>
  );
}

function Story({ art, name, caption, steps }) {
  return (
    <div className="ls-story">
      {art}
      <div>
        <strong>{name}</strong>
        <div>{caption}</div>
        <div className="ls-steps" aria-hidden="true">
          {steps.map((line, i) => <span key={i}>{line}</span>)}
        </div>
      </div>
    </div>
  );
}

export default function LoginStories() {
  const { t, i18n } = useTranslation();
  const [paused, setPaused] = useState(false);
  const language = (i18n.resolvedLanguage || i18n.language || "en").split("-")[0];
  const [hall, gifts, wedding, booked, total, reports, pause, play] = labels[language] || labels.en;
  const date = new Intl.DateTimeFormat(labels[language] ? language : "en", { day: "numeric", month: "short" }).format(new Date(2027, 10, 21));

  return (
    <div className="login-stories" data-paused={paused}>
      <Story art={<Hall />} name="Mahal Management" caption={hall}
        steps={[`${date} · ${wedding}`, `${t("advance", "Advance")} · ₹25,000`, `✓ ${date} · ${booked}`]} />
      <Story art={<Gift />} name="DigiMoi" caption={gifts}
        steps={["Meena · ₹1,001", "Arun · ₹2,001", `${total} · ₹3,002`]} />
      <div className="ls-footer">
        <span>{reports}</span>
        <button type="button" onClick={() => setPaused(p => !p)} aria-label={paused ? play : pause} title={paused ? play : pause}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M4 2v14l12-7Z" : "M4 3h3v12H4Zm7 0h3v12h-3Z"} />
          </svg>
        </button>
      </div>
    </div>
  );
}
