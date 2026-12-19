# stitch-prompts.md — همسة (Hamsah)

Viewport for every screen: **Mobile 390 × 844** (design down to 360). Source of truth: `design-system.md` §0. Direction: RTL. Language: Modern Standard Arabic, Western numerals.
Screen 1 is the anchor: lock the theme there, then add each screen to the same Stitch project. Sign-in and sign-up reuse the anchor.

Shared tokens used below: canvas #FBF6EE, card #FFFDF9, card edge #E3D8C6, control border #8A7F6B, text #2E2A26, helper text #6B6258, primary sage #3F6E5C with white text, sand #F1E4D0 (text #4A3F33), apricot #F3D9C4 (text #5A3A22), quiet beige #EFE7DA, clay #B3472F (only as a thin marker). Fonts: Baloo Bhaijaan 2 for headings, IBM Plex Sans Arabic for body. Radius: cards 20, dialogs 24, controls 12, chips full pill. Tap targets 48 px minimum, 8 px apart.

---

## 01-home — Home (الرئيسية)

- Stitch workflow action: **Create initial screen & lock theme**
- Viewport: Mobile 390 × 844

```
Mobile app screen, 390 by 844, right-to-left Arabic interface in simplified Modern Standard Arabic. Calm, warm, storybook style for a tired parent using one hand at night. Background warm cream #FBF6EE, soft diffused shadows, generous breathing room, 16px side gutters, a single centered column. Headings in rounded Baloo Bhaijaan 2, body in IBM Plex Sans Arabic with generous line spacing (about 1.9). Western numerals.

Top bar: two quiet icon buttons (settings gear, help) at the left (end) edge. At the right (start) edge a warm greeting "أهلاً بك" in large rounded type, beside one small hand-drawn storybook illustration in muted terracotta, sage and sand.
Below it, a horizontal row of rounded pill chips for switching child, right-aligned: "ليلى · 4" (selected, sand #F1E4D0 with a sage #3F6E5C border), "آدم · 3", and a subtle "+" add-child chip.
Main: ONE large card, off-white #FFFDF9, 20px radius, 1px sand border #E3D8C6. It shows the latest situation: a small label "النوم — المماطلة قبل النوم", a quiet beige badge "جاهزة" (#EFE7DA, text #6B6258) and one full-width sage green primary button #3F6E5C with white text "افتح الموقف", 56px tall.
Below it, a soft secondary card "متابعة بعد أسبوع" with one short sentence and a sand button "ابدأ المتابعة" and a quiet text link "ذكّرني غدًا".
Below, a compact text-only list of up to three earlier situations (label and date, no images) and a plain link "كل مواقف ليلى".
A persistent full-width bottom area with a sage primary button "موقف جديد" within thumb reach.

Forbidden: sidebars, grids, video thumbnails, child photos, search bar, streaks, scores, counters, banners.
Navigation: "افتح الموقف" opens the situation screen; "موقف جديد" opens the intake; "كل مواقف ليلى" opens the child's shelf; gear opens a side sheet from the left; "+" chip opens the child editor sheet.
States to produce as follow-up variants: first-run (one card "أضف طفلك الأول" with a short scope sentence), no active situation (start card), loading skeletons, error card with "حاول مرة أخرى".
```

---

## 02-child-library — Child Situation Library (مواقف {childName})

- Stitch workflow action: **Add screen in the same Stitch project**
- Viewport: Mobile 390 × 844

```
Using the exact same design system, color palette, typography, corner radius and navigation shell established in Screen 1 (cream #FBF6EE, off-white cards #FFFDF9, sage #3F6E5C, rounded Arabic headings), design the child's situation shelf for mobile 390 by 844, right-to-left Arabic.
Header at the right: "مواقف آدم · 4 سنوات" in rounded display type with a small pencil icon button at the left. A back chevron mirrored for RTL.
A vertical text-first list of rounded rows (off-white, 20px radius, sand edge, 8px apart, at least 64px tall). Each row has only: the label "الطعام — رفض الطعام", a date like "12 ديسمبر 2026", and one quiet beige status badge ("جاهزة", "بانتظار المتابعة", "مغلقة"). Newest first. Under the list a plain understated button "عرض المزيد".
Anchored at the bottom within thumb reach: a full-width sage primary button "موقف جديد".
Forbidden: thumbnails, grids, view counts, search, popularity sorting, charts, total counts.
Navigation: a row opens the situation screen; "موقف جديد" opens the intake; pencil opens the child editor sheet.
Follow-up variants: loading skeleton rows, empty ("لا توجد مواقف بعد" with one primary button), error with retry, loading more.
```

