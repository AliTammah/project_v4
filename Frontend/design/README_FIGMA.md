# Figma Handoff (RTL - Arabic)

## 1) استيراد التوكينات (Tokens)
- افتح Figma > File > Plugins > Tokens Studio.
- من داخل Tokens Studio اختر: Import > JSON
- استورد الملف: `Frontend/design/tokens.json`
- ستجد ثيمين: Light و Dark. اجعل Light افتراضيًا.

## 2) إنشاء صفحات الملف في Figma
أنشئ الصفحات التالية:
- 01 – Auth (Login)
- 02 – Dashboard
- 03 – Components (UI Kit)
- 99 – Style Guide (Tokens)

## 3) شبكة التصميم (Layout Grid)
- Desktop Frame: 1440 × 1024
- RTL
- 12 Columns, 80 gutter, 120 margin

## 4) الخطوط
- Tajawal (400, 600, 700)
- Base Arabic direction: RTL

## 5) المكوّنات الأساسية (Shadcn-style)
- Buttons: Primary, Secondary, Ghost, Destructive
- Inputs: Default, with Icon, Error
- Cards: Base, With Header/Actions
- Table: Header/Row/Cell

## 6) تدفق Prototype
- من شاشة Login إلى Dashboard بعد الضغط على زر “تسجيل الدخول”.
- في الداشبورد: روابط إلى الوحدات (المبيعات، المشتريات، المنتجات، المصروفات، المستخدمون…)

## 7) ملاحظات
- الألوان والظلال مطابقة لـ Tailwind في `src/index.css` و `tailwind.config.ts`.
- يمكن لاحقًا إضافة بقية الشاشات بنفس النظام.