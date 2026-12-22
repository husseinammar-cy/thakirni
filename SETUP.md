# دليل تشغيل ونشر «ذكّرني» خطوة بخطوة

هذا الدليل لشخص غير مبرمج. اتبع الخطوات بالترتيب، وستحتاج تقريباً **30 دقيقة**.
كل شيء هنا **مجاني** (خطة Firebase المجانية Spark تكفي حتى ~100 طالب).

---

## أولاً: ما تحتاجه على جهازك (مرة واحدة)

1. ثبّت **Node.js** (النسخة LTS) من: https://nodejs.org — اضغط التالي حتى ينتهي.
2. افتح **PowerShell** (من قائمة ابدأ اكتب PowerShell).
3. انتقل لمجلد المشروع، مثلاً:
   ```powershell
   cd "$HOME\Desktop\تطبيق"
   ```
4. ثبّت مكتبات المشروع:
   ```powershell
   npm install
   ```

---

## ثانياً: إنشاء مشروع Firebase

1. ادخل إلى https://console.firebase.google.com بحساب Google.
2. اضغط **Add project / إضافة مشروع**، اكتب اسماً (مثلاً `thakirni`)، ويمكنك إيقاف Google Analytics. انتظر حتى يجهز.
3. من القائمة الجانبية: **Build ← Authentication ← Get started**، ثم في تبويب **Sign-in method** فعّل **Email/Password** واحفظ.
4. من القائمة الجانبية: **Build ← Firestore Database ← Create database**:
   - اختر موقعاً قريباً (مثلاً `europe-west`).
   - اختر **Start in production mode** (القواعد الآمنة سنرفعها بعد قليل).
5. اضغط على ⚙️ بجانب **Project Overview ← Project settings**، انزل إلى **Your apps** واضغط أيقونة الويب `</>`:
   - اكتب اسماً للتطبيق (مثلاً `ذكّرني`)، **ولا** تفعّل Firebase Hosting هنا، واضغط Register.
   - سيظهر لك كود فيه `firebaseConfig`. أبقِ الصفحة مفتوحة.

---

## ثالثاً: ربط التطبيق بمشروعك

1. في مجلد المشروع انسخ الملف `.env.example` وسمِّ النسخة `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. افتح `.env` بالمفكرة (Notepad) واملأ القيم من `firebaseConfig`:

   | في `.env` | من `firebaseConfig` |
   |---|---|
   | `VITE_FIREBASE_API_KEY` | `apiKey` |
   | `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `VITE_FIREBASE_PROJECT_ID` | `projectId` |
   | `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
   | `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
   | `VITE_FIREBASE_APP_ID` | `appId` |

   اترك `VITE_USE_EMULATOR=false` و `VITE_ENABLE_FCM=false`.
3. احفظ الملف.
4. انسخ `.firebaserc.example` إلى `.firebaserc` واستبدل `YOUR-PROJECT-ID` بقيمة `projectId`:
   ```powershell
   Copy-Item .firebaserc.example .firebaserc
   ```

> ملاحظة: يوجد ملف `.env.local` مخصّص للتجربة على المحاكي المحلي. **احذفه** قبل النشر، لأنه يتغلب على `.env`:
> ```powershell
> Remove-Item .env.local
> ```

---

## رابعاً: النشر على الإنترنت (Firebase Hosting)

1. سجّل الدخول إلى Firebase من PowerShell (سيفتح المتصفح):
   ```powershell
   npx firebase login
   ```
2. فعّل الاستضافة لمشروعك مرة واحدة: في Firebase Console اختر **Build ← Hosting ← Get started** واضغط التالي حتى النهاية (لا تحتاج تنفيذ الأوامر التي يعرضها).
3. انشر التطبيق وقواعد الأمان معاً:
   ```powershell
   npm run deploy
   ```
4. في النهاية سيظهر رابط مثل `https://thakirni.web.app` — هذا رابط تطبيقك. افتحه من الجوال.

لتحديث التطبيق لاحقاً بعد أي تعديل: أعد تنفيذ `npm run deploy` فقط.

---

## خامساً: تعيين أول أدمن (أنت)

1. افتح رابط التطبيق، واضغط **إنشاء حساب** وسجّل بإيميلك. ستدخل التطبيق مباشرة كطالب.
2. في Firebase Console اذهب إلى **Firestore Database ← Data**.
3. افتح مجموعة `users`، ثم اضغط على المستند الذي فيه إيميلك.
4. عدّل الحقل `role` (اضغط على القيمة ثم القلم ✏️) واكتب `admin`.
5. ارجع للتطبيق: سيتحدّث تلقائياً، وبعد الإعداد الأولي ستجد زر **الإدارة** أعلى شاشة «اليوم» (وأيضاً في الإعدادات).
6. التسجيل مفتوح: أي طالب يسجّل يدخل مباشرة. من **لوحة الإدارة** يمكنك إيقاف أي حساب أو إعادة تفعيله أو حذفه، وترقية أي طالب ليصبح أدمن.