---

## 03-guided-intake — Guided Intake (موقف جديد)

- Stitch workflow action: **Add screen in the same Stitch project**
- Viewport: Mobile 390 × 844

```
Using the exact same design system, color palette, typography, corner radius and navigation shell established in Screen 1, design step 1 of a five-step guided intake wizard for mobile 390 by 844, right-to-left Arabic. Distraction-free full-screen single column on cream #FBF6EE.
Top: a small mirrored back chevron at the right, the title "موقف جديد", and five step dots filling from the right: first dot sage #3F6E5C, the rest sand. No percentage text.
One large off-white card (#FFFDF9, 20px radius) with the question "أين حدث الموقف؟" and a small inline chip "العمر: 4 سنوات" with a quiet "تعديل" link. Four tall tactile option cards stacked (each 72px, 12px radius, 1.5px border #8A7F6B): "اللعب", "الطعام", "النوم", "الانتقال والتوقف". One option is selected: sand fill #F1E4D0 with a 2px sage #3F6E5C border and a check icon at the left. Each option is entirely tappable.
Sticky bottom bar: sage primary button "التالي" (large) and a quiet "رجوع" text button with an arrow pointing right.
Forbidden: free-text prompt boxes, child photos, medical or diagnostic fields, percentage bars.
Follow-up variants: step 2 behavior list filtered by context; step 3 "ماذا فعلت؟" multi-select reactions with a "لم أفعل شيئًا بعد" exclusive option; step 4 "هل حدث شيء من هذا؟" safety multi-select with "لا شيء من هذا" exclusive; step 5 a collapsed "إضافة تفاصيل" field (140 characters with counter), a short review summary, and "أرسل"; a calm "نجهّز الموقف" interstitial.
```

---

## 03c-chat-intake — Chat Intake (موقف جديد) — v2, Proposed

- Stitch workflow action: **Add screen in the same Stitch project**
- Viewport: Mobile 390 × 844

```
Using the exact same design system, color palette, typography, corner radius and navigation shell established in Screen 1, design a calm chat-style intake for mobile 390 by 844, right-to-left Arabic, cream #FBF6EE.
Top bar: mirrored back chevron at the right, title "موقف جديد", a small quiet text button "استخدم الخطوات" at the left, and six small turn dots below the title (first two filled sage #3F6E5C).
Message list: assistant bubbles at the right (start) edge on sand #F1E4D0 with text #4A3F33, parent bubbles at the left (end) edge on apricot #F3D9C4 with text #5A3A22, 20px radius, generous line spacing. No avatar photos, no typing animation. Assistant question: "ما الذي حدث؟ اكتب بجملتين أو اخترْ من الخيارات." Under it, three quick-reply option cards (56px, border #8A7F6B): "اللعب" "الطعام" "النوم". One parent bubble: "ابني يرفض ترك الألعاب عند وقت العشاء."
Bottom: a composer with a multi-line field (min 56px, border #8A7F6B, 12px radius), a round sage send button, a small counter "0/280", and under it the quiet line "لا نحفظ نص المحادثة" in #6B6258.
Forbidden: avatars, attachments, microphone recording, suggested topics, pulsing dots, model names, confidence scores, any advice text.
Follow-up variants: confirm card (plain lines "الموضع: الطعام", "ما حدث: رفض إنهاء النشاط", buttons "نعم، هذا صحيح" and "تعديل"); unsure state with one calm line and a button "لننتقل إلى الخطوات"; provider unavailable (same).
```

---

## 04-situation-view — Situation, parent view (الموقف)

- Stitch workflow action: **Add screen in the same Stitch project**
- Viewport: Mobile 390 × 844 (scrolling)

