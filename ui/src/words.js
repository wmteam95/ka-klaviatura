// O'zbek tilidagi ko'p ishlatiladigan so'zlar (lotin, ASCII apostrof bilan).
// Darslar va moslashuvchan mashq shu ro'yxatdan tuziladi.
// Tartib: avval eng ko'p ishlatiladiganlari.
export const WORDS = `
va bu u bir men sen biz siz ular bilan uchun ham emas edi bor yo'q kerak mumkin har juda eng yana endi hali
katta kichik yaxshi yomon yangi eski uzun qisqa tez sekin oson qiyin issiq sovuq oq qora qizil sariq yashil ko'k
kun tun oy yil hafta soat vaqt bugun ertaga kecha ertalab kechqurun tong oqshom bahor yoz kuz qish
uy xona eshik deraza stol stul kitob daftar ruchka qalam maktab sinf dars ustoz o'quvchi talaba ota ona aka uka opa singil
bola qiz o'g'il do'st oila odam inson xalq el yurt vatan shahar qishloq ko'cha yo'l bozor do'kon bog' dala tog' daryo
suv non choy osh go'sht meva olma uzum anor qovun tarvuz sabzi piyoz kartoshka guruch un tuz shakar sut qatiq
ish mehnat ishchi kasb usta shifokor muhandis dehqon haydovchi sotuvchi oshpaz rassom shoir yozuvchi olim
ko'z qo'l oyoq bosh yuz quloq og'iz til tish soch yurak barmoq kaft tirnoq
bilim ilm fan til tarix adabiyot matematika fizika kimyo biologiya geografiya musiqa sport
kompyuter klaviatura ekran sichqoncha dastur fayl papka matn harf so'z gap belgi raqam tugma tezlik aniqlik mashq
telefon internet sayt xat xabar rasm video ovoz
yozmoq o'qimoq bilmoq ko'rmoq kelmoq ketmoq bormoq olmoq bermoq qilmoq demoq turmoq yurmoq
yoz o'qi bil ko'r kel ket bor ol ber qil de tur yur o't yot uxla ich ye kut top sot ayt so'ra
yozdi o'qidi bildi ko'rdi keldi ketdi bordi oldi berdi qildi dedi turdi yurdi o'tdi kutdi topdi aytdi
yozadi o'qiydi biladi ko'radi keladi ketadi boradi oladi beradi qiladi deydi turadi yuradi kutadi topadi
yozish o'qish bilish ko'rish kelish ketish borish olish berish qilish yurish ishlash o'rganish
ishlaydi o'rganadi yashaydi gapiradi tinglaydi o'ylaydi kuladi yig'laydi o'ynaydi quradi ochadi yopadi
ishladi o'rgandi yashadi gapirdi tingladi o'yladi kuldi o'ynadi qurdi ochdi yopdi
qanday qayerda qachon nima nega kim qaysi qancha necha nechta
bir ikki uch to'rt besh olti yetti sakkiz to'qqiz o'n yigirma o'ttiz qirq ellik oltmish yetmish sakson to'qson yuz ming
birinchi ikkinchi uchinchi oxirgi
dushanba seshanba chorshanba payshanba juma shanba yakshanba
go'zal chiroyli aqlli dono mehribon kamtar sabrli halol to'g'ri xushchaqchaq baxtli quvnoq tinch
yaqin uzoq baland past keng tor og'ir yengil toza iflos shirin achchiq nordon mazali
gul daraxt barg o't ildiz meva urug' ekin paxta bug'doy
ot it mushuk sigir qo'y echki tovuq qush baliq ari kapalak bo'ri tulki ayiq sher
osmon quyosh oy yulduz bulut yomg'ir qor shamol havo yer dengiz ko'l buloq tosh qum
ish joy pul narx savdo bank hisob reja maqsad natija yutuq g'alaba muvaffaqiyat
xursand mamnun charchagan och to'q kasal sog' sog'lom
hamma barcha ba'zi ko'p oz kam faqat doim doimo hech hamisha tez tez
ammo lekin biroq chunki agar shuning uchun balki yoki ham hamda
oldin keyin hozir avval so'ng ichida tashqarida ustida ostida yonida orqasida oldida
ma'no ma'lumot ta'lim e'tibor she'r sun'iy jur'at mas'ul san'at
o'zbek o'zbekiston toshkent samarqand buxoro xiva farg'ona andijon namangan qarshi termiz nukus navoiy jizzax guliston urganch
kitobxon kutubxona universitet institut litsey kollej bog'cha
yordam yordamchi savol javob fikr g'oya taklif
vazifa topshiriq imtihon sinov baho ball
chiziq doira burchak tomon markaz
qadam yugurish suzish o'yin musobaqa jamoa
sayohat poyezd samolyot avtobus mashina velosiped
kiyim ko'ylak shim tufli do'ppi chopon ro'mol
bayram to'y mehmon dasturxon palov somsa lag'mon manti
ona tili ota ona bobo buvi nevara qarindosh qo'shni
mehr oqibat hurmat odob axloq or nomus vijdon
kuch quvvat energiya elektr chiroq issiqlik
bo'sh band erkin ozod mustaqil
tog'lar daryolar shaharlar kitoblar bolalar odamlar do'stlar darslar so'zlar harflar
mening sening uning bizning sizning ularning
menga senga unga bizga sizga ularga
mendan sendan undan bizdan sizdan ulardan
bilan birga alohida birdan sekin asta
albatta balki ehtimol aniq rost yolg'on
salom rahmat iltimos kechirasiz xayr marhamat
ochiq yopiq bo'sh to'la yarim butun
yaxshilik ezgulik do'stlik birlik tinchlik
`.trim().split(/\s+/);

