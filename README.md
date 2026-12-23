# Library Server

שרת REST API לניהול ספרייה: ספרים, משתמשים והשאלות.
נבנה ב-Node.js, Express ו-MongoDB.

## כתובת האתר

- במחשב: `http://localhost:5000`
- ברשת: כאן מדביקים את הכתובת מ-Render

## הרצה

```
npm install
cd library-server
node app.js
```

## משתני סביבה

נשמרים בקובץ `library-server/.env`, שאינו עולה ל-GitHub.

| שם | תיאור | ברירת מחדל |
|---|---|---|
| `PORT` | הפורט שבו השרת רץ | `5000` |
| `NODE_ENV` | מצב הריצה. ב-development מודפסת כל בקשה | `development` |
| `MONGO_URI` | כתובת מסד הנתונים | `mongodb://127.0.0.1:27017/library-server` |
| `JWT_SECRET` | המחרוזת הסודית לחתימת הטוקן | אין, חובה להגדיר |
| `JWT_EXPIRES` | תוקף הטוקן | `5m` |

## Books

| url | method | description | permissions | parameters | optional parameters | body | headers | returns | status codes |
|---|---|---|---|---|---|---|---|---|---|
| `/books` | GET | קבלת כל הספרים | כולם | – | page, limit, name (query) | – | – | page, limit, totalItems, totalPages, books | 200 הצלחה<br>400 page או limit לא תקינים |
| `/books/:id` | GET | קבלת ספר לפי קוד | כולם | id | – | – | – | ספר | 200 הצלחה<br>400 קוד לא תקין<br>404 ספר לא נמצא |
| `/books/category/:category` | GET | קבלת ספרים לפי קטגוריה | כולם | category | – | – | – | מערך ספרים | 200 הצלחה (מערך ריק אם אין) |
| `/books` | POST | הוספת ספר | כולם | – | – | name, price, categories, supplier | Content-Type: application/json | הספר שנוסף | 201 נוצר<br>400 נתונים לא תקינים<br>409 שם הספר כבר קיים |
| `/books/:id` | PUT | עדכון כל פרטי הספר | כולם | id | – | name, price (חובה), categories, supplier | Content-Type: application/json | הספר המעודכן | 200 הצלחה<br>400 נתונים לא תקינים<br>404 ספר לא נמצא<br>409 שם הספר כבר קיים |
| `/books/:id` | PATCH | עדכון חלק מפרטי הספר | כולם | id | – | לפחות שדה אחד: name, price, categories, supplier | Content-Type: application/json | הספר המעודכן | 200 הצלחה<br>400 נתונים לא תקינים<br>404 ספר לא נמצא<br>409 שם הספר כבר קיים |
| `/books/:id/borrow` | PATCH | השאלת ספר | מנהל, או המשתמש ששואל | id | – | userId | Authorization: Bearer token | הספר המושאל | 200 הצלחה<br>400 קוד לא תקין<br>401 אין טוקן או שפג תוקפו<br>403 אין הרשאה<br>404 ספר או משתמש לא נמצא<br>409 הספר כבר מושאל, או שלמשתמש כבר יש 3 ספרים |
| `/books/:id/return` | PATCH | החזרת ספר | כולם | id | – | – | – | הספר שהוחזר | 200 הצלחה<br>400 קוד לא תקין<br>404 ספר לא נמצא<br>409 הספר לא מושאל |
| `/books/:id/image` | POST | העלאת תמונה לספר, עד 1MB | כולם | id | – | form-data: שדה image מסוג קובץ | Content-Type: multipart/form-data | הספר עם כתובת התמונה | 200 הצלחה<br>400 לא נשלחה תמונה, סוג לא מתאים, קובץ גדול מדי או קוד לא תקין<br>404 ספר לא נמצא |
| `/books/:id` | DELETE | מחיקת ספר | כולם | id | – | – | – | הודעה והספר שנמחק | 200 הצלחה<br>400 קוד לא תקין<br>404 ספר לא נמצא |

הקטגוריות המותרות: עיון, ילדים, היסטוריה, מדע.

## Users

| url | method | description | permissions | parameters | optional parameters | body | headers | returns | status codes |
|---|---|---|---|---|---|---|---|---|---|
| `/users/sign-up` | POST | הרשמה | כולם | – | – | name, email, password, phone, role (רשות) | Content-Type: application/json | user, token | 201 נוצר<br>400 נתונים לא תקינים<br>409 המייל כבר קיים |
| `/users/sign-in` | POST | התחברות | כולם | – | – | email, password | Content-Type: application/json | message, user, token | 200 הצלחה<br>400 חסר מייל או סיסמה<br>401 מייל או סיסמה שגויים |
| `/users` | GET | קבלת כל המשתמשים | מנהל | – | – | – | Authorization: Bearer token | מערך משתמשים, ללא סיסמאות | 200 הצלחה<br>401 אין טוקן או שפג תוקפו<br>403 המשתמש אינו מנהל |
| `/users/:id` | PUT / PATCH | עדכון פרטי משתמש | המשתמש עצמו | id | – | לפחות שדה אחד: name, email, password, phone | Authorization: Bearer token | המשתמש המעודכן | 200 הצלחה<br>400 נתונים לא תקינים<br>401 אין טוקן או שפג תוקפו<br>403 משתמש אחר<br>404 משתמש לא נמצא<br>409 המייל כבר קיים |

## מבנה שגיאה

```json
{ "error": "...", "type": "server error" }
```

כשהטוקן חסר או לא תקין, או כשאין הרשאה, חוזר `{ "message": "..." }`.