```
Using the exact same design system, color palette, typography, corner radius and navigation shell established in Screen 1, design the situation screen for mobile 390 by 844, right-to-left Arabic, a calm top-to-bottom reading flow on cream #FBF6EE.
First and dominating: a large off-white guidance card (#FFFDF9, 20px radius). It opens with a reassuring empathy line in 19px text, then three clearly separated blocks:
1) "قل هذا" on soft apricot #F3D9C4 with umber text #5A3A22, three short sentences as separate lines;
2) "افعل هذا" on warm sand #F1E4D0 with brown text #4A3F33, three short lines "قبل" / "بعد" / "عزّز";
3) "تجنّب هذا" on off-white with a thin clay-red border (#B3472F at 40%) and a small clay dot marker, never a red fill.
Under the blocks: a collapsed "لماذا يحدث هذا في هذا العمر؟" row, and a quiet framing note: "طرق تربوية إيجابية معروفة — وليست بديلًا عن المختص".
Strictly below the card: a calm story card with a muted badge "الحكاية جاهزة" and a sage primary button "سلّم الهاتف لطفلك", and then a quiet "بعد الحكاية" prompt card and a small status line "المتابعة بعد 7 أيام".
Forbidden: play button above the guidance card, thumbnails, related situations, "up next", ratings, view counts, medical imagery.
Navigation: the primary button opens a bottom drawer "سلّم الهاتف لطفلك؟" with "ابدأ" and "إلغاء".
Follow-up variants: story preparing (indeterminate progress, "نجهّز الحكاية، والإرشاد جاهز للقراءة"), story failed with "حاول مرة أخرى", support note card (neutral beige) with resource rows, offline cached.
```

---

## 05-kid-mode-player — Kid Mode Player (وقت الحكاية)

- Stitch workflow action: **Add screen in the same Stitch project**
- Viewport: Mobile 390 × 844 portrait (also design landscape)

```
Using the same typography, rounded storybook aesthetic and calm spacing established in Screen 1, design the locked child story player for mobile, rendered in a dimmed bedtime-safe warm-dark theme: background deep warm charcoal #1B1A17 (never pure black), right-to-left Arabic.
Centered 16:9 frame with 20px radius and a subtle border #3A362F showing a gentle hand-drawn storybook illustration in muted terracotta, sage and cream; large warm-cream (#F1EADF) Arabic captions centered along the bottom of the frame, at most about 34 characters per line.
Below the frame: one large soft sage (#8FC3AC) play/pause button (play points right) and a thin progress bar filling from the right.
Bottom left corner: a small low-contrast pill "للوالدين" in #B5AA9B with a lock icon.
Forbidden: navigation bars, menus, links, text inputs, "up next", autoplay countdown, likes, comments, shares, child's name, download, speed or picture-in-picture controls.
Follow-up variants: ended state, calm end card with a parent–child prompt and one button "انتهت الحكاية" that opens the parent gate; load-failed state with a gentle message.
```

---

## 06-one-week-checkin — One-Week Check-In (متابعة بعد أسبوع)

- Stitch workflow action: **Add screen in the same Stitch project**
- Viewport: Mobile 390 × 844

```
Using the exact same design system, color palette, typography, corner radius and navigation shell established in Screen 1, design step 1 of a three-step check-in for mobile 390 by 844, right-to-left Arabic, cream #FBF6EE.
Title "متابعة بعد أسبوع" at the right and three step dots filling from the right, first dot sage.
One off-white card with the gentle question "كيف سار الموقف هذا الأسبوع؟" and four tall tactile option cards (72px, border #8A7F6B): "كان أسهل", "تقريبًا كما هو", "كان أصعب", "لم نجرّب بعد". One is softly highlighted in sand #F1E4D0. Tapping advances automatically. A quiet "رجوع" link at the bottom right.
Forbidden: progress charts, improvement percentages, streaks, milestone badges, scores, peer comparison, video recommendations.
Follow-up variants: step 2 "ماذا استخدمت؟", step 3 "ماذا تريد بعد ذلك؟", and a result card with one supportive sentence and at most one button.
```

---

## 07-safety-and-fallback — Safety Redirect & Fallback (نحتاج أن نتوقف هنا)

- Stitch workflow action: **Add screen in the same Stitch project**
- Viewport: Mobile 390 × 844

```
Using the exact same design system, color palette, typography, corner radius and navigation shell established in Screen 1, design a calm support screen for mobile 390 by 844, right-to-left Arabic, cream #FBF6EE, a neutral reassuring tone with no red anywhere.
Title "نحتاج أن نتوقف هنا", a kind opening sentence, and one plain sentence about what this tool can and cannot help with. One off-white card with a quiet beige callout (#EFE7DA) listing support resources as clean tappable rows (label and phone or link; use clearly placeholder labels such as "خط المساعدة — رقم" since real numbers are supplied later). Below: a sand button "عدّل إجاباتي" and a quiet outline button "العودة للرئيسية".
Forbidden: red banners, risk scores, diagnostic language, guidance card, story player, the child's name.
Follow-up variant: "لا يوجد إرشاد لهذا الموقف بعد" with only the edit-answers button and no resources.
```

