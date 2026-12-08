# חיבורים מוכנים למפתח

כל מתאם כבוי כברירת מחדל. קריאה חיה דורשת את הדגל, את שמות המשתנים ממסך המוכנות, ו־`allowLive`. הבדיקות מזריקות `fetch` מדומה ולא יוצאות לרשת. הערכים לא נכתבים לקוד ולא ליומן.

## Voicenter

- חיוג: [Click To Call API](https://www.voicenter.com/API/click-to-call). `POST https://api.voicenter.com/ForwardDialer/click2call.aspx`. `phone` הוא השלוחה, `target` הוא הלקוח, `action=call`, `format=json`. תשובה: `ERRORCODE`, `ERRORMESSAGE`, `CALLID`.
- סטטוס והקלטה: [Call Log API](https://www.voicenter.com/API/Call-Log). `POST https://api.voicenter.com/hub/cdr/`. השדות `DialStatus`, `RecordURL`, `RecordExpect`. הקישור להקלטה נשמר. הקובץ עצמו לא מורד.
- סטטוסי שיחה: [CDR Notification System API](https://www.voicenter.com/API/CDR-Notification-System-API).
- דגל: `OFFICE_VOICENTER_DIAL`. משתנה: `VOICENTER_API_CODE`. צריך גם אישור IP, לפי העמוד של Voicenter.

## סורנס

- תיעוד: [Search customers](https://developer.surense.com/reference/searchcustomers-1), [Search leads](https://developer.surense.com/reference/searchleads-1), [Get customer portfolio](https://developer.surense.com/reference/getcustomerportfolio), [Errors](https://developer.surense.com/docs/errors), [Limits](https://developer.surense.com/docs/limits).
- `POST /api/v1/customers/search`, `POST /api/v1/leads/search`, `POST /api/v1/customers/{id}/portfolio` עם `mode.code` 2 (פרודוקציה, לפי הסכמה שפורסמה).
- דגל: `OFFICE_SURENSE_READ`. משתנים: `SURENSE_CLIENT_ID`, `SURENSE_CLIENT_SECRET`.
- כתיבה זורקת תמיד «כתיבה לסורנס חסומה». אין מתאם יצירה.

## הר הביטוח

אין API מאושר. האתר [הר הביטוח](https://harb.cma.gov.il/) מתאר תיק פוליסות, פרמיה וכפל, ולא מפרסם סכמת אקסל. העמודות שהייבוא דורש הן אלה שמתוארות בדוח הציבורי: חברה, מספר פוליסה, סוג מוצר, תחום, פרמיה, וסוג פרמיה (חודשי או שנתי). פרמיה שנתית מחולקת ב־12. קובץ PDF בינארי נדחה, כי אין פריסה פומבית של העמודים. הייבוא עובד בלי דגל ובלי מפתח, במסך הכיסוי.

## SMS2010

לא נמצא תיעוד API פומבי. חיפוש `site:sms2010.co.il` לא החזיר עמוד. המתאם ממלא כרטיס ומחזיר סטטוס החתמה רק בארגז חול, עם `wrote: false`. אין כתובת רשת.

## וואטסאפ, SMS ו־SUMIT

- וואטסאפ: [SendMessage](https://green-api.com/en/docs/api/sending/SendMessage/) ו־[מבנה הבקשה](https://green-api.com/en/docs/request-format/). `POST {GREEN_API_URL}/waInstance{id}/sendMessage/{token}` עם `chatId` ו־`message`. דגל: `OFFICE_GREENAPI_SEND`.
- SMS: אין ספק שנבחר ואין עמוד API. `OFFICE_SMS_SEND` לא משחרר שליחה.
- SUMIT: [סוגי מסמכים](https://help.sumit.co.il/he/articles/15286348-%D7%A1%D7%95%D7%92%D7%99-%D7%9E%D7%A1%D7%9E%D7%9B%D7%99%D7%9D-%D7%91%D7%A7%D7%A8%D7%99%D7%90%D7%95%D7%AA-api) ו־`POST https://api.sumit.co.il/accounting/documents/create/`. סוג 0 הוא חשבונית מס. בלי `deliver` נשמרת טיוטה ואין `SendByEmail`. דגל: `OFFICE_SUMIT_EMAIL`.
- כל ערוץ נשאר טיוטה עד ששי ונדב שניהם מאשרים, וגם אז רק אם הדגל של הערוץ דולק.

## Meckano

העמודים [API למפתחים](https://www.meckano.co.il/%d7%9b%d7%9c%d7%99%d7%9d-%d7%9c%d7%9e%d7%aa%d7%9b%d7%a0%d7%aa%d7%99%d7%9d-api/) ו־[Developer Tools](https://www.meckano.com/developer-tools-api/) אומרים שהשירות REST ומפתח לחשבון, ומפנים לתמיכה. אין שם נתיב, גוף או דוגמה. המתאם קורא רק לכתובת המלאה שב־`MECKANO_API_BASE`, עם `MECKANO_API_KEY`, אחרי `OFFICE_MECKANO_READ=1`. בלי הכתובת הוא נשאר בארגז החול.

## מה לא נפתח

החיפוש ב־Tavily וב־Exa נחסם כי החיבור שלהם לא היה מאומת. העמודים נקראו דרך חיפוש ואיסוף ישיר. לא נמצאו: נתיב Meckano, API של SMS2010, סכמת קובץ האקסל הרשמית של הר הביטוח, וספק SMS. פורטל ה־OpenAPI של SUMIT ב־`api.sumit.co.il` לא עלה בחיפוש האתר; מבנה המסמך נלקח ממרכז המידע של SUMIT וממפרט שמצטט את `POST /accounting/documents/create/`.
