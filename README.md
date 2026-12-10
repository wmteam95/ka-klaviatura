# KA Klaviatura

**O'zbek tilida tez va to'g'ri yozishni o'rgatadigan bepul Windows dasturi.** Kompyuter Akademiyasi loyihasi.

Lotin, kirill va yangi o'zbek alifbosida 10 barmoq usulini noldan o'rganing, keyin real matnlar bilan tezligingizni oshiring.

<p>
  <img src="docs/screens/03-dars-mashqi.webp" width="720" alt="Dars mashqi">
</p>
<p>
  <img src="docs/screens/01-bosh-sahifa.webp" width="355" alt="Bosh sahifa">
  <img src="docs/screens/07-statistika.webp" width="355" alt="Statistika">
  <img src="docs/screens/09-kirill-tun.webp" width="355" alt="Kirill alifbosi">
  <img src="docs/screens/10-yangi-alifbo-qogoz.webp" width="355" alt="Yangi alifbo">
</p>

## Nega aynan KA Klaviatura?

**Yangi o'zbek alifbosiga o'tishda hamma uchun foydali.** Yangi alifboda ö, ğ, ş, ç kabi harflar paydo bo'ladi va ular klaviaturada yangi joylarda turadi. Maktab o'quvchisidan tortib ofis xodimigacha hamma bu harflarni yozishni qaytadan o'rganishiga to'g'ri keladi. KA Klaviatura shu o'tishni yengillashtiradi: yangi harflar alohida darslarda o'rgatiladi, kerakli klaviaturani o'rnatish bo'yicha [qo'llanma](https://umaxmudov.uz/blog/yangi-ozbek-alifbosida-kompyuterda-qanday-yozamiz-eng-oson-yechim) ham bor.

**O'zbekcha matnlar asosida ishlaydi, shuning uchun samaraliroq.** Mashhur klaviatura trenajorlari ingliz yoki rus tilidagi matnlar bilan ishlaydi. Ularda o', g', sh, ch, q, x kabi o'zbek tiliga xos harf va birikmalar deyarli uchramaydi, barmoqlar esa boshqa tilning so'zlariga o'rganib qoladi. KA Klaviatura faqat o'zbekcha so'z, maqol va matnlardan foydalanadi. Siz har kuni ishda va o'qishda yozadigan so'zlaringizni mashq qilasiz, shuning uchun o'zbek tilida lotin, kirill va yangi alifboda yozishni boshqa dasturlarga nisbatan ancha samarali o'rganasiz.

**Bitta dasturda uchta alifbo, bepul va internetsiz.** Lotin, kirill va yangi alifbo o'rtasida bir bosishda o'tasiz, reklama yo'q, natijalar faqat sizning kompyuteringizda saqlanadi.

## ⬇️ Yuklab olish

1. **[Releases](https://github.com/wmteam95/ka-klaviatura/releases/latest)** sahifasidan `KA-Klaviatura-Setup-X.Y.Z.exe` faylini yuklab oling.
2. Faylni ishga tushiring va o'rnating.
3. Ish stolidagi **KA Klaviatura** belgisini oching.

> Windows "SmartScreen" ogohlantirish chiqarsa: **More info → Run anyway** ni bosing (dastur hozircha raqamli imzolanmagan).

**Talablar:** Windows 10/11 (64-bit). Internet shart emas — dastur to'liq oflayn ishlaydi (faqat yangilanishni tekshirish uchun internet kerak).

## Imkoniyatlar

- **3 ta alifbo** (Sozlamalar → Alifbo): o'zbek lotin, o'zbek kirill va yangi o'zbek alifbosi. Alifbo almashtirilsa, interfeys, darslar va matnlar ham shu alifboga o'tadi.
- **Darslar:** 32 dars, 5 bosqich — asosiy qatordan boshlab harflar asta-sekin qo'shiladi. Darslar tugma joylari bo'yicha tuzilgan, shuning uchun har bir alifboda o'z klaviaturasiga mos ishlaydi. O'tish sharti: aniqlik 95%.
- **Real matn:** tarix, tabiat, kompyuter va hayot haqidagi matnlar. O'z matningizni ham qo'shishingiz mumkin.
- **Moslashuvchan mashq:** dastur xatolaringizni hisoblaydi va zaif harflaringiz ko'p uchraydigan so'zlardan mashq tuzadi.
- **Ekrandagi klaviatura:** keyingi tugma va qaysi barmoq bilan bosish kerakligi ko'rsatiladi.
- **Statistika:** tezlik (belgi/daqiqa yoki so'z/daqiqa), aniqlik, tezlik o'sishi grafigi, xatolar xaritasi.
- **5 ta mavzu:** Yorug', Tun, Qog'oz, Moviy, Terminal.
- Tutuq belgilarini (`' ` ʻ ʼ ‘ ’`) teng hisoblash yoki qoidaga qat'iy rioya qilish.
- Zaxira nusxa olish / tiklash. Natijalar `%LocalAppData%\KAKlaviatura` papkasida saqlanadi va yangilanishda o'chmaydi.
- Dastur ichidan yangilash (Sozlamalar → Yangilanishlar).
- **Dastur haqida**, **Muallif** va **Boshqa loyihalar** sahifalari (kanal va botlar, saytlar, dasturlar).

## Klaviatura tillari

| Alifbo | Windows klaviaturasi |
|---|---|
| O'zbek (lotin) | English (US) — odatiy |
| O'zbek (kirill) | Uzbek (Cyrillic) |
| Yangi o'zbek alifbosi | Turkish Q — [qo'llanma](https://umaxmudov.uz/blog/yangi-ozbek-alifbosida-kompyuterda-qanday-yozamiz-eng-oson-yechim) |

Kerakli klaviatura o'rnatilmagan bo'lsa, dastur buni o'zi aniqlab, ogohlantiradi. Tilni almashtirish: **Win + Probel** yoki **Alt + Shift**.

## Matnlar

Matnlar `ui/src/texts.js` faylida lotin alifbosida saqlanadi, dastur ularni tanlangan alifboga avtomatik o'giradi. Yangi matn qo'shish uchun ro'yxatga `{ id, title, topic, text }` qo'shing. Matnlar CC BY 4.0 litsenziyasi ostida.

## Dasturchilar uchun

- `ui/` — interfeys (JavaScript, esbuild): `npm ci && npm run build`
- `src/KAKlaviatura/` — Windows qobig'i (.NET 10, WPF + WebView2)
- `installer/` — Inno Setup skripti
- `.github/workflows/build.yml` — `version.txt` o'zgartirilib `main`ga push qilinsa, yangi Release avtomatik chiqadi.

---

Muallif: **Valijon Maxmudov** · [umaxmudov.uz](https://umaxmudov.uz) · [Kompyuter Akademiyasi](https://t.me/Kompyuter_Akademiyasi)
