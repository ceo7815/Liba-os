/** Presence only. Callers must never receive the variable's value. */
export type CredentialCheck = {
  name: string;
  present: boolean;
};

export type FlagReadiness = {
  id: string;
  label: string;
  flag: string;
  flagOn: boolean;
  credentials: CredentialCheck[];
  ready: boolean;
  note: string;
};

function present(name: string): boolean {
  const value = process.env[name];
  return typeof value === "string" && value.trim().length > 0;
}

function flagOn(name: string): boolean {
  return process.env[name] === "1";
}

/**
 * Admin checklist for turning office flags on.
 * Returns names and booleans. It does not return, echo, or measure secret values.
 */
export function officeReadiness(): FlagReadiness[] {
  const liveCreds = [
    { name: "SUPABASE_SERVICE_ROLE_KEY", present: present("SUPABASE_SERVICE_ROLE_KEY") },
    { name: "NEXT_PUBLIC_SUPABASE_URL", present: present("NEXT_PUBLIC_SUPABASE_URL") },
  ];
  const dialCreds = [{ name: "VOICENTER_API_CODE", present: present("VOICENTER_API_CODE") }];
  const surenseCreds = [
    { name: "SURENSE_CLIENT_ID", present: present("SURENSE_CLIENT_ID") },
    { name: "SURENSE_CLIENT_SECRET", present: present("SURENSE_CLIENT_SECRET") },
  ];
  const greenCreds = [
    { name: "GREEN_API_URL", present: present("GREEN_API_URL") },
    { name: "GREEN_API_INSTANCE_ID", present: present("GREEN_API_INSTANCE_ID") },
    { name: "GREEN_API_TOKEN", present: present("GREEN_API_TOKEN") },
  ];
  const sumitCreds = [
    { name: "SUMIT_COMPANY_ID", present: present("SUMIT_COMPANY_ID") },
    { name: "SUMIT_API_KEY", present: present("SUMIT_API_KEY") },
  ];
  const meckanoCreds = [
    { name: "MECKANO_API_BASE", present: present("MECKANO_API_BASE") },
    { name: "MECKANO_API_KEY", present: present("MECKANO_API_KEY") },
  ];

  return [
    {
      id: "live-read",
      label: "קריאה חיה של ספירות",
      flag: "OFFICE_LIVE_READ",
      flagOn: flagOn("OFFICE_LIVE_READ"),
      credentials: liveCreds,
      ready: flagOn("OFFICE_LIVE_READ") && liveCreds.every((item) => item.present),
      note: "קריאה בלבד. אין כתיבה.",
    },
    {
      id: "voicenter",
      label: "חיוג Voicenter",
      flag: "OFFICE_VOICENTER_DIAL",
      flagOn: flagOn("OFFICE_VOICENTER_DIAL"),
      credentials: dialCreds,
      ready: flagOn("OFFICE_VOICENTER_DIAL") && dialCreds.every((item) => item.present),
      note: "המסך לא מחייג. הדגל נשאר כבוי עד אישור.",
    },
    {
      id: "surense",
      label: "קריאת מקורות סורנס",
      flag: "OFFICE_SURENSE_READ",
      flagOn: flagOn("OFFICE_SURENSE_READ"),
      credentials: surenseCreds,
      ready: flagOn("OFFICE_SURENSE_READ") && surenseCreds.every((item) => item.present),
      note: "קריאה בלבד. כתיבה חסומה גם כשהדגל דולק.",
    },
    {
      id: "har-habituah",
      label: "ייבוא הר הביטוח",
      flag: "אין דגל",
      flagOn: true,
      credentials: [],
      ready: true,
      note: "עובד בלי פרטי גישה. מדביקים ייצוא אקסל במסך הכיסוי.",
    },
    {
      id: "sms2010",
      label: "SMS2010",
      flag: "אין ממשק פומבי",
      flagOn: false,
      credentials: [],
      ready: false,
      note: "מתאם וארגז חול בלבד. לא נמצא תיעוד API.",
    },
    {
      id: "greenapi",
      label: "וואטסאפ GreenAPI",
      flag: "OFFICE_GREENAPI_SEND",
      flagOn: flagOn("OFFICE_GREENAPI_SEND"),
      credentials: greenCreds,
      ready: flagOn("OFFICE_GREENAPI_SEND") && greenCreds.every((item) => item.present),
      note: "המסך מייצר טיוטה. שליחה דורשת גם את שי וגם את נדב.",
    },
    {
      id: "sms",
      label: "SMS יוצא",
      flag: "OFFICE_SMS_SEND",
      flagOn: flagOn("OFFICE_SMS_SEND"),
      credentials: [],
      ready: false,
      note: "אין ספק פומבי. הדגל לא משחרר שליחה.",
    },
    {
      id: "sumit",
      label: "מייל SUMIT",
      flag: "OFFICE_SUMIT_EMAIL",
      flagOn: flagOn("OFFICE_SUMIT_EMAIL"),
      credentials: sumitCreds,
      ready: flagOn("OFFICE_SUMIT_EMAIL") && sumitCreds.every((item) => item.present),
      note: "טיוטת מסמך בלבד עד שני אישורים. ברירת המחדל לא שולחת מייל.",
    },
    {
      id: "meckano",
      label: "שעות Meckano",
      flag: "OFFICE_MECKANO_READ",
      flagOn: flagOn("OFFICE_MECKANO_READ"),
      credentials: meckanoCreds,
      ready: flagOn("OFFICE_MECKANO_READ") && meckanoCreds.every((item) => item.present),
      note: "הכתובת מגיעה מתמיכת Meckano. בלי כתובת אין קריאה.",
    },
  ];
}

export function localDemoOn(): boolean {
  return process.env.OFFICE_LOCAL_DEMO === "1";
}
