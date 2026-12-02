// ===== Critter Cabaret — Hebrew menus. Every text the game draws goes through tr(): the whole string is looked up first,
// then known phrases inside it are swapped one by one. Text that starts with NO_TR (player names) is never changed. =====
'use strict';
const NO_TR = '⁣';
const noTr = s => NO_TR + s;
if (!SET.lang) SET.lang = /^he|^iw/i.test(navigator.language || '') ? 'he' : 'en';
const HE = {
  // ---- menus and buttons ----
  'PLAY': 'שחק', 'ONLINE CO-OP': 'משחק אונליין', 'SAVE SLOTS': 'שמירות', 'SETTINGS': 'הגדרות', 'CONTROLS': 'שליטה', 'FULL SCREEN': 'מסך מלא',
  'LEADERBOARD': 'טבלת שיאים', 'CREDITS': 'קרדיטים', 'RESUME': 'המשך', 'CHANGE STAR': 'החלף כוכב', 'RETRY': 'נסה שוב', 'EXIT TO MAP': 'חזרה למפה',
  'MAIN MENU': 'תפריט ראשי', 'PAUSED': 'הפסקה', 'BACK': 'חזרה', 'Back': 'חזרה', 'READY': 'מוכן', 'READY!': 'מוכן!', 'READY?': 'מוכנים?',
  'CRITTER CABARET': 'קברט החיות', 'CRITTER': 'קברט', 'CABARET': 'החיות',
  'PRESS ENTER OR Z TO BEGIN': 'לחצו Enter או Z כדי להתחיל', 'TAP TO BEGIN': 'געו במסך כדי להתחיל', 'PRESS': 'לחצו', 'TO BEGIN': 'כדי להתחיל',
  'An original rubber-hose run & gun  ·  online co-op for up to 3  ·  keyboard, PlayStation, Xbox or phone': 'משחק יריות בסגנון שנות ה-30  ·  אונליין עד 3 שחקנים  ·  מקלדת, פלייסטיישן, Xbox או טלפון',
  'Up/Down to choose  ·': 'למעלה/למטה לבחירה  ·', 'to confirm  ·': 'לאישור  ·', 'to go back': 'לחזרה',
  'Playing together? Each player joins from their own device with ONLINE CO-OP (up to 3)': 'משחקים ביחד? כל שחקן מצטרף מהמכשיר שלו דרך משחק אונליין (עד 3)',
  'CHOOSE YOUR STAR': 'בחרו כוכב', 'CHOOSE YOUR STARS': 'בחרו כוכבים', 'PLAYER': 'שחקן', 'HEALTH': 'חיים', 'SPEED': 'מהירות', 'POWER': 'כוח', 'JUMP': 'קפיצה',
  'of': 'מתוך', 'owned': 'בבעלותך', '·  the': '·  ', '· the': '·', 'Arrows pick a chest ·': 'חצים לבחירת תיבה ·', 'EX:': 'EX:', '·  Super:': '·  סופר:', 'Super:': 'סופר:',
  'Left/Right star · Up/Down attack ·': 'ימין/שמאל כוכב · למעלה/למטה התקפה ·', 'ready ·': 'מוכן ·', 'back': 'חזרה',
  'Swap between your two attacks mid-fight with': 'החליפו בין שתי ההתקפות באמצע קרב עם',
  'Action': 'פעולה', 'Keyboard': 'מקלדת', 'PlayStation': 'פלייסטיישן', 'Xbox': 'Xbox', 'Phone': 'טלפון', 'Move': 'תזוזה',
  'Jump · Parry (in air)': 'קפיצה · פארי (באוויר)', 'Attack': 'התקפה', 'Dash': 'דאש', 'EX · Super': 'EX · סופר', 'Lock aim': 'נעילת כיוון', 'Swap attack': 'החלפת התקפה', 'Pause': 'הפסקה',
  'Left stick / D-pad': 'סטיק שמאלי / חצים', 'Joystick': 'ג\'ויסטיק', 'FIRE': 'ירי', 'DASH': 'דאש', 'LOCK': 'נעל', 'SWAP': 'החלף', 'B  or  LT': 'B  או  LT', 'X  or  RT': 'X  או  RT', '□  or  R2': '□  או  R2', '○  or  L2': '○  או  L2',
  'PlayStation 4/5 and Xbox controllers work over USB or Bluetooth. Press any button once so the browser sees it.': 'שלטי פלייסטיישן 4/5 ו-Xbox עובדים בכבל או בבלוטות\'. לחצו על כפתור כלשהו פעם אחת כדי שהדפדפן יזהה אותו.',
  'On a phone, hold it sideways. The joystick moves, the buttons on the right attack and jump.': 'בטלפון, החזיקו אותו לרוחב. הג\'ויסטיק מזיז, הכפתורים מימין תוקפים וקופצים.',
  'Playing together: each player uses their own device and joins with ONLINE CO-OP.': 'משחק ביחד: כל שחקן משתמש במכשיר שלו ומצטרף דרך משחק אונליין.',
  'A fallen partner leaves a pink wisp. Parry it to bring them back!': 'שותף שנפל משאיר רוח ורודה. עשו עליה פארי כדי להחזיר אותו!',
  'Choose your billing': 'בחרו רמת קושי', 'Simple': 'קל', 'Regular': 'רגיל', 'Expert': 'מומחה', 'SIMPLE': 'קל', 'REGULAR': 'רגיל', 'EXPERT': 'מומחה',
  'Fewer hits to win. Ends before the final phase. Grade capped at B+.': 'פחות מכות לנצח. נגמר לפני השלב האחרון. הציון המקסימלי הוא B+.',
  'The full show, all three phases.': 'המופע המלא, כל שלושת השלבים.', 'Tougher and faster. The only way to earn an S.': 'קשה ומהיר יותר. הדרך היחידה לקבל S.',
  'Enter / Z to start  ·  Esc to go back': 'Enter / Z להתחלה  ·  Esc לחזרה',
  'CURTAIN UP!': 'המסך עולה!', 'KNOCKOUT!': 'נוקאאוט!', 'SNUFFED OUT!': 'המסך ירד!', "TIME'S UP!": 'נגמר הזמן!',
  'THE RESULTS': 'התוצאות', 'Time': 'זמן', 'par': 'יעד', 'HP bonus': 'בונוס חיים', 'Parries': 'פארי', 'Super meter': 'מד סופר', 'Billing': 'רמת קושי', 'GRADE': 'ציון',
  'NEW BEST!': 'שיא חדש!', 'COINS': 'מטבעות', 'Press Enter / Z to return to the map': 'לחצו Enter / Z כדי לחזור למפה',
  'You got': 'הגעת', '% of the way there!': '% מהדרך!',
  "TONIGHT'S PROGRAM": 'התוכנית של הערב', 'CHANGE WEAPONS': 'החלף נשק', 'Daily Show': 'המופע היומי',
  '★ ENCORE! Every act is in the bag. Try Expert for an S. ★': '★ הדרן! ניצחת את כל המופעים. נסה מומחה בשביל S. ★',
  '★ ENCORE! Every act is cleared. Try Expert for an S. ★': '★ הדרן! ניצחת את כל המופעים. נסה מומחה בשביל S. ★',
  'Gamepad: A jump · X shoot · B dash · Y EX · RB lock · LB swap · Start pause': 'שלט: A קפיצה · X ירי · B דאש · Y EX · RB נעילה · LB החלפה · Start הפסקה',
  // ---- settings ----
  'Music volume': 'עוצמת מוזיקה', 'Effects volume': 'עוצמת אפקטים', 'Screen shake': 'רעידת מסך', 'Story scenes': 'סצנות עלילה', 'All sound': 'כל הסאונד',
  'Secret code': 'קוד סודי', 'Language': 'שפה', 'ON': 'פועל', 'OFF': 'כבוי', 'LOW': 'נמוך', 'FULL': 'מלא', 'MUTED': 'מושתק',
  'Move left': 'תזוזה שמאלה', 'Move right': 'תזוזה ימינה', 'Aim up / menu up': 'כיוון למעלה / תפריט למעלה', 'Duck / menu down': 'התכופפות / תפריט למטה', 'Jump · Parry': 'קפיצה · פארי',
  'Reset all keys': 'איפוס כל המקשים', 'press a key...': 'לחצו על מקש...', 'KEYBOARD': 'מקלדת', 'Keys reset to the defaults': 'המקשים חזרו לברירת המחדל',
  'Up/Down choose · Left/Right change ·': 'למעלה/למטה בחירה · ימין/שמאל שינוי ·', 'select ·': 'בחירה ·',
  'To change a key: pick the action, then press the new key (Esc cancels). Gamepads keep their buttons.': 'כדי לשנות מקש: בחרו פעולה ולחצו על המקש החדש (Esc מבטל). בשלטים הכפתורים נשארים.',
  // ---- saves and account ----
  'CHOOSE YOUR SAVE': 'בחרו שמירה', 'SAVE': 'שמירה', 'NEW GAME': 'משחק חדש', 'Empty slot': 'מקום ריק', 'last used': 'שימוש אחרון', 'Acts cleared:': 'מופעים שהושלמו:',
  'Stars:': 'כוכבים:', '·  Coins:': '·  מטבעות:', 'Played': 'שוחק', 'SURE? CLICK AGAIN': 'בטוח? לחצו שוב', 'ERASE (': 'מחיקה (',
  'Left/Right choose ·': 'ימין/שמאל בחירה ·', 'play ·': 'שחק ·', 'back · Every save works for playing alone and with friends': 'חזרה · כל שמירה עובדת לבד וגם עם חברים',
  'Playing on this device only · press Up or click here to sign in': 'משחק במכשיר הזה בלבד · לחצו למעלה או כאן כדי להתחבר',
  'Signed in as': 'מחובר בתור', '· saves sync to the cloud ✓  (Up: account)': '· השמירות נשמרות בענן ✓  (למעלה: חשבון)',
  'Cloud saves loaded': 'השמירות נטענו מהענן', 'Cloud saves unavailable:': 'שמירות הענן לא זמינות:', 'Full screen is not allowed here': 'מסך מלא לא מותר כאן', 'This browser has no full screen mode': 'בדפדפן הזה אין מסך מלא',
  'Your Account': 'החשבון שלך', 'Sign in': 'התחברות', 'Create account': 'יצירת חשבון', 'Sign out': 'התנתקות', 'Back to the game': 'חזרה למשחק',
  'Username': 'שם משתמש', 'Password (at least 6 characters)': 'סיסמה (לפחות 6 תווים)',
  'Sign in with a username and password to keep your 5 save slots in the cloud and post your times to the leaderboard.': 'התחברו עם שם משתמש וסיסמה כדי לשמור את 5 השמירות בענן ולהעלות זמנים לטבלת השיאים.',
  'Your saves sync to the cloud automatically.': 'השמירות שלך נשמרות בענן אוטומטית.',
  'Cloud saves are not switched on for this copy of the game yet. Your 5 save slots still work on this device.': 'שמירה בענן עוד לא הופעלה בעותק הזה של המשחק. 5 השמירות עדיין עובדות במכשיר הזה.',
  'Could not reach the sign-in service. Check the internet connection.': 'אין חיבור לשירות ההתחברות. בדקו את האינטרנט.',
  'Connecting... try again in a second.': 'מתחבר... נסו שוב בעוד שנייה.', 'Signing in...': 'מתחבר...', 'Signed in!': 'התחברת!', 'Creating your account...': 'יוצר את החשבון...',
  'Account created! Your saves now sync to the cloud.': 'החשבון נוצר! השמירות שלך נשמרות עכשיו בענן.', 'Signed out. Saves stay on this device.': 'התנתקת. השמירות נשארות במכשיר הזה.',
  'Pick a username: 3 to 14 letters or numbers.': 'בחרו שם משתמש: 3 עד 14 אותיות או מספרים.', 'Please type a password.': 'נא להקליד סיסמה.',
  'Pick a password with at least 6 characters.': 'בחרו סיסמה עם לפחות 6 תווים.', 'That username is taken. Pick another one, or Sign in if it is yours.': 'שם המשתמש תפוס. בחרו שם אחר, או התחברו אם הוא שלכם.',
  'Wrong username or password.': 'שם משתמש או סיסמה שגויים.', 'No account with this username yet. Try Create account.': 'אין עדיין חשבון עם השם הזה. נסו ליצור חשבון.',
  'Too many tries. Wait a minute and try again.': 'יותר מדי ניסיונות. חכו דקה ונסו שוב.', 'No internet connection.': 'אין חיבור לאינטרנט.',
  'This website address is not allowed in the Firebase settings yet.': 'כתובת האתר הזה עוד לא מאושרת בהגדרות של Firebase.', 'Something went wrong:': 'משהו השתבש:',
  // ---- the island ----
  'Next act:': 'המופע הבא:', 'best:': 'שיא:', 'not yet beaten': 'עוד לא נוצח', 'enter  ·': 'כניסה  ·', 'talk': 'דיבור', 'LOCKED:': 'נעול:', 'Locked': 'נעול',
  ': change star': ': החלפת כוכב', 'Stick walk  ·': 'סטיק הליכה  ·', 'Arrows/WASD walk  ·': 'חצים/WASD הליכה  ·', 'enter or talk  ·': 'כניסה או דיבור  ·', 'menu': 'תפריט', 'to close': 'לסגירה',
  '+1 COIN': '+1 מטבע', 'Bridge to': 'גשר אל', 'Opens when every act on': 'נפתח כשכל המופעים ב', 'is cleared': 'הושלמו', 'to open the bridge (': 'כדי לפתוח את הגשר (', 'left)': 'נשארו)',
  'Clear every act on': 'סיימו את כל המופעים ב', 'first (': 'קודם (',
  'Buy charms': 'קניית קמעות', 'Buy upgrades': 'קניית שדרוגים', 'Open chests': 'פתיחת תיבות', 'Pick a charm': 'בחירת קמע', 'Daily Show, Rehearsal and challenges': 'מופע יומי, חזרות ואתגרים', 'Running and flying stages': 'שלבי ריצה וטיסה',
  'SHOPS': 'חנויות', 'SHOWS': 'מופעים', 'STARS': 'כוכבים', 'TRINKETS': 'קישוטים', 'FIREWORKS': 'זיקוקים', 'GALLEY': 'מטבח', 'VELVET LANTERN': 'הפנס הקטיפתי', 'CHALLENGES': 'אתגרים', 'ADVENTURES': 'הרפתקאות',
  'Clear every act on an island and the bridge to the next one opens.': 'סיימו את כל המופעים באי והגשר לאי הבא ייפתח.',
  'Each island has its own acts. You can take them on in any order!': 'לכל אי יש מופעים משלו. אפשר לשחק אותם בכל סדר!',
  'Every parry fills a whole card of your super meter.': 'כל פארי ממלא קלף שלם במד הסופר.',
  'Jump, then press jump AGAIN in mid-air while you touch it.': 'קפצו, ואז לחצו קפיצה שוב באוויר בזמן שאתם נוגעים בזה.',
  'Mail call! Simple billing ends before the final act.': 'דואר! ברמה קלה הקרב נגמר לפני השלב האחרון.', 'Only Expert billing can earn you an S grade.': 'רק ברמת מומחה אפשר לקבל ציון S.',
  'Psst! Anything pink can be parried, sonny.': 'פסססט! על כל דבר ורוד אפשר לעשות פארי, בחור.', 'Spend one card for an EX move, or save all five for your super!': 'בזבזו קלף אחד על מהלך EX, או שמרו את כל החמישה לסופר!',
  'Tip: press the swap button out here to change your star any time.': 'טיפ: לחצו כאן על כפתור ההחלפה כדי להחליף כוכב מתי שרוצים.',
  'Pip the Thimble': 'פיפ האצבעון', 'Postie': 'הדוור', 'Old Ember': 'אמבר הזקן', 'Madame Fuse': 'מדאם פיוז', 'Rusty the Wagon': 'ראסטי העגלה',
  // ---- places ----
  'Curtain Call Isle': 'אי הקידה', 'Sugarplum Isle': 'אי הסוכריה', 'Bloom Isle': 'אי הפריחה', 'Storm Peak': 'פסגת הסערה',
  'The Velvet Lantern': 'הפנס הקטיפתי', 'The Clocktower Loft': 'מגדל השעון', 'The Galley Table': 'מטבח הספינה', 'The Sugarplum Bakery': 'מאפיית הסוכריה', 'The Moonlit Big Top': 'הקרקס תחת הירח',
  'Whistlestop Station': 'תחנת הרכבת', 'The Greenhouse': 'החממה', 'The Bandstand': 'במת התזמורת',
  "Madame Fuse's Fireworks": 'הזיקוקים של מדאם פיוז', 'The Trinket Wagon': 'עגלת הקישוטים', 'The Green Room': 'החדר הירוק', 'The Prize Booth': 'דוכן הפרסים',
  'The Challenge Tent': 'אוהל האתגרים', 'The Adventure Gate': 'שער ההרפתקאות', 'The Rehearsal Hall': 'אולם החזרות', 'The Grand Arena': 'הזירה הגדולה',
  'THE CHALLENGE TENT': 'אוהל האתגרים', 'THE ADVENTURE GATE': 'שער ההרפתקאות', 'THE PRIZE BOOTH': 'דוכן הפרסים', 'THE GREEN ROOM': 'החדר הירוק',
  // ---- bosses ----
  'Gaspard Gramophone': 'גספר גרמופון', 'Tobias Ticktock': 'טוביאס טיקטוק', 'Captain Kettlebelly': 'קפטן קומקום', 'Marzipan Marge': 'מרג\' מרציפן', 'The Great Sockini': 'סוקיני הגדול',
  'The Puffington Express': 'אקספרס פאפינגטון', 'Dame Dandelion': 'הגברת שן-ארי', 'Bruno Boom': 'ברונו בום', 'Baron Von Drizzle': 'הברון פון טפטוף',
  'Act I': 'מופע 1', 'Act II': 'מופע 2', 'Act III': 'מופע 3', 'Act IV': 'מופע 4', 'Act V': 'מופע 5', 'Act VI': 'מופע 6', 'Act VII': 'מופע 7', 'Act VIII': 'מופע 8', 'Finale': 'הגמר',
  'ACT I': 'מופע 1', 'ACT II': 'מופע 2', 'ACT III': 'מופע 3', 'ACT IV': 'מופע 4', 'ACT V': 'מופע 5', 'ACT VI': 'מופע 6', 'ACT VII': 'מופע 7', 'ACT VIII': 'מופע 8', 'FINALE': 'הגמר',
  "He's been playing the same record since '29.": 'הוא מנגן את אותו תקליט מאז 1929.', 'Never late. Never early. Never nice.': 'אף פעם לא מאחר. אף פעם לא מקדים. אף פעם לא נחמד.',
  'All hands to the boil!': 'כולם לרתיחה!', 'Darling, you simply must stay for dessert.': 'יקירי, אתה פשוט חייב להישאר לקינוח.', 'For my next trick... you vanish!': 'בטריק הבא שלי... אתה נעלם!',
  'This whole show is about to be... RAINED OUT!': 'כל המופע הזה עומד... להישטף בגשם!', 'All aboard... the PAIN train! Toot toot!': 'כולם לעלות... לרכבת הכאב! טו טו!',
  'Darling, nobody upstages ME.': 'יקירי, אף אחד לא גונב לי את הבמה.', 'Keep the beat or get beaten!': 'תשמור על הקצב או שתחטוף!',
  'Challenge': 'אתגר', 'Adventure': 'הרפתקה', 'Island Brawl': 'קטטה באי', 'PvP': 'שחקן נגד שחקן', 'Rehearsal': 'חזרות',
  'One more try. You almost had it!': 'עוד ניסיון. כמעט הצלחת!', 'Practice makes perfect!': 'תרגול עושה מושלם!', 'Watch your step out there!': 'זהירות בדרך!', 'Mind the propellers!': 'זהירות מהפרופלורים!',
  'May the best star win!': 'שהכוכב הטוב ינצח!', 'It will be back in 3 minutes... stronger than ever!': 'הוא יחזור בעוד 3 דקות... חזק מתמיד!',
  // ---- challenges, daily, stages ----
  'Balloon Pop': 'פיצוץ בלונים', 'Dodge Dance': 'ריקוד התחמקות', 'Parry Party': 'מסיבת פארי', 'Balloons': 'בלונים', 'Stay alive!': 'תישארו בחיים!',
  'Pop 20 balloons in 40 seconds.': 'פוצצו 20 בלונים ב-40 שניות.', 'Survive 30 seconds of falling junk.': 'שרדו 30 שניות של זבל נופל.', 'Parry 8 pink notes in 50 seconds.': 'עשו פארי ל-8 תווים ורודים ב-50 שניות.',
  'DAILY SHOW:': 'המופע היומי:', 'Done today! New show in': 'הושלם היום! מופע חדש בעוד', 'Reward: Golden Chest': 'פרס: תיבת זהב',
  'Learn the moves: jump, attack, dash, duck, parry, EX and super.': 'למדו את המהלכים: קפיצה, התקפה, דאש, התכופפות, פארי, EX וסופר.',
  'A new Daily Show every day (Golden Chest once a day). Challenges: Silver Chest the first time, then Wooden.': 'מופע יומי חדש כל יום (תיבת זהב פעם ביום). אתגרים: תיבת כסף בפעם הראשונה, אחר כך תיבת עץ.',
  'Arrows choose ·': 'חצים לבחירה ·', 'start ·': 'התחלה ·', 'leave': 'יציאה', 'First clear': 'ניצחון ראשון', 'Cleared': 'הושלם',
  'Glass Cannon': 'תותח זכוכית', 'Beat the Clock': 'נגד השעון', 'Turbo Boss': 'בוס טורבו', 'You have only 1 HP, but you hit twice as hard': 'יש לכם רק 1 חיים, אבל אתם מכים פי 2', 'Win within 160 seconds': 'נצחו תוך 160 שניות', 'The boss attacks 35% faster': 'הבוס תוקף מהר יותר ב-35%',
  'Meadow Dash': 'ריצת האחו', 'Rooftop Run': 'ריצה על הגגות', 'Cloud Cruise': 'שיוט בעננים', 'Sunset Sortie': 'טיסת השקיעה',
  'A sunny run through the fields. Mini-boss: Gearsy the toy robot.': 'ריצה שמשית בשדות. מיני-בוס: גירזי הרובוט.', 'Leap across the town rooftops at dusk. Harder!': 'קפיצות על גגות העיר בערב. קשה יותר!',
  'Fly through the clouds. Boss: the Wind-Up Zeppelin.': 'טוסו בין העננים. בוס: צפלין הקפיץ.', 'A tougher flight at sunset with more enemies.': 'טיסה קשה יותר בשקיעה עם יותר אויבים.',
  'Running courses and flying missions. First clear: Silver Chest, then Wooden Chests. Coins you grab are yours!': 'מסלולי ריצה ומשימות טיסה. ניצחון ראשון: תיבת כסף, אחר כך תיבות עץ. המטבעות שתאספו שלכם!',
  'MINI-BOSS!': 'מיני-בוס!', 'BOSS: THE WIND-UP ZEPPELIN!': 'בוס: צפלין הקפיץ!', '-1 LIFE': '-1 חיים', 'THE WINNER IS...': 'המנצח הוא...', 'to return to the lobby': 'לחזרה ללובי',
  'Step': 'שלב', 'Nothing can hurt you in rehearsal. Take your time!': 'בחזרות שום דבר לא פוגע בכם. קחו את הזמן!',
  'Walk left and right with': 'לכו ימינה ושמאלה עם', 'the left stick': 'הסטיק השמאלי', 'the joystick': 'הג\'ויסטיק', 'the arrow keys': 'החצים',
  'Jump with': 'קפצו עם', '. Hold it longer to jump higher!': '. החזיקו יותר זמן כדי לקפוץ גבוה יותר!', 'Hold': 'החזיקו', 'to attack. Knock down the target!': 'כדי לתקוף. הפילו את המטרה!',
  'Dash with': 'דאש עם', '. You can dash in the air too!': '. אפשר לעשות דאש גם באוויר!', 'Hold DOWN to duck under low attacks': 'החזיקו למטה כדי להתכופף מתחת להתקפות נמוכות',
  'PARRY: jump, then press': 'פארי: קפצו, ואז לחצו', 'AGAIN while touching the pink star': 'שוב בזמן שאתם נוגעים בכוכב הוורוד',
  'Parries and hits fill your cards. Press': 'פארי ופגיעות ממלאים קלפים. לחצו', 'for an EX move!': 'למהלך EX!', 'Five full cards = your SUPER! Press': 'חמישה קלפים מלאים = סופר! לחצו', 'now!': 'עכשיו!',
  'Bravo! You are ready for the show. Break a leg!': 'בראבו! אתם מוכנים למופע. בהצלחה!',
  'Critter Football': 'כדורגל חיות', 'Stock Battle': 'קרב חיים', 'King of the Crown': 'מלך הכתר', 'GOAL!': 'גול!', 'CROWN DROPPED!': 'הכתר נפל!', 'has the crown!': 'מחזיק בכתר!',
  'KING OF THE CROWN · first to 30s': 'מלך הכתר · הראשון ל-30 שניות', 'Grab the crown and keep it. First to hold it for 30 seconds wins!': 'תפסו את הכתר ותשמרו עליו. מי שמחזיק אותו 30 שניות מנצח!',
  'Shoot or bump the giant ball into the other goal. First to 3 goals wins!': 'ירו או דחפו את הכדור הענק לשער השני. הראשון ל-3 גולים מנצח!', 'IS OUT!': 'בחוץ!',
  // ---- wanderers ----
  'Brambleback': 'גב-קוצים', 'Bully Beetle': 'החיפושית הבריונית', 'Rogue Gearsy': 'גירזי המשתולל', 'Stormlet': 'סערונת', 'attacks!': 'תוקף!', '· touch to fight': '· געו כדי להילחם',
  'A grumpy little storm cloud. Rain and lightning!': 'ענן סערה קטן ועצבני. גשם וברקים!', 'A runaway toy robot. Hops and shoots.': 'רובוט צעצוע שברח. קופץ ויורה.',
  'A walking thorn bush. Watch the ground!': 'שיח קוצים מהלך. שימו לב לרצפה!', 'Charges across the arena. Jump over it!': 'מסתער לאורך הזירה. קפצו מעליו!',
  // ---- collection ----
  'ACHIEVEMENTS': 'הישגים', 'PRIZES': 'פרסים', 'YOUR TROUPE': 'הלהקה שלך', 'NEW STAR UNLOCKED!': 'כוכב חדש נפתח!', 'Already in your troupe · +': 'כבר בלהקה שלך · +',
  'Common': 'רגיל', 'Rare': 'נדיר', 'Epic': 'אפי', 'Legendary': 'אגדי', 'Mythic': 'מיתי',
  'Wooden Chest': 'תיבת עץ', 'Silver Chest': 'תיבת כסף', 'Golden Chest': 'תיבת זהב', 'Victory': 'ניצחון', 'S grade!': 'ציון S!',
  'open ·': 'פתיחה ·', 'leave · Duplicates turn into coins': 'יציאה · כפולים הופכים למטבעות', 'to continue': 'כדי להמשיך',
  'Win fights, finish challenges and unlock achievements to earn chests.': 'נצחו בקרבות, סיימו אתגרים ופתחו הישגים כדי להרוויח תיבות.',
  'Opening Night': 'ערב הבכורה', 'Win your first fight': 'נצחו בקרב הראשון', 'First win': 'ניצחון ראשון', 'Curtain Call': 'קידת סיום', 'Defeat Baron Von Drizzle': 'נצחו את הברון פון טפטוף',
  'Daredevil': 'נועז', 'Beat a boss on Expert': 'נצחו בוס ברמת מומחה', 'Not a Scratch': 'בלי שריטה', 'Beat a boss without getting hit': 'נצחו בוס בלי לחטוף מכה',
  'Full House': 'אולם מלא', 'Collect 8 different stars': 'אספו 8 כוכבים שונים', 'Pink Thinker': 'חושב ורוד', 'Parry 10 times': 'עשו פארי 10 פעמים',
  'Show Stopper': 'עוצר ההצגה', 'Use 5 supers': 'השתמשו ב-5 סופרים', 'Penny Pincher': 'אוסף המטבעות', 'Find every coin on the island': 'מצאו את כל המטבעות באי',
  'Top Billing': 'כוכב ראשי', 'Complete all 3 challenges': 'סיימו את כל 3 האתגרים',
  'LEVEL UP!  Lv': 'עלית רמה!  רמה', 'reached level': 'הגיע לרמה', 'MAX LEVEL': 'רמה מקסימלית', 'Lv': 'רמה',
  // ---- star picker and online ----
  'CHANGE YOUR STAR': 'החליפו כוכב', 'Now starring:': 'בתפקיד הראשי:', 'You are now': 'עכשיו אתם', 'You own': 'יש לכם', 'stars · get more from chests at the Prize Booth': 'כוכבים · עוד כוכבים בתיבות בדוכן הפרסים',
  'choose ·': 'בחירה ·', 'Attacks:': 'התקפות:', '% power': '% כוח',
  'HOST A GAME': 'פתח משחק', 'JOIN:': 'הצטרף:', 'JOINED!': 'הצטרפת!', 'START THE SHOW!': 'התחילו את המופע!', 'ROOM OPEN...': 'החדר פתוח...', 'PVP:': 'שחקן נגד שחקן:', 'YOUR STAR: ◀': 'הכוכב שלך: ◀',
  '(you)': '(אתה)', '(needs friends)': '(צריך חברים)', ': change your star': ': החלפת כוכב', 'A PLAYER LEFT': 'שחקן יצא', 'ONLINE · YOU ARE PLAYER': 'אונליין · אתה שחקן',
  'Connected!': 'מחובר!', 'Connected! Waiting for the host...': 'מחובר! מחכים למארח...', 'Connection problem:': 'בעיית חיבור:', 'Loading the online library...': 'טוען את מערכת האונליין...',
  'Could not load the online library. Check the internet connection.': 'לא הצלחנו לטעון את מערכת האונליין. בדקו את האינטרנט.', 'Looking for room': 'מחפש חדר', 'No open room with code': 'אין חדר פתוח עם הקוד',
  'Opening a room...': 'פותח חדר...', 'Room is open! Tell your friends this code:': 'החדר פתוח! תגידו לחברים את הקוד:', 'That room code is taken. Try hosting again.': 'קוד החדר תפוס. נסו לפתוח שוב.',
  'That room is full (3 players max).': 'החדר מלא (עד 3 שחקנים).', 'The host closed the game.': 'המארח סגר את המשחק.', 'The host is in the menus. Hang tight!': 'המארח בתפריטים. חכו רגע!',
  'The host is shopping and changing gear': 'המארח בחנות ומחליף ציוד', 'The host paused the game': 'המארח עצר את המשחק', 'The host walks the map and picks fights. Everyone fights together.': 'המארח הולך במפה ובוחר קרבות. כולם נלחמים ביחד.',
  'To join: pick JOIN, type the code your friend sees, then press Enter.': 'כדי להצטרף: בחרו הצטרף, הקלידו את הקוד שהחבר רואה ולחצו Enter.', 'Type the 4-letter room code first.': 'קודם הקלידו את קוד החדר בן 4 האותיות.',
  'Type the 4-letter room code on your keyboard.': 'הקלידו את קוד החדר בן 4 האותיות.', 'Up to 3 players on separate devices. Everyone needs internet. One player hosts, the others join.': 'עד 3 שחקנים במכשירים נפרדים. כולם צריכים אינטרנט. שחקן אחד מארח, האחרים מצטרפים.',
  'Friends can also join while the host is already on the island. A strict network may block the connection.': 'חברים יכולים להצטרף גם כשהמארח כבר באי. רשת קשוחה עלולה לחסום את החיבור.',
  'PvP needs friends in your room: host a game and let them join first.': 'שחקן נגד שחקן צריך חברים בחדר: פתחו משחק ותנו להם להצטרף.', 'You left the game.': 'יצאת מהמשחק.', 'You will join from the next fight!': 'תצטרפו מהקרב הבא!',
  'joins the troupe!': 'מצטרף ללהקה!', '· Esc to leave': '· Esc ליציאה', 'Snuffed out! The host picks Retry or Exit': 'המסך ירד! המארח בוחר לנסות שוב או לצאת',
  'BACK IN THE SHOW!': 'חזרה למופע!', 'PARRY THE WISP!': 'עשו פארי לרוח!', 'Controller connected': 'שלט מחובר', 'Controller disconnected': 'השלט התנתק', 'PlayStation controller connected': 'שלט פלייסטיישן מחובר',
  // ---- shops and charms ----
  'UPGRADES': 'שדרוגים', 'UPGRADE': 'שדרוג', 'CHARM': 'קמע', 'OWNED': 'בבעלותך', 'Sold!': 'נמכר!', 'No charm': 'בלי קמע', 'Pick a charm you bought.': 'בחרו קמע שקניתם.', 'Buy charms at the Trinket Wagon.': 'קונים קמעות בעגלת הקישוטים.',
  'That costs': 'זה עולה', 'coins. You have': 'מטבעות. יש לך', '. Find more on the island or win fights!': '. מצאו עוד באי או נצחו בקרבות!', 'You already own that one, dear.': 'זה כבר שלך, יקירי.',
  'is yours. Equip it in the Green Room.': 'שלך. אפשר לשים אותו בחדר הירוק.', 'now works for every star.': 'עובד עכשיו לכל כוכב.', 'Sold at Madame Fuse\'s Fireworks': 'נמכר בזיקוקים של מדאם פיוז',
  'Charms, trinkets, lucky odds and ends!': 'קמעות, קישוטים וכל מיני דברים של מזל!', 'Ooh, a customer! My upgrades make ANY star sparkle.': 'אוו, לקוח! השדרוגים שלי גורמים לכל כוכב לנצנץ.',
  'Every star brings their own attacks. Here you pick a charm for the whole troupe.': 'לכל כוכב יש התקפות משלו. כאן בוחרים קמע לכל הלהקה.', 'Arrows change the charm · Enter to close': 'חצים להחלפת קמע · Enter לסגירה',
  'Hot Cocoa': 'שוקו חם', 'Long Encore': 'הדרן ארוך', 'Lucky Spark': 'ניצוץ המזל', 'Quick Tempo': 'קצב מהיר', 'Smoke Bomb': 'פצצת עשן', 'Spare Heart': 'לב רזרבי', 'Star Power': 'כוח כוכב',
  '+1 HP. Your attacks do 10% less damage.': '+1 חיים. ההתקפות שלכם חלשות ב-10%.', 'Dashing makes you untouchable.': 'בזמן דאש אי אפשר לפגוע בכם.', 'Every star attacks 15% faster.': 'כל כוכב תוקף מהר יותר ב-15%.',
  'Every star hits 15% harder.': 'כל כוכב מכה חזק יותר ב-15%.', 'Hitting the boss fills the super meter 25% faster.': 'פגיעה בבוס ממלאת את מד הסופר מהר יותר ב-25%.', 'Supers last 40% longer.': 'הסופר נמשך יותר ב-40%.', 'The super meter slowly fills by itself.': 'מד הסופר מתמלא לאט לבד.',
  // ---- the ending ----
  'THE END': 'הסוף', 'Baron Von Drizzle has rained himself out.': 'הברון פון טפטוף ירד את כל הגשם שלו.', 'The sun is shining on Curtain Call Isle and the show goes on!': 'השמש זורחת על אי הקידה והמופע ממשיך!',
  'Thanks for coming to the Critter Cabaret!': 'תודה שבאתם לקברט החיות!', 'Press Enter to return to the island': 'לחצו Enter כדי לחזור לאי',
  'The storm clouds rolled away...': 'ענני הסערה התפזרו...', 'and the Golden Spotlight shone again.': 'וזרקור הזהב זרח שוב.', 'Every act came home to the Cabaret.': 'כל המופעים חזרו הביתה לקברט.',
  'Even the Baron found a seat in the front row.': 'אפילו הברון מצא מקום בשורה הראשונה.', 'And the show went on, every night, on every island.': 'והמופע המשיך, כל ערב, בכל אי.',
  'Starring': 'בכיכובם של', 'Featuring': 'בהשתתפות', 'Troublemakers on the islands': 'מטרידים באיים', 'Friends and shopkeepers': 'חברים ומוכרים', 'Created by': 'נוצר על ידי', 'Built with': 'נבנה בעזרת',
  'Music': 'מוזיקה', 'Jazz and ragtime played live by the computer': 'ג\'אז ורגטיים שהמחשב מנגן בזמן אמת', 'Special thanks': 'תודה מיוחדת', 'Everyone who stayed until the credits!': 'לכל מי שנשאר עד הקרדיטים!',
  'Thank you for playing!': 'תודה ששיחקתם!', 'Gearsy': 'גירזי', 'The Wind-Up Zeppelin': 'צפלין הקפיץ', 'hold to speed up': 'החזיקו להאצה', 'skip': 'דילוג', 'Narrator': 'מספר', 'The Golden Spotlight': 'זרקור הזהב',
  // ---- leaderboard ----
  'ONLINE LEADERBOARD': 'טבלת שיאים אונליין', 'Fastest wins': 'הניצחונות המהירים', 'Your best on this device:': 'השיא שלך במכשיר הזה:', 'Loading...': 'טוען...', 'No times yet. Be the first!': 'עוד אין זמנים. היו הראשונים!',
  'The online leaderboard turns on once cloud saves are set up for this game.': 'טבלת השיאים אונליין תפעל אחרי שיפעילו שמירה בענן למשחק.', 'Sign in to post your times': 'התחברו כדי להעלות את הזמנים שלכם',
  'Could not load the leaderboard.': 'לא הצלחנו לטעון את טבלת השיאים.', 'boss ·': 'בוס ·', 'difficulty ·': 'רמת קושי ·', 'sign in': 'התחברות', 'Only solo wins count. Times go up when you are signed in.': 'רק ניצחונות לבד נספרים. הזמנים עולים כשאתם מחוברים.',
  'New record posted to the leaderboard!': 'שיא חדש עלה לטבלת השיאים!', 'NEW BEST TIME': 'זמן שיא חדש', 'Player': 'שחקן',
  'Username sign-in is not switched on in the Firebase settings yet.': 'התחברות עם שם משתמש עוד לא הופעלה בהגדרות של Firebase.', 'RANK': 'מקום', 'NAME': 'שם', 'TIME': 'זמן',
  // ---- the ten newest stars ----
  'Dog': 'כלב', 'Cat': 'חתול', 'Parrot': 'תוכי', 'Rabbit': 'ארנב', 'Frog': 'צפרדע', 'Bear': 'דוב', 'Bat': 'עטלף', 'Koala': 'קואלה', 'Wolf': 'זאב', 'Phoenix': 'עוף החול',
  'Pablo': 'פאבלו', 'Sebastian': 'סבסטיאן', 'Enrique': 'אנריקה', 'Clover': 'קלובר', 'Jasper': 'ג\'ספר', 'Barnaby': 'ברנבי', 'Velvet': 'וֶלווט', 'Gumdrop': 'גאמדרופ', 'Luna': 'לונה', 'Blaze': 'בלייז',
  'A loyal pup with a red collar and a golden bone tag.': 'כלבלב נאמן עם קולר אדום ותג עצם מזהב.', 'A tuxedo cat in a top hat. Always the gentleman.': 'חתול בחליפה ומגבעת. תמיד ג\'נטלמן.',
  'A loud, proud parrot who never forgets a tune.': 'תוכי רועש וגאה שאף פעם לא שוכח מנגינה.', 'A carrot-crunching bunny with springy feet.': 'ארנב שמכרסם גזרים, עם רגלי קפיץ.',
  'A crooner from the lily pond.': 'זמר מבריכת השושנים.', 'A big softie with a honey pot and a mean hug.': 'רכרוכי גדול עם צנצנת דבש וחיבוק רציני.',
  'A midnight singer who sees with her ears.': 'זמרת חצות שרואה עם האוזניים.', 'A sleepy koala who throws a mean gumnut.': 'קואלה מנומנמת שזורקת אגוזים חזק.',
  'A silver wolf who howls at the moon on cue.': 'זאבה כסופה שמייללת לירח בדיוק בזמן.', 'A legendary firebird. Rises from every fall.': 'ציפור אש אגדית. קמה מכל נפילה.',
  '4 HP · Quick on his paws': '4 חיים · זריז על הרגליים', 'No special tricks': 'בלי טריקים מיוחדים', 'Nimble · Jumps high · Fast': 'זריז · קופץ גבוה · מהיר',
  'Glides · Sound rings pass through': 'דואה · טבעות קול עוברות דרך', 'Jumps very high · Quick': 'קופץ גבוה מאוד · מהיר', 'Huge jump · Strong tongue': 'קפיצה ענקית · לשון חזקה',
  'Tongue has short reach': 'ללשון טווח קצר', '5 HP · Heavy hits': '5 חיים · מכות כבדות', 'Slow · Low jump': 'איטי · קפיצה נמוכה', 'Glides on wings · Echoes hit twice': 'דואה על כנפיים · הדים פוגעים פעמיים',
  '4 HP · Steady': '4 חיים · יציב', 'Fast · Strong · Long dash': 'מהיר · חזק · דאש ארוך', 'Bite has short reach': 'לנשיכה טווח קצר', 'Glides · Homing flames · Top stats': 'דואה · להבות מונחות · נתונים מושלמים',
  'Good Boy': 'כלב טוב', 'Lucky Whiskers': 'שפמי מזל', 'Encore Squawk': 'צווחת הדרן', 'Super Hop': 'סופר קפיצה', 'Lucky Lily Pad': 'עלה המזל', 'Hibernate': 'שנת חורף', 'Night Flight': 'טיסת לילה',
  'Thick Fur': 'פרווה עבה', 'Alpha Howl': 'יללת המנהיג', 'Rebirth': 'לידה מחדש', '15% of hits do double damage': '15% מהפגיעות עושות נזק כפול', '20% of hits do double damage': '20% מהפגיעות עושות נזק כפול',
  'Bone Toss': 'זריקת עצם', 'Big Bark': 'נביחה גדולה', 'Puppy Pile': 'ערימת כלבלבים', 'Tennis Ball': 'כדור טניס', 'Yarn Ball': 'כדור צמר', 'Nine Lives': 'תשע נשמות', 'Moonlight Serenade': 'סרנדה לאור הירח', 'Scratch': 'שריטה',
  'Squawk Rings': 'טבעות צווחה', 'Tropical Twister': 'טורנדו טרופי', 'Fruit Salad': 'סלט פירות', 'Seed Spitter': 'יורק גרעינים', 'Carrot Darts': 'חיצי גזר', 'Carrot Volley': 'מטח גזרים', 'Carrot Rain': 'גשם גזרים', 'Clover Toss': 'זריקת תלתן',
  'Tongue Lash': 'הצלפת לשון', 'Fly Swarm': 'נחיל זבובים', 'Pond Splash': 'התזת בריכה', 'Lily Pads': 'עלי שושן', 'Honey Pot': 'צנצנת דבש', 'Beehive Bomb': 'פצצת כוורת', 'Honey Geysers': 'גייזרים של דבש', 'Salmon Slap': 'סטירת סלמון',
  'Echo Pulse': 'פולס הד', 'Moon Drop': 'טיפת ירח', 'Midnight Beam': 'קרן חצות', 'Night Darts': 'חיצי לילה', 'Gumnut Toss': 'זריקת אגוז', 'Big Snooze': 'תנומה גדולה', 'Leaf Storm': 'סופת עלים', 'Leaf Spread': 'מניפת עלים',
  'Moon Fang': 'ניב ירח', 'Full Moon': 'ירח מלא', 'Pack Charge': 'הסתערות הלהקה', 'Howl': 'יללה', 'Flame Feathers': 'נוצות אש', 'Rebirth Blast': 'פיצוץ לידה מחדש', 'Firestorm': 'סופת אש', 'Fire Spread': 'מניפת אש',
  'Spinning bones in a low arc. Steady damage.': 'עצמות מסתובבות בקשת נמוכה. נזק יציב.', 'Bouncy balls that bounce off walls and floor.': 'כדורים שקופצים מהקירות והרצפה.',
  'Yarn balls that curve a little toward the boss.': 'כדורי צמר שמתעקלים קצת לכיוון הבוס.', 'Three quick scratches up close. Very strong.': 'שלוש שריטות מהירות מקרוב. חזק מאוד.',
  'Loud rings that pass through and hit twice.': 'טבעות רועשות שעוברות דרך ופוגעות פעמיים.', 'A fast stream of seeds. Long range.': 'זרם מהיר של גרעינים. טווח ארוך.',
  'Fast, straight carrots. Long range.': 'גזרים מהירים וישרים. טווח ארוך.', 'Lucky clovers that drift toward the boss.': 'תלתני מזל שנסחפים לכיוון הבוס.',
  'A sticky tongue. Huge damage, short reach.': 'לשון דביקה. נזק עצום, טווח קצר.', 'Lily pads that skip along the floor.': 'עלי שושן שמקפצים על הרצפה.',
  'Heavy honey pots in an arc.': 'צנצנות דבש כבדות בקשת.', 'A flying fish. Medium range, strong.': 'דג מעופף. טווח בינוני, חזק.', 'Echoes that pass through and hit twice.': 'הדים שעוברים דרך ופוגעים פעמיים.',
  'Three purple darts in a fan.': 'שלושה חיצים סגולים במניפה.', 'Quick gumnuts. Straight and steady.': 'אגוזים מהירים. ישר ויציב.', 'Three leaves in a fan. Short range.': 'שלושה עלים במניפה. טווח קצר.',
  'Fast bites. Strong, short reach.': 'נשיכות מהירות. חזק, טווח קצר.', 'A long howl that passes through and hits three times.': 'יללה ארוכה שעוברת דרך ופוגעת שלוש פעמים.',
  'Burning feathers that chase the boss.': 'נוצות בוערות שרודפות אחרי הבוס.', 'Five short flames in a fan.': 'חמש להבות קצרות במניפה.',
  'ALL ISLANDS AND STARS UNLOCKED!': 'כל האיים והכוכבים פתוחים!', 'Islands and stars are back to normal': 'האיים והכוכבים חזרו לרגיל', 'ALL UNLOCKED': 'הכל פתוח',
  // ---- the secret ice island ----
  'Papa Chill, the Ice King': 'אבא קריר, מלך הקרח', 'Papa Chill': 'אבא קריר', 'Frostbite Isle': 'אי הקרח הסודי', 'The Ice Palace': 'ארמון הקרח', 'ICE PALACE': 'ארמון הקרח',
  'Secret Act': 'מופע סודי', "Chill out, kid... it's only absolute zero!": 'תירגע, ילד... זה רק אפס מוחלט!', 'Brrr... a frozen bridge appeared beside Storm Peak!': 'ברררר... גשר קפוא הופיע ליד פסגת הסערה!',
  'Well, well... a warm-blooded visitor in MY palace? How refreshing.': 'נו, נו... אורח חם בארמון שלי? כמה מרענן.',
  'So YOU are the one keeping this island frozen!': 'אז אתה זה שמקפיא את האי הזה!',
  'Chill out, kid. Nobody beats Papa Chill at his own bar. Nobody!': 'תירגע, ילד. אף אחד לא מנצח את אבא קריר בבר שלו. אף אחד!',
  'Brr-avo... You melted my icy old heart. Fine, the drinks are on the house.': 'ברררראבו... המסת לי את הלב הקפוא. טוב, השתייה על חשבון הבית.',
  'And from that day on, the coolest seat at the Critter Cabaret belonged to the Ice King.': 'ומאותו יום, המקום הכי קריר בקברט החיות היה שייך למלך הקרח.',
  // ---- the new story: Papa Chill is the final boss, the Baron only worked for him ----
  'Semi-Final': 'חצי הגמר', 'SEMI-FINAL': 'חצי הגמר', 'Grand Finale': 'הגמר הגדול', 'GRAND FINALE': 'הגמר הגדול',
  'Defeat Papa Chill, the Ice King': 'לנצח את אבא קריר, מלך הקרח',
  'Every act is back on our side. Next stop: Storm Peak!': 'כל המופעים חזרו לצד שלנו. התחנה הבאה: פסגת הסערה!',
  'Fizzle... drizzle... Wait! Do not hurt me! I was only following orders!': 'פשש... טפטוף... רגע! אל תפגע בי! רק מילאתי פקודות!',
  'Orders? From who?!': 'פקודות? של מי?!',
  'From Papa Chill, the Ice King! I stole the Spotlight for him, and he froze it deep inside his Ice Palace.': 'של אבא קריר, מלך הקרח! גנבתי בשבילו את הזרקור, והוא הקפיא אותו עמוק בתוך ארמון הקרח שלו.',
  'His island hides under the snow clouds, past the north-west cliff of my mountain...': 'האי שלו מתחבא מתחת לענני השלג, מעבר לצוק הצפון-מערבי של ההר שלי...',
  'With a loud CRACK, a frozen bridge stretched out from Storm Peak. The real finale was only beginning!': 'בקול "קראק!" גדול נמתח גשר קפוא מפסגת הסערה. הגמר האמיתי רק התחיל!',
  'Well, well... the little star who blew away my Baron. How refreshing.': 'נו, נו... הכוכב הקטן שפיזר לי את הברון. כמה מרענן.',
  'Papa Chill! Give back the Golden Spotlight!': 'אבא קריר! תחזיר את זרקור הזהב!',
  'Its warm glow kept melting my palace, kid. So I sent the Baron to fetch it... and put it on ice!': 'האור החם שלו המיס לי את הארמון, ילד. אז שלחתי את הברון להביא אותו... ושמתי אותו בקרח!',
  'Chill out. Nobody beats Papa Chill at his own bar. Nobody!': 'תירגע. אף אחד לא מנצח את אבא קריר בבר שלו. אף אחד!',
  'Brr-avo... You melted my icy old heart. Take your Spotlight, kid.': 'ברררראבו... המסת לי את הלב הקפוא. קח את הזרקור שלך, ילד.',
  'Come to the Cabaret, both of you! There is room on stage for everyone.': 'בואו לקברט, שניכם! יש מקום על הבמה לכולם.',
  'The ice melted and the storm clouds rolled away...': 'הקרח נמס וענני הסערה התפזרו...',
  // ---- the secret boss: Shvuta ----
  'Shvuta': 'שבותה', 'SHVUTA': 'שבותה', 'The Secret 7': 'ה-7 הסודי', 'THE SECRET 7': 'ה-7 הסודי', 'Secret Boss': 'בוס סודי', 'SECRET BOSS': 'בוס סודי',
  'Six... SEVEN! Six... SEVEN!': 'סיקס... סבן! סיקס... סבן!', 'Finish the sentence!': 'תשלים את המשפט!', 'Check': 'בדיקה',
  'Not quite... try again!': 'לא בדיוק... נסה שוב!', 'Correct! Shvuta is waiting for you...': 'נכון! שבותה מחכה לך...',
  'Something big and golden appeared on Curtain Call Isle...': 'משהו גדול ומוזהב הופיע באי הקידה...',
  'Ahlan! Welcome to my yard, little star! Want a lemon? Catch!': 'אהלן! ברוך הבא לחצר שלי, כוכב קטן! רוצה לימון? תתפוס!',
  'Wait... who are YOU?': 'רגע... מי אתה?',
  'Shvuta! The secret boss of the whole Cabaret. Ready? Six... SEVEN!': 'שבותה! הבוס הסודי של כל הקברט. מוכן? סיקס... סבן!',
  'Okay, okay, you win! Give me five, up high!': 'טוב, טוב, ניצחת! תן כיף למעלה!',
  'Better give me a stone, Shvuta... SEVEN!': 'עדיף תן באבן, שבותה סבן!',
  'And from that day on, the golden 7 shone over Curtain Call Isle.': 'ומאותו יום, ה-7 המוזהב זורח מעל אי הקידה.',
  'Even the Baron and the Ice King found seats in the front row.': 'גם הברון ומלך הקרח ישבו בשורה הראשונה.',
  'Trying again...': 'מנסה שוב...', 'Could not reach the online server': 'אין חיבור לשרת האונליין',
  '. Check the internet, or try another Wi-Fi or mobile data.': '. בדקו את האינטרנט, או נסו Wi-Fi אחר או גלישה סלולרית.',
  // ---- Jamboree Isle ----
  'Jamboree Isle': 'אי הג\'מבורי', 'The Courthouse': 'בית המשפט', 'The Toy Shop': 'חנות הצעצועים', 'The Scrapyard': 'מגרש הגרוטאות', 'The Breakfast Diner': 'מסעדת ארוחת הבוקר', 'The Royal Hive': 'הכוורת המלכותית',
  'COURT': 'בית משפט', 'TOYS': 'צעצועים', 'SCRAPYARD': 'גרוטאות', 'DINER': 'מסעדה', 'ROYAL HIVE': 'הכוורת',
  'Judge Tipsy Scales': 'השופט מאזניים', 'Babushka Belle': 'בבושקה בל', 'Maxwell Magnet': 'מקסוול מגנט', 'Toasty McCrumb': 'טוסטי מקפירור', 'Queen Honeybun': 'המלכה דבשונית',
  'Act IX': 'מופע 9', 'Act X': 'מופע 10', 'Act XI': 'מופע 11', 'Act XII': 'מופע 12', 'Act XIII': 'מופע 13',
  'ACT IX': 'מופע 9', 'ACT X': 'מופע 10', 'ACT XI': 'מופע 11', 'ACT XII': 'מופע 12', 'ACT XIII': 'מופע 13',
  'Order! Order! Every star gets weighed in my court!': 'סדר! סדר! כל כוכב נשקל בבית המשפט שלי!', 'There is always a little more of me inside, dear!': 'תמיד יש עוד קצת ממני בפנים, יקירי!',
  'You will find me simply... irresistible!': 'אתה פשוט לא תוכל לעמוד בפניי... ממש!', 'Rise and shine! You are toast!': 'בוקר טוב! אתה טוסט!', 'Bow before the queen, or bee-ware the sting!': 'השתחוו למלכה, או היזהרו מהעוקץ!',
  'Then I hope I am light on my feet!': 'אז אני מקווה שאני קל על הרגליים!', 'Mind the pans, defendant. One misstep and down you go!': 'שים לב לכפות, נאשם. צעד אחד לא נכון ואתה נופל!',
  'The court finds you... rather well balanced. Case dismissed!': 'בית המשפט מוצא אותך... מאוזן למדי. התיק נסגר!',
  'Oh, a visitor! There is always a little more of me inside, dear!': 'אוי, אורח! תמיד יש עוד קצת ממני בפנים, יקירי!', 'Then I will just keep going until I find the last one!': 'אז אני אמשיך עד שאמצא את האחרונה!',
  'That was the smallest of me. You have earned a nice cup of tea.': 'זאת הייתה הקטנה ביותר שלי. הרווחת כוס תה טובה.',
  'Sorry, I am not that attracted to you.': 'סליחה, אני לא כל כך נמשך אליך.', 'Positively beaten... and negatively happy about it.': 'מובס באופן חיובי... ושמח באופן שלילי.',
  'Then I will butter you up first!': 'אז קודם אמרח עליך חמאה!', 'Ding! I am done. Well done, even. A little crispy, but done.': 'דינג! סיימתי. עשוי היטב, אפילו. קצת פריך, אבל מוכן.',
  'Your Majesty, I came to buzz in on the show!': 'הוד מלכותך, באתי לזמזם במופע!', 'You are the bee\'s knees, little star. My hive will dance for you.': 'אתה מדהים, כוכב קטן. הכוורת שלי תרקוד בשבילך.',
  'Jamboree Isle is cheering! Every act there is back with the Cabaret.': 'אי הג\'מבורי מריע! כל המופעים שם חזרו לקברט.',
  'Two on one device: player 1 on keyboard and mouse, player 2 on a controller. Or play online, up to 3.': 'שניים במכשיר אחד: שחקן 1 עם מקלדת ועכבר, שחקן 2 עם שלט. או אונליין, עד 3.',
  'Phone buttons': 'כפתורי טלפון', 'SMALL': 'קטנים', 'MEDIUM': 'בינוניים', 'LARGE': 'גדולים', 'Change buttons for': 'שינוי כפתורים של', 'CONTROLLER': 'שלט', 'Reset controller': 'איפוס השלט',
  'press a button...': 'לחצו על כפתור...', 'Controller buttons reset to the defaults': 'כפתורי השלט חזרו לברירת המחדל',
  'To change a button: pick the job, then press the new button on the controller (Esc cancels).': 'כדי לשנות כפתור: בחרו פעולה ולחצו על הכפתור החדש בשלט (Esc מבטל).',
  'To change a key: pick the action, then press the new key (Esc cancels).': 'כדי לשנות מקש: בחרו פעולה ולחצו על המקש החדש (Esc מבטל).',
  'Install app': 'התקנת אפליקציה', 'INSTALLED': 'מותקנת', 'The app is already installed': 'האפליקציה כבר מותקנת',
  'Installed! Open Critter Cabaret from your home screen': 'הותקן! פתחו את קברט החיות ממסך הבית',
  'On iPhone: tap Share, then Add to Home Screen': 'באייפון: לחצו שיתוף ואז "הוסף למסך הבית"', 'Open the browser menu and pick Install app': 'פתחו את תפריט הדפדפן ובחרו "התקנת אפליקציה"',
  'Player 2 joined with the controller!': 'שחקן 2 הצטרף עם השלט!', 'Player 2 left': 'שחקן 2 יצא',
  'Player 2: press ✕ or A on a controller to join (player 1 plays with the keyboard and mouse)': 'שחקן 2: לחצו ✕ או A בשלט כדי להצטרף (שחקן 1 משחק עם מקלדת ועכבר)',
  'Controller: Left/Right star · Up/Down attack · ✕/A ready · ○/B leave': 'שלט: ימין/שמאל כוכב · למעלה/למטה התקפה · ✕/A מוכן · ○/B יציאה',
  'Mouse: aim · left button attack · right button EX / super': 'עכבר: כיוון · כפתור שמאלי התקפה · כפתור ימני EX / סופר',
  // ---- the five newest acts ----
  'Mister Blue': 'מיסטר כחול', 'Mister Night': 'מיסטר לילה', 'MC Mike': 'אם-סי מייק', 'Captain Rico': 'קפטן ריקו', 'Captain Jet Lag': 'קפטן ג\'ט לג', 'NOVA': 'נובה',
  'Act XIV': 'מופע 14', 'Act XV': 'מופע 15', 'Act XVI': 'מופע 16', 'Act XVII': 'מופע 17', 'Act XVIII': 'מופע 18', 'ACT XIV': 'מופע 14', 'ACT XV': 'מופע 15', 'ACT XVI': 'מופע 16', 'ACT XVII': 'מופע 17', 'ACT XVIII': 'מופע 18',
  'Blue Sky Hill': 'גבעת השמיים הכחולים', 'The Spotlight Club': 'מועדון הזרקור', 'The Black Feather': 'הנוצה השחורה', 'Around the World': 'מסביב לעולם', 'The Time Portal': 'שער הזמן', 'The Airfield': 'שדה התעופה',
  'RAP BATTLE': 'קרב ראפ', 'BLUE SKY': 'שמיים כחולים', 'WORLD TOUR': 'טיול עולמי', 'PIRATES': 'פיראטים', 'TIME PORTAL': 'שער הזמן',
  'What a beautiful day... for a knockout!': 'איזה יום יפה... לנוקאאוט!', 'Drop the beat... and drop your hopes!': 'תוריד את הביט... ותוריד את התקוות!',
  'Swords only on MY ship, landlubber!': 'רק חרבות על הספינה שלי, יבשתי!', 'Fasten your seat belts... it is going to be a bumpy ride!': 'הדקו חגורות... זו הולכת להיות טיסה סוערת!',
  'Hello, human. I have already calculated your defeat.': 'שלום, בן אדם. כבר חישבתי את ההפסד שלך.',
  'Here comes MISTER NIGHT!': 'הנה מגיע מיסטר לילה!', 'Next stop:': 'התחנה הבאה:', 'PARIS': 'פריז', 'LONDON': 'לונדון', 'ROME': 'רומא', 'Paris': 'פריז', 'London': 'לונדון', 'Rome': 'רומא',
  'OVERCLOCK!': 'האצת יתר!', 'NEW STAR: Byte the Robot joins your troupe!': 'כוכב חדש: בייט הרובוט הצטרף ללהקה!', 'YOU LOST THE BATTLE!': 'הפסדת בקרב!',
  'SICK!': 'מושלם!', 'GOOD': 'טוב', 'OK': 'בסדר', 'MISS': 'פספוס', 'GO!': 'יאללה!', 'Accuracy': 'דיוק', 'Combo': 'רצף',
  'Arrow keys, WASD, D F J K, or tap the arrows!': 'חיצים, WASD, D F J K, או לחיצה על החיצים!',
  'Byte': 'בייט', 'Robot': 'רובוט', 'A friendly robot from the year 3000.': 'רובוט חביב מהשנה 3000.', 'Lasers · Hover · Top stats': 'לייזרים · ריחוף · נתונים מושלמים', 'Only won by beating the future': 'מקבלים רק כשמנצחים את העתיד',
  'Turbo Mode': 'מצב טורבו', 'Laser Bolt': 'קרן לייזר', 'Drone Strike': 'מתקפת רחפנים', 'Overclock Beam': 'קרן האצה', 'Fast laser bolts. Long range.': 'קרני לייזר מהירות. טווח ארוך.',
  'Plasma Orb': 'כדור פלזמה', 'Slow plasma that passes through and hits three times.': 'פלזמה איטית שעוברת דרך ופוגעת שלוש פעמים.',
  'Cutlass': 'חרב פיראטים', 'Spin Slash': 'סיבוב חרב', 'Broadside': 'מטח צד', 'A quick swing right in front of you.': 'הנפה מהירה ממש מולך.', 'Thrust': 'דקירה', 'A long, narrow stab.': 'דקירה ארוכה וצרה.',
  'Good morning, sunshine! Not a cloud in the sky... except me!': 'בוקר טוב, שמש! אין ענן בשמיים... חוץ ממני!', 'You seem nice. Why fight?': 'אתה נראה נחמד. למה להילחם?',
  'Because when the sun goes down... I am not so nice any more.': 'כי כשהשמש שוקעת... אני כבר לא כל כך נחמד.', 'What a day, what a night! You really brightened up my sky.': 'איזה יום, איזה לילה! באמת האררת לי את השמיים.',
  'Yo yo yo! Nobody beats MC Mike on the mic!': 'יו יו יו! אף אחד לא מנצח את אם-סי מייק על המיקרופון!', 'Then let us settle this with a battle!': 'אז בוא נסגור את זה בקרב!',
  'Follow my rhymes, hit every arrow... if you can keep up!': 'תעקוב אחרי החרוזים, תלחץ על כל חץ... אם אתה עומד בקצב!', 'Mic drop... You got the rhythm, kid. Respect.': 'זורק את המיקרופון... יש לך קצב, ילד. כבוד.',
  'Enrique never talks about his family. Now we know why...': 'אנריקה אף פעם לא מדבר על המשפחה שלו. עכשיו אנחנו יודעים למה...',
  'Arr! So you are me little brother\'s new friend? Enrique always got the crackers. Now I get the treasure!': 'ארר! אז אתה החבר החדש של אחי הקטן? אנריקה תמיד קיבל את הקרקרים. עכשיו אני מקבל את האוצר!',
  'And no popguns on MY ship. Swords only, landlubber!': 'ובלי רובי צעצוע על הספינה שלי. רק חרבות, יבשתי!',
  'Blast it... Tell Enrique his big brother says hello. And that I am sorry.': 'לעזאזל... תגיד לאנריקה שאחיו הגדול מוסר שלום. ושאני מצטער.',
  'Captain Rico sailed away under a white flag, to find his little brother at last.': 'קפטן ריקו הפליג משם תחת דגל לבן, כדי למצוא סוף סוף את אחיו הקטן.',
  'Welcome aboard Flight Jet Lag! Today: Paris, London and Rome!': 'ברוכים הבאים לטיסת ג\'ט לג! היום: פריז, לונדון ורומא!', 'Is the in-flight meal included?': 'הארוחה בטיסה כלולה?',
  'Only if you survive the trip! Fasten your seat belts!': 'רק אם תשרוד את הטיסה! הדקו חגורות!', 'Ladies and gentlemen, we have landed... in defeat. Thank you for flying with me.': 'גבירותיי ורבותיי, נחתנו... בהפסד. תודה שטסתם איתי.',
  'The portal hums... and suddenly you are in the year 3000!': 'השער מזמזם... ופתאום אתה בשנה 3000!', 'Then your math is about to have a bug!': 'אז בחשבון שלך עומד להיות באג!',
  'Error... error... You are more than the numbers said.': 'שגיאה... שגיאה... אתה יותר ממה שהמספרים אמרו.', 'Take my helper robot, Byte. It wants to learn from you.': 'קח את רובוט העזר שלי, בייט. הוא רוצה ללמוד ממך.',
  // ---- secret code ----
  'Type the secret code': 'הקלידו את הקוד הסודי', 'ALL ISLANDS OPEN!': 'כל האיים פתוחים!', 'Islands are back to normal': 'האיים חזרו לרגיל', 'Wrong code': 'קוד שגוי', 'ALL ISLANDS': 'כל האיים',
  // ---- story ----
  'Welcome to Curtain Call Isle, home of the grandest show on the sea: the Critter Cabaret!': 'ברוכים הבאים לאי הקידה, הבית של המופע הכי גדול בים: קברט החיות!',
  'But tonight a storm cloud named Baron Von Drizzle rolled in and stole the Golden Spotlight.': 'אבל הלילה ענן סערה בשם הברון פון טפטוף הגיע וגנב את זרקור הזהב.',
  'Without the Spotlight, no show can go on! And every act on this island now performs for ME!': 'בלי הזרקור אף מופע לא יכול להמשיך! וכל המופעים באי הזה מופיעים עכשיו בשבילי!',
  'Not on my watch! I will win back every act, one show at a time.': 'לא כל עוד אני כאן! אני אחזיר כל מופע, הופעה אחרי הופעה.',
  'Visit each venue, out-perform its star, and the island will cheer again. Break a leg!': 'בקרו בכל אולם, תופיעו יותר טוב מהכוכב שלו, והאי יריע שוב. בהצלחה!',
  'A little critter wants MY stage? Gaspard plays only for the Baron now!': 'חיה קטנה רוצה את הבמה שלי? גספר מנגן עכשיו רק בשביל הברון!', 'Then I will change your tune!': 'אז אני אשנה לך את המנגינה!',
  'Bravo... The Baron promised me a golden record. He lied about everything!': 'בראבו... הברון הבטיח לי תקליט זהב. הוא שיקר בהכל!', 'One act is free! The clock tower is ticking next.': 'מופע אחד חופשי! מגדל השעון מתקתק הבא בתור.',
  'You are exactly three minutes and twelve seconds too late, stranger.': 'איחרת בדיוק בשלוש דקות ושתים עשרה שניות, זר.', 'Right on time to stop you!': 'בדיוק בזמן לעצור אותך!',
  'The Baron said time would stand still for the island. I only wanted to keep the beat...': 'הברון אמר שהזמן יעצור באי. רק רציתי לשמור על הקצב...',
  'All hands on deck! No landlubber boards MY galley!': 'כולם לסיפון! אף יבשתי לא עולה למטבח שלי!', 'Then I will make some waves!': 'אז אני אעשה גלים!',
  'Blow me down... The Baron sails his storm to the bakery next. Watch your step, matey!': 'וואו... הברון משיט את הסערה שלו למאפייה. זהירות, חבר!',
  'Darling, you are just in time to be the cherry on top!': 'יקירי, הגעת בדיוק בזמן להיות הדובדבן שבקצפת!', 'Sorry, I am more of a main course!': 'סליחה, אני יותר מנה עיקרית!',
  'Oh, my frosting! Very well. The Big Top is next, and Sockini does not play fair.': 'אוי, הציפוי שלי! טוב מאוד. הקרקס הבא בתור, וסוקיני לא משחק הוגן.',
  'Ladies and gentlemen... watch this critter DISAPPEAR!': 'גבירותיי ורבותיי... תראו איך החיה הזאת נעלמת!', 'The only thing vanishing is your act!': 'הדבר היחיד שנעלם זה המופע שלך!',
  'My greatest trick... and you saw right through it. Bravo, truly.': 'הטריק הכי גדול שלי... וראית דרכו. בראבו, באמת.',
  'Next stop: DEFEAT! All aboooard! Toot toot!': 'התחנה הבאה: הפסד! כולם לעלות! טו טו!', 'I have a ticket for a one-way trip... to victory!': 'יש לי כרטיס לכיוון אחד... לניצחון!',
  'Ran me clean off the rails... The greenhouse is just down the line.': 'הורדת אותי מהפסים... החממה ממש בהמשך המסילה.',
  'Nobody, and I mean NOBODY, steals the spotlight from Dame Dandelion!': 'אף אחד, אבל אף אחד, לא גונב את הזרקור מהגברת שן-ארי!', 'Then it is a good thing I came to win it back!': 'אז טוב שבאתי להחזיר אותו!',
  'Fine. You may have one petal of applause. ONE.': 'בסדר. מגיע לך עלה כותרת אחד של מחיאות כפיים. אחד.',
  'Hup, two, three, four! March to MY beat or get out of the parade!': 'שמאל, שתיים, שלוש, ארבע! צעדו לפי הקצב שלי או צאו מהמצעד!', 'I dance to my own rhythm!': 'אני רוקד לפי הקצב שלי!',
  'You kept time better than my whole band. The Baron waits for you at Storm Peak.': 'שמרת על הקצב יותר טוב מכל התזמורת שלי. הברון מחכה לך בפסגת הסערה.',
  'Every act is back on our side. Only the storm remains!': 'כל המופעים חזרו לצד שלנו. נשארה רק הסערה!', 'So... the little star climbed all the way up my mountain.': 'אז... הכוכב הקטן טיפס עד למעלה על ההר שלי.',
  'Come and take it, if you can stand the weather!': 'בוא תיקח אותו, אם אתה עומד במזג האוויר!', 'Give back the Golden Spotlight, Drizzle!': 'תחזיר את זרקור הזהב, טפטוף!',
  'Fizzle... drizzle... I only wanted someone to watch MY show for once...': 'פשש... טפטוף... רק רציתי שמישהו יראה את המופע שלי לפחות פעם אחת...',
  'Then come and join the Cabaret! There is room on stage for everyone.': 'אז בוא תצטרף לקברט! יש מקום על הבמה לכולם.', 'And so the Golden Spotlight shone again, brighter than ever before.': 'וכך זרקור הזהב זרח שוב, חזק יותר מאי פעם.',
  'next  ·': 'הבא  ·', 'skip  ·': 'דילוג  ·',
  // ---- talents ----
  '★ Talent:': '★ כישרון:', '🔒 Lv10 talent:': '🔒 כישרון ברמה 10:', 'BLOCKED!': 'נחסם!', 'CRIT!': 'מכה קריטית!', 'SECOND HELPING!': 'מנה שנייה!',
  'Banana Bonus': 'בונוס בננה', 'Big Heart': 'לב גדול', 'Hard Shell': 'שריון קשה', 'Ice Skates': 'מחליקיים', 'Inferno': 'תופת', "King's Roar": 'שאגת המלך', 'Night Vision': 'ראיית לילה', 'Pocket Stash': 'מחבוא בכיס',
  'Quick Paws': 'כפות מהירות', 'Second Helping': 'מנה שנייה', 'Spiky Dash': 'דאש קוצני', 'Spring Legs': 'רגלי קפיץ', 'Thick Skin': 'עור עבה', 'Wishing Star': 'כוכב משאלות', 'Zen Master': 'מאסטר זן',
  '+1 extra HP': '+1 חיים נוספים', 'Dash recharges twice as fast': 'הדאש נטען פי 2 מהר', 'Dashing into the boss hurts it': 'דאש לתוך הבוס פוגע בו', 'Every 3rd parry heals 1 HP': 'כל פארי שלישי מרפא 1 חיים',
  'Jumps 15% higher': 'קופץ גבוה יותר ב-15%', 'Once per fight, a knockout leaves you with 1 HP': 'פעם בקרב, נוקאאוט משאיר אתכם עם 1 חיים', 'Runs 15% faster': 'רץ מהר יותר ב-15%',
  'Starts every fight with 2 cards': 'מתחיל כל קרב עם 2 קלפים', 'Supers last 50% longer': 'הסופר נמשך יותר ב-50%', 'The first hit in every fight is blocked': 'המכה הראשונה בכל קרב נחסמת', 'The super meter fills 50% faster': 'מד הסופר מתמלא מהר יותר ב-50%',
  // ---- stars ----
  'Panda': 'פנדה', 'Turtle': 'צב', 'Fox': 'שועל', 'Owl': 'ינשוף', 'Elephant': 'פיל', 'Penguin': 'פינגווין', 'Kangaroo': 'קנגורו', 'Raccoon': 'רקון', 'Crocodile': 'תנין', 'Dragon': 'דרקון',
  'Hedgehog': 'קיפוד', 'Lion': 'אריה', 'Monkey': 'קוף', 'Pig': 'חזיר', 'Unicorn': 'חד-קרן',
  'Panko': 'פנקו', 'Shelby': 'שלבי', 'Fennel': 'פנל', 'Olive': 'אוליב', 'Tuba': 'טובה', 'Pebble': 'פבל', 'Kip': 'קיפ', 'Rascal': 'רסקל', 'Coco': 'קוקו', 'Ember': 'אמבר', 'Leonard': 'לאונרד',
  'Prickles': 'פריקלס', 'Truffle': 'טראפל', 'Stardust': 'אבק כוכבים', 'Snap': 'סנאפ',
  'A cheerful panda with a red bow tie.': 'פנדה עליזה עם פפיון אדום.', 'A slow talker in a straw boater. Quick shot!': 'מדבר לאט עם כובע קש. יורה מהר!', 'A sly fox in a green scarf.': 'שועל ערמומי עם צעיף ירוק.',
  'A wise night owl with a sharp aim.': 'ינשוף לילה חכם עם כוונת חדה.', 'A big-hearted elephant in a tiny red fez.': 'פיל עם לב גדול ותרבוש אדום קטנטן.', 'A tiny sailor who waddles with style.': 'מלח קטנטן שמדדה בסטייל.',
  'A bouncy boxer with a mean right hook.': 'מתאגרף קופצני עם וו ימני רציני.', 'A masked scamp who throws whatever he finds.': 'שובב רעול פנים שזורק כל מה שהוא מוצא.', 'A bellhop who never drops a banana.': 'נער מלון שאף פעם לא מפיל בננה.',
  'A muddy farmhand in a bowler hat.': 'פועל חווה מלוכלך בבוץ עם כובע מגבעת.', 'A pocket-sized dragon with a hot temper.': 'דרקון בגודל כיס עם מזג חם.', 'A spiky little speedster.': 'מהיר קטן וקוצני.',
  'All smiles. Big, big teeth.': 'כולו חיוכים. שיניים גדולות, גדולות.', 'The king of the cabaret stage.': 'מלך במת הקברט.', 'The rarest star of all. Pure magic.': 'הכוכב הכי נדיר. קסם טהור.',
  'Good at everything': 'טוב בהכל', 'Not the best at anything': 'לא הכי טוב בשום דבר', 'Most HP (5) · Hits the hardest': 'הכי הרבה חיים (5) · מכה הכי חזק', 'Slowest · Lowest jump · Short dash': 'הכי איטי · קפיצה הכי נמוכה · דאש קצר',
  'Fastest runner · Long dash': 'הרץ הכי מהיר · דאש ארוך', 'Only 2 HP': 'רק 2 חיים', 'Only 3 HP': 'רק 3 חיים', 'Hold jump to glide · Strong hits': 'החזיקו קפיצה כדי לדאות · מכות חזקות', 'Slow walker · Short jumps': 'הולך לאט · קפיצות קצרות',
  'Belly-slide dash goes very far': 'דאש החלקה על הבטן מגיע רחוק', 'Low jump': 'קפיצה נמוכה', 'Highest jump · Strong punches': 'הקפיצה הכי גבוהה · אגרופים חזקים', 'Main attack has very short reach': 'להתקפה הראשית טווח קצר מאוד',
  'Super meter fills 35% faster · Quick': 'מד הסופר מתמלא מהר יותר ב-35% · מהיר', 'Weaker hits': 'מכות חלשות יותר', 'Slightly weaker hits': 'מכות קצת חלשות יותר', 'A bit slow': 'קצת איטי', 'Fast · Jumps high': 'מהיר · קופץ גבוה',
  'Fire breath is short-range': 'ליריקת האש טווח קצר', 'Glides on wings · Huge power': 'דואה על כנפיים · כוח עצום', 'Great at everything': 'מעולה בהכל', 'Homing magic · Glides · Top stats': 'קסם מונחה · דאייה · נתונים מושלמים',
  'Light hitter': 'מכה קלות', 'Low jump · Short-range bite': 'קפיצה נמוכה · נשיכה מטווח קצר', 'Roar has medium range': 'לשאגה טווח בינוני', 'Super hard to find': 'קשה מאוד למצוא', 'Very quick · Long dash': 'מהיר מאוד · דאש ארוך',
  // ---- attacks ----
  'Bamboo Toss': 'זריקת במבוק', 'Bamboo Fan': 'מניפת במבוק', 'Bamboo Grove': 'חורשת במבוק', 'Dumpling Lob': 'זריקת כופתאות', 'Water Squirt': 'התזת מים', 'Water Cannon': 'תותח מים', 'Shell Spin': 'סיבוב שריון', 'Tidal Wave': 'גל ענק',
  'Foxfire': 'אש שועלים', 'Tail Sparks': 'ניצוצות זנב', 'Will-o\'-Wisps': 'רוחות אש', 'Nine Flames': 'תשע להבות', 'Feather Darts': 'חיצי נוצות', 'Hoot Rings': 'טבעות הוּ', 'Moon Orb': 'כדור ירח', 'Moonbeam': 'קרן ירח',
  'Peanut Popper': 'יורה בוטנים', 'Trumpet Blast': 'פיצוץ חצוצרה', 'Stampede': 'דהירה', 'Snowballs': 'כדורי שלג', 'Ice Spray': 'ריסוס קרח', 'Ice Block': 'קוביית קרח', 'Blizzard': 'סופת שלג',
  'Boxing Jab': 'ג\'אב', 'Pouch Boomerang': 'בומרנג כיס', 'Rocket Glove': 'כפפת טיל', 'Knockout Combo': 'קומבו נוקאאוט', 'Junk Toss': 'זריקת זבל', 'Bottle Caps': 'פקקי בקבוק', 'Trash Can Bomb': 'פצצת פח', 'Garbage Day': 'יום הזבל',
  'Banana Boomerang': 'בומרנג בננה', 'Banana Bunch': 'אשכול בננות', 'Coconut Lob': 'זריקת קוקוס', 'Coconut Shower': 'מקלחת קוקוסים', 'Mud Splat': 'בוץ מתיז', 'Truffle Bomb': 'פצצת כמהין', 'Mud Geysers': 'גייזרים של בוץ', 'Swamp Wave': 'גל ביצה',
  'Fire Breath': 'נשיפת אש', 'Fireballs': 'כדורי אש', 'Inferno Ball': 'כדור תופת', 'Volcano': 'הר געש', 'Quill Shot': 'ירי קוצים', 'Quill Spread': 'מניפת קוצים', 'Spike Ball': 'כדור קוצים', 'Quill Storm': 'סופת קוצים',
  'Chomp': 'חמפ', 'Tooth Toss': 'זריקת שיניים', 'Tail Whip': 'הצלפת זנב', 'Roar Blast': 'פיצוץ שאגה', 'Claw Swipe': 'הצלפת טופר', 'Mighty Roar': 'שאגה אדירה', 'Royal Roar': 'שאגה מלכותית',
  'Star Bolts': 'ברקי כוכבים', 'Prism Shot': 'ירי פריזמה', 'Wish Star': 'כוכב משאלות', 'Shooting Stars': 'כוכבים נופלים', 'Acorn Pops': 'בלוטים קופצים',
  'Spinning bamboo sticks. Steady and reliable.': 'מקלות במבוק מסתובבים. יציב ואמין.', 'Slow, heavy dumplings in a high arc.': 'כופתאות כבדות ואיטיות בקשת גבוהה.', 'A fast water stream with medium range.': 'זרם מים מהיר בטווח בינוני.',
  'One big slow-firing blast of water.': 'פיצוץ מים אחד גדול ואיטי.', 'Blue flames that chase the target. Weaker, never miss.': 'להבות כחולות שרודפות אחרי המטרה. חלשות יותר, אף פעם לא מחטיאות.',
  'A short burst of four sparks. Great up close.': 'צרור קצר של ארבעה ניצוצות. מעולה מקרוב.', 'Twin feather darts that fly the whole stage.': 'שני חיצי נוצות שעפים לאורך כל הבמה.',
  'Slow sound rings that pass through and hit three times.': 'טבעות קול איטיות שעוברות דרך ופוגעות שלוש פעמים.', 'A short-range spray of peanuts. Huge damage up close.': 'ריסוס בוטנים מטווח קצר. נזק עצום מקרוב.',
  'Floaty bubbles that drift toward the boss and hit twice.': 'בועות מרחפות שנסחפות לבוס ופוגעות פעמיים.', 'Heavy snowballs in a gentle arc.': 'כדורי שלג כבדים בקשת עדינה.', 'A rapid cone of ice. Short range.': 'קונוס קרח מהיר. טווח קצר.',
  'Heavy punches with a very short reach.': 'אגרופים כבדים בטווח קצר מאוד.', 'Flies out far and comes back, hitting twice.': 'עף רחוק וחוזר, פוגע פעמיים.', 'Throws whatever is lying around. Every hit is a surprise.': 'זורק כל מה שמתגלגל בסביבה. כל פגיעה היא הפתעה.',
  'Fast caps that bounce off walls and floor.': 'פקקים מהירים שקופצים מהקירות והרצפה.', 'Bananas fly out and come back.': 'בננות עפות וחוזרות.', 'Slow, heavy coconuts in a high arc.': 'קוקוסים כבדים ואיטיים בקשת גבוהה.',
  'Heavy mud balls in an arc.': 'כדורי בוץ כבדים בקשת.', 'A roaring flame. Very short range.': 'להבה שואגת. טווח קצר מאוד.', 'Bouncing fireballs in an arc.': 'כדורי אש קופצים בקשת.', 'Fast, thin quills. Long range.': 'קוצים דקים ומהירים. טווח ארוך.',
  'Three quills in a fan. Short range.': 'שלושה קוצים במניפה. טווח קצר.', 'Snapping jaws. Huge damage, short reach.': 'לסתות נסגרות. נזק עצום, טווח קצר.', 'Throws loose teeth in an arc. Longer range.': 'זורק שיניים בקשת. טווח ארוך יותר.',
  'Sound waves that pass through and hit twice.': 'גלי קול שעוברים דרך ופוגעים פעמיים.', 'Three slashes up close. Very strong.': 'שלוש הצלפות מקרוב. חזק מאוד.', 'Homing stars that never miss.': 'כוכבים מונחים שאף פעם לא מחטיאים.',
  'Three rainbow shots that pass through.': 'שלוש יריות קשת שעוברות דרך.', 'Quick little acorns. Straight and steady.': 'בלוטים קטנים ומהירים. ישר ויציב.'
};
// a few texts are built from parts; these rules give them a natural Hebrew word order
const HE_RULES = [
  [/^Clear every act on (.+) first \((\d+) left\)(\.?)$/, m => 'סיימו קודם את כל המופעים ב' + trOne(m[1]) + ' (נשארו ' + m[2] + ')' + m[3]],
  [/^Step (\d+) of (\d+):\s+(.*)$/, m => 'שלב ' + m[1] + ' מתוך ' + m[2] + ':  ' + trOne(m[3])],
  [/^You got (\d+)% of the way there!$/, m => 'עברת ' + m[1] + '% מהדרך!'],
  [/^(\d+) of (\d+) owned$/, m => m[1] + ' מתוך ' + m[2] + ' בבעלותך']
];
const HE_LOW = {}; for (const k in HE) HE_LOW[k.toLowerCase()] = HE[k];
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// very short words are only swapped when they are the whole text (so "on" or "low" inside a sentence stays put)
const SHORT_OK = ['of', 'par', 'Lv', 'Fox', 'Owl', 'Pig', 'Kip'];
const HE_RE = new RegExp(Object.keys(HE).filter(k => k.length >= 4 || /[^A-Za-z]/.test(k) || SHORT_OK.includes(k)).sort((a, b) => b.length - a.length).map(k => (/^[A-Za-z]/.test(k) ? '(?<![A-Za-z])' : '') + esc(k) + (/[A-Za-z]$/.test(k) ? '(?![A-Za-z])' : '')).join('|'), 'gi');
const trCache = new Map();
function trOne(s) {
  const whole = HE_LOW[s.toLowerCase().trim()];
  if (whole) { const lead = s.match(/^\s*/)[0], tail = s.match(/\s*$/)[0]; return lead + whole + tail; }
  for (const [re, fn] of HE_RULES) { const m = s.match(re); if (m) return fn(m); }
  return s.replace(HE_RE, m => HE_LOW[m.toLowerCase()] || m);
}
function tr(s) {
  if (typeof s !== 'string' || !s) return s;
  if (s.charCodeAt(0) === 0x2063) return s.slice(1).replace(/⁣/g, '');
  if (s.indexOf(NO_TR) >= 0) s = s.replace(/⁣/g, '');
  if (SET.lang !== 'he' || !/[A-Za-z]{2}/.test(s)) return s;
  let r = trCache.get(s);
  if (r === undefined) { if (trCache.size > 5000) trCache.clear(); r = trOne(s); trCache.set(s, r); }
  return r;
}
const hasHeb = s => /[֐-׿]/.test(s);
// every canvas text call goes through tr(); Hebrew text is drawn right-to-left so punctuation lands in the right place
(() => {
  const P2 = CanvasRenderingContext2D.prototype, fill = P2.fillText, stroke = P2.strokeText, measure = P2.measureText;
  const wrapDraw = orig => function (s, x, y, mw) {
    s = tr(String(s));
    const rtl = SET.lang === 'he' && hasHeb(s);
    if (rtl) { const d = this.direction; this.direction = 'rtl'; mw === undefined ? orig.call(this, s, x, y) : orig.call(this, s, x, y, mw); this.direction = d; return; }
    return mw === undefined ? orig.call(this, s, x, y) : orig.call(this, s, x, y, mw);
  };
  P2.fillText = wrapDraw(fill); P2.strokeText = wrapDraw(stroke);
  P2.measureText = function (s) { return measure.call(this, tr(String(s))); };
})();
// the HTML parts (touch buttons, sign-in window, "turn your phone" message)
const DOM_HE = { JUMP: 'קפיצה', FIRE: 'ירי', DASH: 'דאש', EX: 'EX', LOCK: 'נעל', SWAP: 'החלף', II: 'II', 'Turn your phone sideways to play': 'סובבו את הטלפון לרוחב כדי לשחק' };
function applyLangDOM() {
  const he = SET.lang === 'he';
  document.documentElement.lang = he ? 'he' : 'en';
  document.querySelectorAll('[data-t]').forEach(el => { const en = el.getAttribute('data-t'); el.textContent = he ? (HE[en] || DOM_HE[en] || en) : en; });
  document.querySelectorAll('[data-tp]').forEach(el => { const en = el.getAttribute('data-tp'); el.placeholder = he ? (HE[en] || en) : en; });
  const card = document.querySelector('#auth .card'); if (card) card.dir = he ? 'rtl' : 'ltr';
}
function setLang(l) {
  SET.lang = l; trCache.clear(); saveSettings(); applyLangDOM();
  // pictures that were drawn once (signs on the island, stage backdrops) are drawn again in the new language
  try { buildBackgrounds(); buildBackgrounds2(); buildBackgrounds3(); buildWorld(); if (typeof buildChallengeBg === 'function') buildChallengeBg(); } catch (e) {}
}
applyLangDOM();
// Hebrew letters come from two extra web fonts; ask for them early so the first Hebrew screen already uses them
try { document.fonts.load('20px "Secular One"', 'אב'); document.fonts.load('20px "Rubik"', 'אב'); } catch (e) {}