// Maqollar (xalq og'zaki ijodi)
export const PROVERBS = [
  "Bilim baxt keltirar.",
  "Ilm olish igna bilan quduq qazishdek gap.",
  "Mehnat qilsang, rohat ko'rasan.",
  "Yaxshi so'z jon ozig'i.",
  "Do'st bilan obod uying.",
  "Til qilichdan o'tkir.",
  "Sabr tagi sariq oltin.",
  "Ishlagan tishlaydi.",
  "O'qigan o'zar, o'qimagan to'zar.",
  "Vaqt oltindan qimmat.",
  "Ota rozi, xudo rozi.",
  "Ko'z qo'rqoq, qo'l botir.",
  "Daryo suvi bilan, odam aqli bilan.",
  "Kitob bilim manbai.",
  "Bir yigitga yetmish hunar oz.",
  "Hunarli kishi xor bo'lmas.",
  "Birlashgan o'zar, birlashmagan to'zar.",
  "Yetti o'lchab, bir kes.",
  "Ona yurting omon bo'lsa, rangi ro'ying somon bo'lmas.",
  "Ilmsiz bir yashar, ilmli ming yashar.",
  "Yaxshidan bog' qoladi, yomondan dog' qoladi.",
  "Har kimning o'z o'rni bor.",
  "Kuchli bittani yengar, bilimli mingni yengar.",
  "Ertangi ishni bugun qil.",
  "Tomchi tomib ko'l bo'lar.",
  "Ishonchli do'st yaqin qarindoshdan yaxshi.",
  "Shoshgan qiz erga yolchimas.",
  "Odobli bola elga manzur.",
  "Nonni ushoqlama, ushoq qilgan tushoq.",
  "Qush uyasida ko'rganini qiladi.",
];

// Raqamli gaplar
export const NUMBER_SENTENCES = [
  "Bir yilda 12 oy va 365 kun bor.",
  "Bir haftada 7 kun, bir kunda 24 soat bor.",
  "Bir soat 60 daqiqadan iborat.",
  "Sinfimizda 28 nafar o'quvchi bor.",
  "Kutubxonada 1500 dan ortiq kitob saqlanadi.",
  "Biz 3 kunda 45 sahifa o'qidik.",
  "Do'konda 2 kilogramm olma va 1 kilogramm uzum oldim.",
  "Avtobus soat 8:30 da jo'naydi.",
  "Uyimiz 5 qavatli binoning 3 qavatida joylashgan.",
  "Musobaqada 16 ta jamoa qatnashdi.",
  "Har kuni 15 daqiqa mashq qilsangiz, 30 kunda natija ko'rasiz.",
  "Telefon raqamimni yozib oling: 90 123 45 67.",
];
