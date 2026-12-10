// Real matn rejimi uchun matnlar bazasi.
// Matnlar lotin alifbosida (ASCII apostrof bilan) yoziladi, dastur ularni tanlangan alifboga o'giradi.
// Manba: "KA Klaviatura" — dastur uchun maxsus yozilgan ochiq matnlar (CC BY 4.0).
// Yangi matn qo'shish: shu ro'yxatga { id, title, topic, text } qo'shing. Uzunlik avtomatik hisoblanadi.

export const TEXT_SOURCE = 'KA Klaviatura matnlari (CC BY 4.0)';

export const TEXTS = [
  {
    id: 'tez-yozish',
    title: "Tez yozish ko'nikmasi",
    topic: 'Kompyuter',
    text: "Klaviaturada tez yozish bugungi kunda har bir o'quvchi va xodim uchun zarur ko'nikma. To'g'ri o'tirish, barmoqlarni asosiy qatorga qo'yish va klaviaturaga qaramasdan yozish odatini shakllantirish uchun har kuni ozgina mashq qilish kifoya. Sabr qiling: avval aniqlik, keyin tezlik keladi.",
  },
  {
    id: 'barmoqlar',
    title: "O'n barmoq usuli",
    topic: 'Kompyuter',
    text: "O'n barmoq usulida har bir barmoq o'z tugmalariga javob beradi. Ikkala qo'lning ko'rsatkich barmoqlari asosiy qatordagi ikkita maxsus tugmada turadi. Bu tugmalarda kichik do'mboqcha bor, shuning uchun ularni qaramasdan ham topish mumkin. Probel tugmasini bosh barmoq bilan bosamiz. Har bir harfni yozgandan keyin barmoq yana o'z joyiga qaytadi.",
  },
  {
    id: 'kompyuter-tarixi',
    title: 'Kompyuter qanday paydo bo\'ldi',
    topic: 'Kompyuter',
    text: "Dastlabki kompyuterlar juda katta bo'lib, butun boshli xonani egallagan. Ular faqat hisob kitob qilish uchun ishlatilgan va ular bilan bir necha mutaxassisgina ishlay olgan. Yillar o'tib kompyuterlar kichraydi, arzonlashdi va har bir uyga kirib keldi. Bugun cho'ntagimizdagi telefon o'sha katta mashinalardan minglab marta kuchliroq. Lekin kompyuter qanchalik kuchli bo'lmasin, uni boshqaradigan inson bo'lib qolaveradi. Shuning uchun kompyuter savodxonligi har bir inson uchun muhim.",
  },
  {
    id: 'xorazmiy',
    title: 'Muhammad al Xorazmiy',
    topic: 'Tarix',
    text: "Muhammad ibn Muso al Xorazmiy to'qqizinchi asrda yashagan buyuk olim. U Bag'doddagi Bayt ul Hikma ilmiy markazida ishlagan va matematika, astronomiya hamda geografiya sohalarida asarlar yozgan. Uning algebra haqidagi kitobi bu fanning nomini berdi. Algoritm so'zi esa olimning nomidan kelib chiqqan. Bugun har bir kompyuter dasturi algoritmlar asosida ishlaydi, demak, bizning zamonaviy texnologiyalarimiz ildizi ham ajdodlarimiz merosiga borib taqaladi.",
  },
  {
    id: 'ulugbek',
    title: "Mirzo Ulug'bek rasadxonasi",
    topic: 'Tarix',
    text: "Mirzo Ulug'bek Samarqandda o'n beshinchi asrda katta rasadxona qurdirgan. Bu rasadxonada olimlar yulduzlarni kuzatib, ularning o'rnini katta aniqlik bilan hisoblashgan. Ulug'bek va uning shogirdlari tuzgan yulduzlar jadvali o'z davrining eng aniq ishlaridan biri edi. Rasadxonaning qoldiqlari bugun ham Samarqandda saqlanib qolgan va unga dunyoning turli burchaklaridan sayyohlar keladi.",
  },
  {
    id: 'ibn-sino',
    title: 'Abu Ali ibn Sino',
    topic: 'Tarix',
    text: "Abu Ali ibn Sino Buxoro yaqinidagi Afshona qishlog'ida tug'ilgan. U yoshligidanoq kitob o'qishga qiziqqan va juda erta tabobat ilmini egallagan. Uning tib qonunlari nomli asari ko'p asrlar davomida Yevropa va Sharq universitetlarida asosiy darslik bo'lib xizmat qilgan. Ibn Sino faqat shifokor emas, balki faylasuf, shoir va mantiq olimi ham bo'lgan. Uning hayoti bilim olishga bo'lgan qat'iyat insonni qanday yuksaklikka olib chiqishini ko'rsatadi.",
  },
  {
    id: 'navoiy',
    title: 'Alisher Navoiy',
    topic: 'Adabiyot',
    text: "Alisher Navoiy 1441 yilda Hirot shahrida tug'ilgan. U o'zbek mumtoz adabiyotining asoschisi hisoblanadi. Navoiy turkiy tilda ham boy va go'zal asarlar yaratish mumkinligini isbotlab berdi. Uning Xamsa asari besh dostondan iborat bo'lib, ularda do'stlik, sadoqat, adolat va ilm ulug'lanadi. Navoiy ko'plab madrasa, shifoxona va kutubxonalar qurdirgan. Shuning uchun xalqimiz uni nafaqat buyuk shoir, balki saxovatli inson sifatida ham eslaydi.",
  },
  {
    id: 'ipak-yoli',
    title: "Buyuk ipak yo'li",
    topic: 'Tarix',
    text: "Buyuk ipak yo'li Xitoydan O'rta yer dengizigacha cho'zilgan savdo yo'llari tarmog'i edi. Bu yo'l orqali ipak, ziravorlar, qog'oz va boshqa mollar tashilgan. Samarqand, Buxoro va Xiva kabi shaharlar karvonlar to'xtab o'tadigan muhim markazlarga aylangan. Savdogarlar bilan birga yangi g'oyalar, kitoblar va kashfiyotlar ham bir yurtdan boshqasiga yetib borgan. Shu sababli ipak yo'li faqat savdo emas, balki madaniyatlar uchrashadigan yo'l ham bo'lgan.",
  },
  {
    id: 'samarqand',
    title: 'Samarqand',
    topic: "O'zbekiston",
    text: "Samarqand dunyodagi eng qadimiy shaharlardan biri. Uning tarixi ikki ming yildan ortiq. Registon maydonidagi uchta madrasa shaharning ramzi hisoblanadi. Kechqurun madrasalar chiroqlar bilan yoritilganda maydon yanada go'zal ko'rinadi. Shahar o'zining mazali noni bilan ham mashhur. Samarqandga kelgan mehmon albatta shu nonning ta'mini tatib ko'radi.",
  },
  {
    id: 'toshkent',
    title: 'Toshkent',
    topic: "O'zbekiston",
    text: "Toshkent O'zbekistonning poytaxti va eng katta shahri. Bu yerda millionlab odamlar yashaydi va ishlaydi. Shaharda keng ko'chalar, yashil bog'lar va zamonaviy binolar ko'p. Toshkent metrosi o'zining chiroyli bekatlari bilan mashhur, har bir bekat o'ziga xos bezatilgan. Eski shahar qismida esa qadimiy masjid va madrasalarni, gavjum Chorsu bozorini ko'rish mumkin.",
  },
  {
    id: 'orol',
    title: 'Orol dengizi',
    topic: 'Tabiat',
    text: "Orol dengizi bir paytlar dunyodagi eng katta ko'llardan biri bo'lgan. Unga Amudaryo va Sirdaryo suvlari quyilgan. O'tgan asrda daryolar suvi dalalarni sug'orish uchun ko'p ishlatila boshlangach, dengizga kam suv yetib bordi va u tez quriy boshladi. Bugun dengizning katta qismi o'rnida qumli cho'l paydo bo'lgan. Olimlar va mutaxassislar bu hududda daraxt ekib, tabiatni tiklashga harakat qilmoqda. Orol fojiasi bizga suvni tejash qanchalik muhimligini eslatib turadi.",
  },
  {
    id: 'suv',
    title: 'Suvni tejaylik',
    topic: 'Tabiat',
    text: "Suv hayot manbai. Usiz na odam, na o'simlik, na hayvon yashay oladi. Uyda tishimizni yuvayotganda jo'mrakni yopib qo'ysak, har kuni bir necha chelak suvni tejab qolamiz. Oqib turgan jo'mrakni o'z vaqtida tuzatish ham katta foyda beradi. Kichik odatlar ko'pchilik tomonidan takrorlansa, katta natija beradi.",
  },
  {
    id: 'quyosh',
    title: 'Quyosh energiyasi',
    topic: 'Texnologiya',
    text: "Quyosh har kuni Yerga juda katta miqdorda energiya yuboradi. Quyosh panellari bu nurni elektr energiyasiga aylantiradi. O'zbekistonda yil davomida quyoshli kunlar ko'p bo'lgani uchun bu energiyadan foydalanish uchun sharoit juda qulay. Bugun ko'plab uylar tomida panellar o'rnatilmoqda, katta quyosh elektr stansiyalari qurilmoqda. Quyosh energiyasi tabiatni ifloslantirmaydi va hech qachon tugamaydi.",
  },
  {
    id: 'kitob',
    title: "Kitob o'qishning foydasi",
    topic: 'Hayot',
    text: "Kitob o'qigan odamning so'z boyligi oshadi, fikrlashi kengayadi. Har kuni yigirma daqiqa kitob o'qish bir yilda o'nlab kitobni tugatish imkonini beradi. Kitob bizni boshqa zamonlarga va boshqa yurtlarga sayohatga olib chiqadi. U qahramonlar orqali bizga hayot saboqlarini o'rgatadi. Eng muhimi, kitob o'qish odati inson butun umri davomida o'rganishda davom etishiga yordam beradi.",
  },
  {
    id: 'vaqt',
    title: 'Vaqtni qadrlash',
    topic: 'Hayot',
    text: "Vaqt eng qimmatli boylik, chunki uni qaytarib bo'lmaydi. Kun boshida qiladigan ishlarni yozib olish va ularni muhimligiga qarab tartiblash vaqtni to'g'ri taqsimlashga yordam beradi. Katta ishni kichik qismlarga bo'lsak, uni boshlash osonroq bo'ladi. Telefonni chetga qo'yib, bir ishga to'liq e'tibor qaratish ham natijani tezlashtiradi.",
  },
  {
    id: 'sport',
    title: 'Sog\'lom turmush tarzi',
    topic: 'Hayot',
    text: "Sog'lom bo'lish uchun murakkab qoidalar shart emas. Har kuni ozgina yurish, yetarlicha uxlash, ko'proq suv ichish va meva sabzavotlarni ko'p iste'mol qilish kifoya. Kompyuterda uzoq ishlaydigan odam har soatda o'rnidan turib, bir necha daqiqa harakat qilgani yaxshi. Ko'zlarni dam oldirish uchun vaqti vaqti bilan uzoqqa qarash ham foydali.",
  },
  {
    id: 'ofis-qulaylik',
    title: "Kompyuter oldida to'g'ri o'tirish",
    topic: 'Kompyuter',
    text: "Kompyuter oldida to'g'ri o'tirish sog'lig'imizni asraydi. Ekran ko'zimizdan bir qo'l masofasida va ko'z balandligida yoki undan biroz pastroqda turishi kerak. Oyoqlar polga to'liq tegib turadi, bel esa stul suyanchig'iga tiraladi. Yozayotganda bilaklarni stolga qattiq bosmaslik kerak. Barmoqlar klaviatura ustida yengil turadi va tugmalarni kuch bilan emas, yengil bosadi.",
  },
  {
    id: 'internet-xavfsizlik',
    title: 'Internetda xavfsizlik',
    topic: 'Kompyuter',
    text: "Internetda ishlaganda shaxsiy ma'lumotlarimizni ehtiyot qilishimiz kerak. Har bir sayt uchun alohida va murakkab parol qo'yish yaxshi odat. Notanish odamlardan kelgan havolalarni ochishdan oldin o'ylab ko'rish lozim. Bank kartasi raqami va kodlarini hech kimga aytmaslik kerak, hatto o'zini bank xodimi deb tanishtirgan odamga ham. Telefon va kompyuterdagi dasturlarni o'z vaqtida yangilab turish ham xavfsizlikni oshiradi.",
  },
  {
    id: 'excel',
    title: 'Jadvallar bilan ishlash',
    topic: 'Kompyuter',
    text: "Elektron jadvallar ma'lumotlarni tartibli saqlash va hisob kitob qilish uchun qulay vosita. Jadvaldagi har bir katakka matn, raqam yoki formula yozish mumkin. Formulalar yordamida yuzlab qatorlardagi sonlarni bir zumda qo'shish, o'rtacha qiymatni topish yoki eng katta qiymatni aniqlash mumkin. Ofisda ishlaydigan har bir xodim uchun jadvallar bilan ishlash eng kerakli ko'nikmalardan biri.",
  },
  {
    id: 'non',
    title: "Non — rizq ro'zimiz",
    topic: 'Madaniyat',
    text: "O'zbek xonadonida non alohida hurmatga ega. Dasturxonga birinchi bo'lib non qo'yiladi va uni teskari qo'yish odobsizlik sanaladi. Non tandirda yopiladi, tandirdan endi uzilgan issiq nonning hidi butun mahallaga taraladi. Har bir viloyatning o'z noni bor. Bolalarga yoshlikdan nonni isrof qilmaslik, ushog'ini ham yerga tashlamaslik o'rgatiladi.",
  },
  {
    id: 'palov',
    title: 'Palov',
    topic: 'Madaniyat',
    text: "Palov o'zbek dasturxonining eng mashhur taomi. U guruch, go'sht, sabzi, piyoz va yog'dan tayyorlanadi. Har bir viloyatda palovning o'ziga xos tayyorlash usuli bor. To'y va bayramlarda katta qozonlarda yuzlab kishiga palov damlanadi. Palov tayyorlash san'ati xalqimizning mehmondo'stligi ramzi sifatida qadrlanadi.",
  },
  {
    id: 'bahor',
    title: 'Bahor',
    topic: 'Tabiat',
    text: "Bahor kelishi bilan tabiat uyg'onadi. Daraxtlar kurtak chiqaradi, o'rik va bodom oppoq gullarga burkanadi. Dalalarda dehqonlar ishni boshlaydi, yerni haydab, urug' ekadi. Bahorning eng katta bayrami Navro'z hisoblanadi. Bu kunda odamlar bir biri bilan yaxshi niyatlar bilan ko'rishadi, sumalak pishiriladi, qarindoshlar holidan xabar olinadi.",
  },
  {
    id: 'kuz',
    title: 'Oltin kuz',
    topic: 'Tabiat',
    text: "Kuzda daraxt barglari sarg'ayib, yerga to'kiladi. Bog'larda olma, anor, behi va uzum pishadi. Dalalarda paxta terimi boshlanadi. Havo asta sekin sovib, kunlar qisqara boradi. Kuz yil davomida qilingan mehnatning hosilini yig'ib olish fasli. Shuning uchun uni ba'zan saxovatli fasl deb ham atashadi.",
  },
  {
    id: 'dostlik',
    title: "Do'stlik",
    topic: 'Hayot',
    text: "Haqiqiy do'st qiyin paytda yoningda bo'ladi. U xatoingni yuzingga aytadi, lekin orqangdan gapirmaydi. Do'stlik vaqt va e'tibor talab qiladi: do'stingning holidan xabar olish, uning quvonchiga sherik bo'lish, muammosida yordam berish kerak. Yaxshi do'st insonni yaxshilikka chorlaydi, shuning uchun do'st tanlashda ehtiyot bo'lish zarur.",
  },
  {
    id: 'oila',
    title: 'Oila',
    topic: 'Hayot',
    text: "Oila jamiyatning asosi. Bola eng birinchi saboqlarni oilada oladi. Ota onaning bir biriga hurmati, kattalarga bo'lgan e'tibori bolaga so'zsiz o'rnak bo'ladi. Kechqurun butun oila bir dasturxon atrofida yig'ilib, kun qanday o'tganini gaplashishi oilani yanada jipslashtiradi. Bobo va buvilarning hikoyalari esa avloddan avlodga o'tadigan bebaho meros.",
  },
  {
    id: 'kasb',
    title: 'Kasb tanlash',
    topic: 'Hayot',
    text: "Kasb tanlash hayotdagi eng muhim qarorlardan biri. Yaxshi kasb insonga ham daromad, ham quvonch keltiradi. Kasb tanlashdan oldin o'zingizga savol bering: menga nima qiziq, qaysi ishni zavq bilan qila olaman, qaysi ko'nikmalarim kuchli? Bugun ko'plab kasblarda kompyuter bilan ishlash talab qilinadi, shuning uchun tez va to'g'ri yozish har qanday mutaxassisga foyda keltiradi. Eng muhimi, tanlagan sohangizda doimiy o'rganishdan to'xtamang.",
  },
  {
    id: 'oqituvchi',
    title: 'Ustoz',
    topic: 'Hayot',
    text: "Ustoz shogirdiga faqat bilim emas, balki hayot yo'lini ham ko'rsatadi. Yaxshi ustoz savol berishdan qo'rqmaslikni, xatodan saboq chiqarishni va o'z ustida ishlashni o'rgatadi. Xalqimizda ustoz otangdek ulug' degan gap bejiz aytilmagan. Ko'pchilik hayotidagi eng muhim burilishlar bir ustoz bilan uchrashuvdan boshlanganini eslaydi.",
  },
  {
    id: 'chorvoq',
    title: 'Chorvoq',
    topic: "O'zbekiston",
    text: "Chorvoq Toshkentdan uncha uzoq bo'lmagan tog'lar orasida joylashgan suv ombori. Yoz kunlari bu yerga minglab odamlar dam olish uchun keladi. Tiniq ko'k suv, atrofdagi baland tog'lar va toza havo charchoqni unuttiradi. Yaqin atrofda Chimyon va Beldersoy kabi dam olish maskanlari ham bor. Qishda esa bu tog'larda chang'i uchish mumkin.",
  },
  {
    id: 'sabr',
    title: 'Har kungi mashq',
    topic: 'Hayot',
    text: "Har qanday ko'nikma bir kunda paydo bo'lmaydi. Musiqachi har kuni cholg'u chaladi, sportchi har kuni mashq qiladi. Klaviaturada yozish ham xuddi shunday. Birinchi kunlarda barmoqlar sekin harakat qiladi, tez tez xato qilasiz. Lekin bir necha hafta muntazam mashq qilsangiz, barmoqlar tugmalar joyini o'zi eslab qoladi. Shunda siz klaviaturaga qaramasdan, fikringizni tez va to'g'ri yoza boshlaysiz. Asosiysi, har kuni ozgina bo'lsa ham mashq qilishni tashlamang.",
  },
  {
    id: 'pochta',
    title: 'Elektron xat yozish',
    topic: 'Kompyuter',
    text: "Ish yuzasidan elektron xat yozganda qisqa va aniq bo'lish kerak. Xatning mavzusi uning mazmunini bir qarashda tushuntirib berishi lozim. Xat salomlashish bilan boshlanadi, keyin asosiy fikr bir necha gapda bayon qilinadi. Oxirida rahmat aytib, ismingizni va bog'lanish uchun telefon raqamingizni yozib qo'ying. Yuborishdan oldin xatni yana bir bor o'qib chiqing: imlo xatolari va noto'g'ri qabul qiluvchi ko'p muammolarga sabab bo'ladi.",
  },
];