> بما أن التسجيل مفتوح لأي شخص يعرف الرابط، شارك رابط التطبيق مع طلابك فقط. لمنع شخص من الاستخدام استخدم «إيقاف الحساب» وليس «حذف الحساب»، لأن المحذوف يستطيع التسجيل من جديد.

---

## سادساً: تثبيت التطبيق على الجوال

- **آيفون (Safari):** افتح الرابط ← زر المشاركة ⬆️ ← «إضافة إلى الشاشة الرئيسية» ← إضافة.
- **أندرويد (Chrome):** افتح الرابط ← ستظهر بطاقة «تثبيت الآن»، أو من القائمة ⋮ ← «تثبيت التطبيق».

التطبيق يعرض هذه التعليمات تلقائياً لأول مرة.

---

## للتطوير والتجربة على جهازك (اختياري)

تحتاج **Java 17 أو أحدث** لتشغيل محاكي Firebase:
```powershell
winget install Microsoft.OpenJDK.21
```
ثم أغلق PowerShell وافتحه من جديد.

> **مهم:** محاكي Firestore (برنامج Java) لا يقرأ المسارات التي فيها حروف عربية مثل مجلد `تطبيق`. لذلك أنشأنا اختصاراً باسم إنجليزي يشير لنفس المجلد: `C:\Users\acer\thakirni-dev`. شغّل أوامر المحاكي والاختبارات من هناك:
> ```powershell
> cd C:\Users\acer\thakirni-dev
> ```
> إن لم يكن الاختصار موجوداً أنشئه بالأمر:
> ```powershell
> New-Item -ItemType Junction -Path "$HOME\thakirni-dev" -Target "$HOME\Desktop\تطبيق"
> ```

1. شغّل المحاكي (اترك النافذة مفتوحة):
   ```powershell
   npm run emulators
   ```
2. في نافذة PowerShell ثانية، أنشئ حسابات تجريبية:
   ```powershell
   npm run seed
   ```
   الحسابات: `admin@test.local` (أدمن) و `ali@test.local` (طالب ببيانات) و `sara@test.local` (طالبة جديدة تمر بالإعداد الأولي) — كلمة المرور لها جميعاً `test1234`.
3. شغّل التطبيق:
   ```powershell
   npm run dev
   ```
   وافتح http://localhost:5173 . لوحة المحاكي على http://localhost:4000 .
4. اختبارات قواعد الأمان:
   ```powershell
   npm run test:rules
   ```

> المحاكي يستخدم مشروعاً وهمياً اسمه `demo-thakirni` ولا يلمس مشروعك الحقيقي.

---

## اختياري: إشعارات الإعلانات والتطبيق مغلق (FCM)

حالياً تصل الإعلانات والتذكيرات **والتطبيق مفتوح أو في الخلفية**. لإيصال الإعلانات حتى والتطبيق مغلق تماماً تحتاج إرسالها من الخادم عبر **Cloud Functions**، وهذه تتطلب ترقية Firebase إلى خطة **Blaze** (تبقى مجانية عملياً لهذا العدد من المستخدمين، لكنها تطلب بطاقة دفع).

الكود الخاص بالاستقبال جاهز ومعطّل:
1. Project settings ← **Cloud Messaging** ← Web Push certificates ← **Generate key pair**، وانسخ المفتاح إلى `VITE_FIREBASE_VAPID_KEY` في `.env`.
2. اجعل `VITE_ENABLE_FCM=true`.
3. املأ `firebaseConfig` داخل `public/firebase-messaging-sw.js` بنفس قيم `.env`.
4. سيحفظ التطبيق رمز كل جهاز في `users/{uid}.fcmTokens` عند تفعيل الإشعارات.
5. يتبقى كتابة Cloud Function تستمع لإنشاء مستند في `announcements` وترسل لكل الرموز (`getMessaging().sendEachForMulticast`). هذا الجزء غير منفّذ لأنه يتطلب خطة Blaze.

---

## حلول لمشاكل شائعة

- **صفحة بيضاء بعد النشر:** تأكد من حذف `.env.local` ومن صحة القيم في `.env`، ثم أعد `npm run deploy`.
- **«Missing or insufficient permissions»:** لم تُرفع القواعد؛ نفّذ `npx firebase deploy --only firestore:rules`.
- **التذكيرات لا تصل على الآيفون:** يجب إضافة التطبيق للشاشة الرئيسية (iOS 16.4 أو أحدث) ثم تفعيل الإشعارات من الإعدادات داخل التطبيق.
- **نسيت كلمة المرور:** من شاشة الدخول «نسيت كلمة المرور؟» يصل رابط إلى البريد.