---

## overlay:settings-privacy — Settings & Privacy (الإعدادات والخصوصية)

- Stitch workflow action: **Add screen in the same Stitch project**
- Viewport: Mobile 390 × 844

```
Using the exact same design system, color palette, typography, corner radius and navigation shell established in Screen 1, design a side sheet opening from the left (end) edge over a softly dimmed home screen, full height on mobile, off-white #FFFDF9, right-to-left Arabic.
Title "الإعدادات والخصوصية" at the right and a close icon at the left. Grouped sections separated by sand dividers: account (email, theme segmented control "فاتح / داكن / تلقائي"); reminders (switch "تذكير المتابعة الأسبوعية", channel pills "إشعارات / بريد إلكتروني / بدون", quiet hours); children list ("ليلى · 4", "آدم · 3" with edit icons and "إضافة طفل"); data ("تصدير بياناتي" sand button, "حذف جميع البيانات" as a quiet clay-red text link); help and privacy footer with the educational note.
Forbidden: watch history, view counts, scores, streaks, upsell banners, ad toggles.
```

---

## overlay:child-editor — Child Editor (بيانات الطفل)

- Stitch workflow action: **Add screen in the same Stitch project**
- Viewport: Mobile 390 × 844

```
Using the exact same design system established in Screen 1, design a side sheet "بيانات الطفل" from the left edge, right-to-left Arabic: a first-name field (max 20 characters with counter), an age choice as three large option cards "3" "4" "5", a gender choice as two large option cards "ولد" "بنت" with the helper line "نستخدمه لصياغة الجمل فقط", a sage "حفظ" button, and for existing children a quiet clay-red "حذف الطفل" text link. Forbidden: photo, surname, date of birth, diagnosis, school, PIN.
```

---

## overlay:parent-gate — Parent Gate (للوالدين فقط)

- Stitch workflow action: **Add screen in the same Stitch project**
- Viewport: Mobile 390 × 844

```
Using the exact same design system established in Screen 1, design a centered compact modal dialog over a dimmed backdrop, off-white #FFFDF9, 24px radius, soft shadow, right-to-left Arabic. Title "للوالدين فقط", prompt "اضغط على الرقم ثلاثة وعشرين", a 2 by 3 grid of six large (min 56px) rounded sand buttons (#F1E4D0, text #4A3F33) showing Arabic number words, a quiet alternative "أو اضغط مطولًا لمدة 3 ثوانٍ" with a circular fill progress, and a subtle "إلغاء" link. Forbidden: numeric PIN pad, biometric icons, child login fields, answer hints.
Follow-up variant: three failed attempts, disabled grid with "حاول بعد 60 ثانية".
```

---

## sign-in — Sign In (تسجيل الدخول) and sign-up — Sign Up (إنشاء حساب)

- Stitch workflow action: **Add screen in the same Stitch project** (two screens)
- Viewport: Mobile 390 × 844

```
Using the exact same design system established in Screen 1, design a centered authentication screen for mobile: at the top center the wordmark "همسة" in rounded Baloo Bhaijaan 2 beside one small hand-drawn sage and terracotta motif. One off-white card titled "تسجيل الدخول" at the right with email and password fields (border #8A7F6B, 12px radius, 56px tall), a full-width sage primary button "تسجيل الدخول", a divider and a sand secondary sign-in button, and below the card a quiet link "ليس لديك حساب؟ إنشاء حساب". No banners, clutter or upsell badges.
```

```
Same design system as the sign-in screen. Title "إنشاء حساب", email and password fields, a full-width sage button "إنشاء حساب", a short reassuring privacy note in #6B6258 ("لا نطلب إلا ما يلزم، ويمكنك حذف بياناتك في أي وقت"), and the link "لديك حساب بالفعل؟ تسجيل الدخول". No onboarding wizard, no child fields, no promotional banners.
```

---

## Stage 3 checklist (what you do in Stitch)

1. Create the project and paste prompt 01; export `anchor.png`. Regenerate until the cream/sage/apricot palette and rounded Arabic type are exactly right.
2. Add each other screen with `anchor.png` attached as the image reference as a second safeguard; save as `screens/<id>.png` and `.html`.
3. Check each screen: RTL anchoring, mirrored back arrows, play icon not mirrored, tap targets 48 px+, no red fills, no thumbnails or counts, copy has none of the banned words.
4. Produce the listed follow-up variants for 04 (preparing, failed, support note), 07 and 03 (steps 2–5).
