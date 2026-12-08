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
      note: "קריאה בלבד. אין כתיבה לסורנס.",
    },
  ];
}

export function localDemoOn(): boolean {
  return process.env.OFFICE_LOCAL_DEMO === "1";
}
