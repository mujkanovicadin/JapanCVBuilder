/**
 * Landing-page copy in each language. The app behind the sign-up button is in
 * English for now, so every version says the form is filled in English.
 *
 * Markup inside strings, read by `rich()` in Landing.tsx:
 *   {履歴書}  a Japanese run, rendered as <span lang="ja"> so it gets Japanese glyphs
 *   *word*   the highlighted word (yellow marker in headings)
 *
 * Translations other than English were written without a native-speaker
 * review. Have each one checked before promoting it.
 */

export const LANGS = ["en", "vi", "ne", "th", "pt", "es", "id", "zh"] as const;
export type Lang = (typeof LANGS)[number];

export const isLang = (s: string): s is Lang => (LANGS as readonly string[]).includes(s);

/** URL path of a language's landing page. */
export const langPath = (l: Lang) => (l === "en" ? "/" : `/${l}`);

type Pair = [string, string];

export interface LandingText {
  /** Name of the language in itself, for the switcher. */
  name: string;
  /** BCP 47 tag for <html lang> and Intl. */
  htmlLang: string;
  title: string;
  description: string;
  nav: { home: string; account: string; login: string; startFree: string; open: string; language: string };
  hero: {
    h1: string;
    sub: string;
    cta: string;
    promise: string;
    pickerLabel: string;
    pickerAria: string;
    notesAria: (country: string) => string;
    sampleTag: (country: string) => string;
  };
  /** Three notes per sample person, by person id, in the order of DEMO_PEOPLE[i].notes. */
  notes: Record<"vn" | "br" | "np" | "us", [string, string, string]>;
  walk: {
    title: string;
    steps: [Pair, Pair, Pair, Pair, Pair];
    tryIt: string;
    outcomes: { graduated: string; expected: string; withdrew: string };
  };
  checks: {
    title: string;
    body: string;
    aria: string;
    head: string;
    count: (errors: number, notes: number) => string;
    fix: string;
    worth: string;
    /** Translations of the validator's English messages used by the demo. Missing ones show in English. */
    messages: Record<string, string>;
  };
  journey: { title: string; body: string; stops: [Pair, Pair, Pair, Pair] };
  countries: { title: string; body: (n: number) => string };
  privacy: { title: string; items: [Pair, Pair, Pair] };
  print: { title: string; steps: [string, string, string] };
  faq: { title: string; items: Pair[] };
  closing: { you: string; title: string; body: string };
  foot: { line: string; privacy: string; source: string };
}

/** The validator's messages for the half-finished demo copy. */
const MSG_FURIGANA = "Furigana must be written in hiragana or katakana only.";
const MSG_PHONE = "Phone number is required.";
const MSG_MOTIVATION = "The motivation / self-PR box is empty. Most employers read it closely.";

/** "from the United States", but "from Brazil". */
const theCountry = (c: string) => (/^United |Netherlands|Philippines/.test(c) ? `the ${c}` : c);

const en: LandingText = {
  name: "English",
  htmlLang: "en",
  title: "Japan CV Builder: free rirekisho (履歴書) maker in English",
  description:
    "Make a Japanese CV (rirekisho, 履歴書) in English, free. Japan CV Builder writes the Japanese recruiters expect, turns your name into katakana, checks every box and prints on A4.",
  nav: {
    home: "Japan CV Builder, home",
    account: "Account",
    login: "Log in",
    startFree: "Start free",
    open: "Open your rirekisho",
    language: "Language",
  },
  hero: {
    h1: "Your job in Japan starts with *one page*.",
    sub: "Answer in English. Japan CV Builder writes your rirekisho {(履歴書)} in the Japanese recruiters expect, checks every box and prints it on A4.",
    cta: "Start my rirekisho, free",
    promise: "Free. No sign-up needed. Works on your phone.",
    pickerLabel: "See a sample rirekisho for someone from",
    pickerAria: "Show a sample from",
    notesAria: (c) => `What the app wrote for the sample from ${theCountry(c)}`,
    sampleTag: (c) => `Sample person from ${theCountry(c)}. Not a real CV.`,
  },
  notes: {
    vn: [
      "Nguyễn Thị Mai in katakana, family name first.",
      "Schools abroad get their country in brackets.",
      "Still studying? It writes {修了見込み}, expected to finish.",
    ],
    br: [
      "Lucas Silva in katakana, ready for the residence-card check.",
      "February to December: Brazil's school year, filled in for you.",
      "Still working there? The row ends with {現在に至る}.",
    ],
    np: [
      "Ram Gurung in katakana, from the romanized spelling.",
      "Graduating next March? It writes {卒業見込み}.",
      "Part-time work is marked {アルバイト}.",
    ],
    us: [
      "Emily Johnson in katakana, family name first.",
      "Your degree is printed in Japanese: {学士（国際関係学）}.",
      "Contract ended? It picks the standard phrase for you.",
    ],
  },
  walk: {
    title: "Every box, explained in English.",
    steps: [
      [
        "*Name* {氏名・ふりがな}",
        "Type your name the way you spell it. The name helper suggests katakana for English, Vietnamese, Spanish, Portuguese, Indonesian, Nepali and more, and fills the hiragana reading. Names written in kanji stay in kanji.",
      ],
      [
        "*Date of birth* {生年月日}",
        "Pick a date. It prints in Western years or Japanese eras such as {令和} and {平成}, and adds your age as {満 ◯ 歳}.",
      ],
      ["*Photo* {写真}", "Upload any photo, then zoom and move it into the 3 by 4 cm frame Japanese employers expect."],
      [
        "*Education* {学歴}",
        "Choose what happened in English. It writes {入学}, {卒業}, {卒業見込み} or {中途退学}, adds the country for schools abroad and fills each country's usual school-year months.",
      ],
      [
        "*Work history* {職歴}",
        "Full-time, contract or part-time. Left a job? It picks the standard phrase, such as {一身上の都合により退社}. A current job ends with {現在に至る}, and the list closes with {以上}.",
      ],
    ],
    tryIt: "Try it:",
    outcomes: { graduated: "Graduated", expected: "Expected to graduate", withdrew: "Withdrew" },
  },
  checks: {
    title: "Mistakes are caught before a recruiter sees them.",
    body: "The checks panel reads your rirekisho as you type: missing boxes, furigana in the wrong script, dates that don't add up, rows too long for the form. These are real results for a half-finished copy of the sample.",
    aria: "Example checks",
    head: "Checks",
    count: (e, n) => `${e} to fix, ${n} ${n === 1 ? "note" : "notes"}`,
    fix: "Fix before printing",
    worth: "Worth a look",
    messages: {},
  },
  journey: {
    title: "From this page to your first day at work.",
    body: "Every job in Japan starts with a rirekisho. We can't promise the job, but we can make sure this part follows every rule, so you can spend your energy on the interview.",
    stops: [
      ["Today", "Write it in English. {履歴書}"],
      ["This week", "Send it with your application. {応募}"],
      ["Next", "Walk into the interview prepared. {面接}"],
      ["Then", "The job offer. {内定}"],
    ],
  },
  countries: {
    title: "Made for people from everywhere.",
    body: (n) =>
      `Hanoi, São Paulo, Pokhara, Seattle or Sarajevo: schools from ${n} countries get their Japanese name in brackets and their usual school-year months. Not listed? Type the country after the school name.`,
  },
  privacy: {
    title: "Your CV stays on your device.",
    items: [
      [
        "Where your rirekisho lives",
        "In your browser, never on a server. Export a file to move it to another computer or keep a backup.",
      ],
      ["What the account stores", "Your email address and sign-in details. Nothing from your CV."],
      [
        "How sign-in is protected",
        "Your password or Google account. Turn on two-factor sign-in if you want a code from your phone at every log-in.",
      ],
    ],
  },
  print: {
    title: "Print at home or at a convenience store.",
    steps: [
      "Save the two A4 pages as a PDF, on a laptop or a phone.",
      "Upload the PDF to netprint (7-Eleven) or network print (Lawson, FamilyMart, Ministop).",
      "Print it at the store's machine with your reservation number.",
    ],
  },
  faq: {
    title: "Questions",
    items: [
      ["Is it really free?", "Yes. Making, saving and printing your rirekisho costs nothing."],
      [
        "Do I need an account?",
        "No. Start right away and your rirekisho is saved in this browser. An account gives each person who signs in on this browser their own copy, with optional two-factor sign-in. The CV still stays on the device, so on a shared computer remove it when you finish.",
      ],
      [
        "Do companies accept a typed rirekisho?",
        "Many accept a typed rirekisho or a PDF. Check the job posting. If it asks for handwriting, use this as your draft.",
      ],
      [
        "Which template does it follow?",
        "The 2021 template from Japan's Ministry of Health, Labour and Welfare ({厚生労働省}), on two A4 pages. Gender is optional on it.",
      ],
      [
        "My name is written in kanji. Can I use it?",
        "Yes. Type the kanji directly; the name helper is for names written in the alphabet.",
      ],
    ],
  },
  closing: { you: "You?", title: "Your rirekisho could be *next*.", body: "Free, in English, and ready to print the day you apply." },
  foot: {
    line: "Japan CV Builder, the free rirekisho {(履歴書)} maker for job hunting in Japan.",
    privacy: "Privacy",
    source: "Source code",
  },
};

const vi: LandingText = {
  name: "Tiếng Việt",
  htmlLang: "vi",
  title: "Japan CV Builder: tạo rirekisho (履歴書) miễn phí",
  description:
    "Điền bằng tiếng Anh, nhận rirekisho tiếng Nhật đúng mẫu, có kiểm tra lỗi và in trên khổ A4. Miễn phí cho người nước ngoài tìm việc tại Nhật.",
  nav: {
    home: "Japan CV Builder, trang chủ",
    account: "Tài khoản",
    login: "Đăng nhập",
    startFree: "Bắt đầu miễn phí",
    open: "Mở rirekisho của bạn",
    language: "Ngôn ngữ",
  },
  hero: {
    h1: "Công việc ở Nhật bắt đầu từ *một trang giấy*.",
    sub: "Điền bằng tiếng Anh. Japan CV Builder viết rirekisho {(履歴書)} của bạn bằng thứ tiếng Nhật nhà tuyển dụng mong đợi, kiểm tra từng ô và in ra khổ A4.",
    cta: "Tạo rirekisho miễn phí",
    promise: "Miễn phí. Không cần đăng ký. Dùng được trên điện thoại.",
    pickerLabel: "Xem rirekisho mẫu của một người đến từ",
    pickerAria: "Xem mẫu của người đến từ",
    notesAria: (c) => `Những gì ứng dụng viết cho mẫu từ ${c}`,
    sampleTag: (c) => `Người mẫu đến từ ${c}. Không phải CV thật.`,
  },
  notes: {
    vn: [
      "Nguyễn Thị Mai viết bằng katakana, họ đứng trước.",
      "Trường ở nước ngoài được ghi tên nước trong ngoặc.",
      "Vẫn đang học? Ứng dụng ghi {修了見込み}, dự kiến hoàn thành.",
    ],
    br: [
      "Lucas Silva viết bằng katakana, sẵn sàng để đối chiếu với thẻ cư trú.",
      "Tháng 2 đến tháng 12: năm học của Brazil, được điền sẵn.",
      "Vẫn đang làm ở đó? Dòng này kết thúc bằng {現在に至る}.",
    ],
    np: [
      "Ram Gurung viết bằng katakana, theo cách viết Latin.",
      "Tốt nghiệp vào tháng 3 tới? Ứng dụng ghi {卒業見込み}.",
      "Công việc bán thời gian được ghi là {アルバイト}.",
    ],
    us: [
      "Emily Johnson viết bằng katakana, họ đứng trước.",
      "Bằng cấp được in bằng tiếng Nhật: {学士（国際関係学）}.",
      "Hết hợp đồng? Ứng dụng chọn cụm từ chuẩn cho bạn.",
    ],
  },
  walk: {
    title: "Từng ô đều được giải thích bằng tiếng Anh.",
    steps: [
      [
        "*Họ tên* {氏名・ふりがな}",
        "Gõ tên theo cách bạn vẫn viết. Công cụ hỗ trợ tên gợi ý katakana cho tên tiếng Anh, tiếng Việt, Tây Ban Nha, Bồ Đào Nha, Indonesia, Nepal và nhiều ngôn ngữ khác, rồi điền cách đọc hiragana. Tên viết bằng kanji thì giữ nguyên kanji.",
      ],
      [
        "*Ngày sinh* {生年月日}",
        "Chọn ngày. Ứng dụng in theo năm dương lịch hoặc niên hiệu Nhật như {令和} và {平成}, và thêm tuổi dạng {満 ◯ 歳}.",
      ],
      ["*Ảnh* {写真}", "Tải lên bất kỳ ảnh nào, rồi phóng to và di chuyển vào khung 3 x 4 cm mà nhà tuyển dụng Nhật mong đợi."],
      [
        "*Học vấn* {学歴}",
        "Chọn điều đã xảy ra bằng tiếng Anh. Ứng dụng ghi {入学}, {卒業}, {卒業見込み} hoặc {中途退学}, thêm tên nước cho trường ở nước ngoài và điền tháng bắt đầu, kết thúc năm học thông thường của từng nước.",
      ],
      [
        "*Kinh nghiệm làm việc* {職歴}",
        "Toàn thời gian, hợp đồng hay bán thời gian. Đã nghỉ việc? Ứng dụng chọn cụm từ chuẩn như {一身上の都合により退社}. Công việc hiện tại kết thúc bằng {現在に至る}, và danh sách khép lại bằng {以上}.",
      ],
    ],
    tryIt: "Thử xem:",
    outcomes: { graduated: "Đã tốt nghiệp", expected: "Dự kiến tốt nghiệp", withdrew: "Bỏ học giữa chừng" },
  },
  checks: {
    title: "Lỗi được phát hiện trước khi nhà tuyển dụng nhìn thấy.",
    body: "Bảng kiểm tra đọc rirekisho trong lúc bạn gõ: ô còn trống, furigana sai kiểu chữ, ngày tháng không khớp, dòng quá dài so với mẫu. Đây là kết quả thật cho một bản điền dở của mẫu.",
    aria: "Ví dụ kiểm tra",
    head: "Kiểm tra",
    count: (e, n) => `${e} lỗi cần sửa, ${n} ghi chú`,
    fix: "Sửa trước khi in",
    worth: "Nên xem lại",
    messages: {
      [MSG_FURIGANA]: "Furigana chỉ được viết bằng hiragana hoặc katakana.",
      [MSG_PHONE]: "Cần có số điện thoại.",
      [MSG_MOTIVATION]: "Ô động lực / tự giới thiệu đang trống. Hầu hết nhà tuyển dụng đọc kỹ phần này.",
    },
  },
  journey: {
    title: "Từ trang giấy này đến ngày đầu đi làm.",
    body: "Mọi công việc ở Nhật đều bắt đầu bằng một bản rirekisho. Chúng tôi không thể hứa hẹn công việc, nhưng có thể đảm bảo phần này đúng mọi quy tắc, để bạn dồn sức cho buổi phỏng vấn.",
    stops: [
      ["Hôm nay", "Viết bằng tiếng Anh. {履歴書}"],
      ["Tuần này", "Gửi kèm hồ sơ ứng tuyển. {応募}"],
      ["Tiếp theo", "Bước vào buổi phỏng vấn với sự chuẩn bị. {面接}"],
      ["Rồi thì", "Lời mời làm việc. {内定}"],
    ],
  },
  countries: {
    title: "Dành cho mọi người, từ khắp nơi.",
    body: (n) =>
      `Hà Nội, São Paulo, Pokhara, Seattle hay Sarajevo: trường ở ${n} quốc gia được ghi tên nước bằng tiếng Nhật trong ngoặc và tháng của năm học thông thường. Nước bạn chưa có? Gõ tên nước sau tên trường.`,
  },
  privacy: {
    title: "CV của bạn ở lại trên thiết bị của bạn.",
    items: [
      [
        "Rirekisho được lưu ở đâu",
        "Trong trình duyệt của bạn, không bao giờ trên máy chủ. Xuất ra tệp để chuyển sang máy khác hoặc giữ bản sao lưu.",
      ],
      ["Tài khoản lưu gì", "Địa chỉ email và thông tin đăng nhập. Không có gì từ CV của bạn."],
      [
        "Đăng nhập được bảo vệ thế nào",
        "Mật khẩu hoặc tài khoản Google. Nếu muốn, bạn có thể bật đăng nhập hai lớp để nhập mã từ điện thoại mỗi lần đăng nhập.",
      ],
    ],
  },
  print: {
    title: "In ở nhà hoặc ở cửa hàng tiện lợi.",
    steps: [
      "Lưu hai trang A4 thành PDF, trên máy tính hoặc điện thoại.",
      "Tải PDF lên netprint (7-Eleven) hoặc network print (Lawson, FamilyMart, Ministop).",
      "In tại máy của cửa hàng bằng mã đặt in của bạn.",
    ],
  },
  faq: {
    title: "Câu hỏi thường gặp",
    items: [
      ["Có thật sự miễn phí không?", "Có. Tạo, lưu và in rirekisho đều không mất phí."],
      [
        "Tôi có cần tài khoản không?",
        "Không. Bạn có thể bắt đầu ngay, rirekisho được lưu trong trình duyệt này. Tài khoản giúp mỗi người đăng nhập trên trình duyệt này có bản riêng, kèm tùy chọn đăng nhập hai lớp. CV vẫn nằm trên thiết bị, nên trên máy dùng chung, hãy xóa nó khi dùng xong.",
      ],
      [
        "Công ty có nhận rirekisho đánh máy không?",
        "Nhiều công ty nhận rirekisho đánh máy hoặc PDF. Hãy xem tin tuyển dụng. Nếu họ yêu cầu viết tay, dùng bản này làm bản nháp.",
      ],
      [
        "Ứng dụng theo mẫu nào?",
        "Mẫu năm 2021 của Bộ Y tế, Lao động và Phúc lợi Nhật Bản ({厚生労働省}), gồm hai trang A4. Mục giới tính là không bắt buộc.",
      ],
      [
        "Tên tôi viết bằng kanji. Có dùng được không?",
        "Được. Gõ trực tiếp kanji; công cụ hỗ trợ tên dành cho tên viết bằng chữ Latin.",
      ],
    ],
  },
  closing: {
    you: "Bạn?",
    title: "Rirekisho tiếp theo có thể là *của bạn*.",
    body: "Miễn phí, điền bằng tiếng Anh, sẵn sàng để in ngay ngày bạn nộp đơn.",
  },
  foot: {
    line: "Japan CV Builder, công cụ tạo rirekisho {(履歴書)} miễn phí để tìm việc tại Nhật.",
    privacy: "Quyền riêng tư",
    source: "Mã nguồn",
  },
};

const ne: LandingText = {
  name: "नेपाली",
  htmlLang: "ne",
  title: "Japan CV Builder: निःशुल्क rirekisho (履歴書) बनाउने",
  description:
    "अंग्रेजीमा भर्नुहोस्, जापानी ढाँचामा rirekisho पाउनुहोस्, गल्ती जाँचसहित A4 मा प्रिन्ट गर्नुहोस्। जापानमा काम खोज्ने विदेशीहरूका लागि निःशुल्क।",
  nav: {
    home: "Japan CV Builder, गृहपृष्ठ",
    account: "खाता",
    login: "लग इन",
    startFree: "निःशुल्क सुरु गर्नुहोस्",
    open: "आफ्नो rirekisho खोल्नुहोस्",
    language: "भाषा",
  },
  hero: {
    h1: "जापानमा तपाईंको जागिर *एउटा पानाबाट* सुरु हुन्छ।",
    sub: "अंग्रेजीमा जवाफ दिनुहोस्। Japan CV Builder ले तपाईंको rirekisho {(履歴書)} भर्ती गर्नेहरूले अपेक्षा गर्ने जापानी भाषामा लेख्छ, हरेक कोठा जाँच्छ र A4 मा प्रिन्ट गर्छ।",
    cta: "मेरो rirekisho निःशुल्क सुरु गर्नुहोस्",
    promise: "निःशुल्क। दर्ता गर्नु पर्दैन। फोनमा पनि चल्छ।",
    pickerLabel: "यी देशका व्यक्तिको नमुना rirekisho हेर्नुहोस्:",
    pickerAria: "नमुना देखाउनुहोस्",
    notesAria: (c) => `${c} बाट आएको नमुनाका लागि एपले लेखेका कुरा`,
    sampleTag: (c) => `${c} बाट आएको नमुना व्यक्ति। वास्तविक CV होइन।`,
  },
  notes: {
    vn: [
      "Nguyễn Thị Mai काताकानामा, थर पहिले।",
      "विदेशका विद्यालयको देशको नाम कोष्ठमा लेखिन्छ।",
      "अझै पढ्दै हुनुहुन्छ? एपले {修了見込み} (पूरा हुने अपेक्षित) लेख्छ।",
    ],
    br: [
      "Lucas Silva काताकानामा, निवास कार्डसँग मिलाउन तयार।",
      "फेब्रुअरीदेखि डिसेम्बर: ब्राजिलको शैक्षिक वर्ष, आफैं भरिन्छ।",
      "अझै त्यहीँ काम गर्दै हुनुहुन्छ? पङ्क्ति {現在に至る} मा टुङ्गिन्छ।",
    ],
    np: [
      "Ram Gurung काताकानामा, रोमन हिज्जेबाट।",
      "आउँदो मार्चमा स्नातक हुँदै? एपले {卒業見込み} लेख्छ।",
      "पार्ट-टाइम कामलाई {アルバイト} भनेर लेखिन्छ।",
    ],
    us: [
      "Emily Johnson काताकानामा, थर पहिले।",
      "तपाईंको डिग्री जापानीमा छापिन्छ: {学士（国際関係学）}।",
      "करार सकियो? एपले मानक वाक्यांश आफैं छान्छ।",
    ],
  },
  walk: {
    title: "हरेक कोठा, अंग्रेजीमा बुझाइएको।",
    steps: [
      [
        "*नाम* {氏名・ふりがな}",
        "आफ्नो नाम जसरी लेख्नुहुन्छ त्यसरी नै टाइप गर्नुहोस्। नाम सहायकले अंग्रेजी, भियतनामी, स्पेनिस, पोर्चुगिज, इन्डोनेसियाली, नेपाली र अन्य नामका लागि काताकाना सुझाउँछ र हिरागाना उच्चारण भर्छ। कान्जीमा लेखिएका नाम कान्जीमै रहन्छन्।",
      ],
      [
        "*जन्म मिति* {生年月日}",
        "मिति छान्नुहोस्। यो पश्चिमी वर्ष वा {令和} र {平成} जस्ता जापानी युगमा छापिन्छ, र तपाईंको उमेर {満 ◯ 歳} को रूपमा थप्छ।",
      ],
      [
        "*फोटो* {写真}",
        "कुनै पनि फोटो अपलोड गर्नुहोस्, अनि जापानी रोजगारदाताले अपेक्षा गर्ने 3 x 4 से.मी. को फ्रेममा जुम गरेर मिलाउनुहोस्।",
      ],
      [
        "*शिक्षा* {学歴}",
        "के भयो अंग्रेजीमा छान्नुहोस्। एपले {入学}, {卒業}, {卒業見込み} वा {中途退学} लेख्छ, विदेशी विद्यालयमा देशको नाम थप्छ र हरेक देशको सामान्य शैक्षिक वर्षका महिना भर्छ।",
      ],
      [
        "*कामको अनुभव* {職歴}",
        "पूर्णकालीन, करार वा पार्ट-टाइम। जागिर छोड्नुभयो? एपले {一身上の都合により退社} जस्तो मानक वाक्यांश छान्छ। हालको जागिर {現在に至る} मा टुङ्गिन्छ, र सूची {以上} ले बन्द हुन्छ।",
      ],
    ],
    tryIt: "प्रयास गर्नुहोस्:",
    outcomes: { graduated: "स्नातक भएको", expected: "स्नातक हुने अपेक्षित", withdrew: "बीचमै छोडेको" },
  },
  checks: {
    title: "भर्ती गर्नेले देख्नुअघि नै गल्ती समातिन्छ।",
    body: "जाँच प्यानलले तपाईं टाइप गर्दै गर्दा rirekisho पढ्छ: खाली कोठा, गलत लिपिमा फुरिगाना, नमिल्ने मितिहरू, फारमका लागि धेरै लामा पङ्क्ति। यी नमुनाको आधा भरिएको प्रतिको वास्तविक नतिजा हुन्।",
    aria: "जाँचको उदाहरण",
    head: "जाँच",
    count: (e, n) => `${e} सच्याउनुपर्ने, ${n} टिप्पणी`,
    fix: "प्रिन्टअघि सच्याउनुहोस्",
    worth: "एकपटक हेर्नुहोस्",
    messages: {
      [MSG_FURIGANA]: "फुरिगाना हिरागाना वा काताकानामा मात्र लेख्नुपर्छ।",
      [MSG_PHONE]: "फोन नम्बर आवश्यक छ।",
      [MSG_MOTIVATION]: "प्रेरणा / आत्म-परिचयको कोठा खाली छ। धेरैजसो रोजगारदाताले यसलाई ध्यान दिएर पढ्छन्।",
    },
  },
  journey: {
    title: "यो पानादेखि कामको पहिलो दिनसम्म।",
    body: "जापानमा हरेक जागिर rirekisho बाट सुरु हुन्छ। हामी जागिरको वाचा गर्न सक्दैनौं, तर यो भाग हरेक नियम पालना गर्छ भन्ने सुनिश्चित गर्न सक्छौं, ताकि तपाईं आफ्नो शक्ति अन्तर्वार्तामा लगाउन सक्नुहोस्।",
    stops: [
      ["आज", "अंग्रेजीमा लेख्नुहोस्। {履歴書}"],
      ["यो हप्ता", "आवेदनसँगै पठाउनुहोस्। {応募}"],
      ["त्यसपछि", "तयारीसाथ अन्तर्वार्तामा जानुहोस्। {面接}"],
      ["अनि", "जागिरको प्रस्ताव। {内定}"],
    ],
  },
  countries: {
    title: "जहाँबाट आए पनि, सबैका लागि।",
    body: (n) =>
      `हनोई, साओ पाउलो, पोखरा, सियाटल वा साराएभो: ${n} देशका विद्यालयको जापानी नाम कोष्ठमा र सामान्य शैक्षिक वर्षका महिना आफैं आउँछन्। तपाईंको देश सूचीमा छैन? विद्यालयको नामपछि देशको नाम टाइप गर्नुहोस्।`,
  },
  privacy: {
    title: "तपाईंको CV तपाईंकै उपकरणमा रहन्छ।",
    items: [
      [
        "rirekisho कहाँ रहन्छ",
        "तपाईंको ब्राउजरमा, कहिल्यै सर्भरमा होइन। अर्को कम्प्युटरमा सार्न वा ब्याकअप राख्न फाइल निर्यात गर्नुहोस्।",
      ],
      ["खाताले के राख्छ", "तपाईंको इमेल ठेगाना र साइन-इन विवरण। CV बाट केही पनि होइन।"],
      [
        "साइन-इन कसरी सुरक्षित छ",
        "तपाईंको पासवर्ड वा Google खाता। चाहनुहुन्छ भने दुई-चरणको साइन-इन खोल्नुहोस्, अनि हरेक लग इनमा फोनको कोड चाहिन्छ।",
      ],
    ],
  },
  print: {
    title: "घरमै वा कन्भिनियन्स स्टोरमा प्रिन्ट गर्नुहोस्।",
    steps: [
      "दुई A4 पानालाई ल्यापटप वा फोनमा PDF को रूपमा सेभ गर्नुहोस्।",
      "PDF लाई netprint (7-Eleven) वा network print (Lawson, FamilyMart, Ministop) मा अपलोड गर्नुहोस्।",
      "आफ्नो रिजर्भेसन नम्बर प्रयोग गरेर स्टोरको मेसिनमा प्रिन्ट गर्नुहोस्।",
    ],
  },
  faq: {
    title: "प्रश्नहरू",
    items: [
      ["साँच्चै निःशुल्क हो?", "हो। rirekisho बनाउन, सेभ गर्न र प्रिन्ट गर्न कुनै शुल्क लाग्दैन।"],
      [
        "मलाई खाता चाहिन्छ?",
        "चाहिँदैन। तुरुन्तै सुरु गर्नुहोस्, तपाईंको rirekisho यही ब्राउजरमा सेभ हुन्छ। खाताले यस ब्राउजरमा साइन इन गर्ने हरेक व्यक्तिलाई छुट्टै प्रति दिन्छ, साथै ऐच्छिक दुई-चरणको साइन-इन। CV उपकरणमै रहन्छ, त्यसैले साझा कम्प्युटरमा काम सकेपछि यसलाई हटाउनुहोस्।",
      ],
      [
        "के कम्पनीहरूले टाइप गरिएको rirekisho स्वीकार्छन्?",
        "धेरैले टाइप गरिएको rirekisho वा PDF स्वीकार्छन्। जागिरको विज्ञापन हेर्नुहोस्। हातले लेख्न भनिएको छ भने यसलाई मस्यौदाको रूपमा प्रयोग गर्नुहोस्।",
      ],
      [
        "यसले कुन ढाँचा पछ्याउँछ?",
        "जापानको स्वास्थ्य, श्रम तथा कल्याण मन्त्रालय ({厚生労働省}) को 2021 को ढाँचा, दुई A4 पानामा। यसमा लिङ्ग ऐच्छिक छ।",
      ],
      [
        "मेरो नाम कान्जीमा लेखिन्छ। प्रयोग गर्न मिल्छ?",
        "मिल्छ। कान्जी सिधै टाइप गर्नुहोस्; नाम सहायक रोमन अक्षरमा लेखिएका नामका लागि हो।",
      ],
    ],
  },
  closing: {
    you: "तपाईं?",
    title: "अर्को rirekisho *तपाईंको* हुन सक्छ।",
    body: "निःशुल्क, अंग्रेजीमा, र आवेदन दिने दिन नै प्रिन्ट गर्न तयार।",
  },
  foot: {
    line: "Japan CV Builder, जापानमा काम खोज्नका लागि निःशुल्क rirekisho {(履歴書)} बनाउने उपकरण।",
    privacy: "गोपनीयता",
    source: "स्रोत कोड",
  },
};

const th: LandingText = {
  name: "ไทย",
  htmlLang: "th",
  title: "Japan CV Builder: สร้าง rirekisho (履歴書) ฟรี",
  description:
    "กรอกเป็นภาษาอังกฤษ ได้ rirekisho ภาษาญี่ปุ่นตามแบบฟอร์มมาตรฐาน ตรวจทุกช่อง และพิมพ์บน A4 ได้ทันที ฟรีสำหรับชาวต่างชาติที่หางานในญี่ปุ่น",
  nav: {
    home: "Japan CV Builder หน้าแรก",
    account: "บัญชี",
    login: "เข้าสู่ระบบ",
    startFree: "เริ่มฟรี",
    open: "เปิด rirekisho ของคุณ",
    language: "ภาษา",
  },
  hero: {
    h1: "งานของคุณในญี่ปุ่นเริ่มต้นจาก*กระดาษแผ่นเดียว*",
    sub: "ตอบเป็นภาษาอังกฤษ แล้ว Japan CV Builder จะเขียน rirekisho {(履歴書)} เป็นภาษาญี่ปุ่นแบบที่ฝ่ายสรรหาคาดหวัง ตรวจทุกช่อง และพิมพ์บนกระดาษ A4",
    cta: "เริ่มทำ rirekisho ฟรี",
    promise: "ฟรี ไม่ต้องสมัครสมาชิก ใช้บนมือถือได้",
    pickerLabel: "ดูตัวอย่าง rirekisho ของคนจาก",
    pickerAria: "แสดงตัวอย่างจาก",
    notesAria: (c) => `สิ่งที่แอปเขียนให้ตัวอย่างจาก${c}`,
    sampleTag: (c) => `บุคคลตัวอย่างจาก${c} ไม่ใช่ CV จริง`,
  },
  notes: {
    vn: [
      "Nguyễn Thị Mai เป็นคาตากานะ นามสกุลขึ้นก่อน",
      "โรงเรียนในต่างประเทศจะมีชื่อประเทศในวงเล็บ",
      "ยังเรียนอยู่? แอปจะเขียน {修了見込み} คือคาดว่าจะสำเร็จการศึกษา",
    ],
    br: [
      "Lucas Silva เป็นคาตากานะ พร้อมสำหรับการตรวจกับบัตรผู้พำนัก",
      "กุมภาพันธ์ถึงธันวาคม: ปีการศึกษาของบราซิล กรอกให้อัตโนมัติ",
      "ยังทำงานที่นั่นอยู่? บรรทัดจะลงท้ายด้วย {現在に至る}",
    ],
    np: [
      "Ram Gurung เป็นคาตากานะ จากการสะกดด้วยอักษรโรมัน",
      "จะจบเดือนมีนาคมปีหน้า? แอปจะเขียน {卒業見込み}",
      "งานพาร์ทไทม์จะระบุว่า {アルバイト}",
    ],
    us: [
      "Emily Johnson เป็นคาตากานะ นามสกุลขึ้นก่อน",
      "ปริญญาของคุณพิมพ์เป็นภาษาญี่ปุ่น: {学士（国際関係学）}",
      "หมดสัญญาแล้ว? แอปเลือกวลีมาตรฐานให้",
    ],
  },
  walk: {
    title: "ทุกช่องอธิบายเป็นภาษาอังกฤษ",
    steps: [
      [
        "*ชื่อ* {氏名・ふりがな}",
        "พิมพ์ชื่อตามที่คุณสะกด ตัวช่วยชื่อจะแนะนำคาตากานะสำหรับชื่อภาษาอังกฤษ เวียดนาม สเปน โปรตุเกส อินโดนีเซีย เนปาล และอื่น ๆ พร้อมกรอกคำอ่านฮิรางานะ ชื่อที่เขียนด้วยคันจิจะคงเป็นคันจิ",
      ],
      [
        "*วันเกิด* {生年月日}",
        "เลือกวันที่ พิมพ์เป็นปีคริสต์ศักราชหรือศักราชญี่ปุ่น เช่น {令和} และ {平成} พร้อมเติมอายุเป็น {満 ◯ 歳}",
      ],
      ["*รูปถ่าย* {写真}", "อัปโหลดรูปใดก็ได้ แล้วซูมและเลื่อนให้พอดีกรอบ 3 x 4 ซม. ที่นายจ้างญี่ปุ่นคาดหวัง"],
      [
        "*ประวัติการศึกษา* {学歴}",
        "เลือกสิ่งที่เกิดขึ้นเป็นภาษาอังกฤษ แอปจะเขียน {入学} {卒業} {卒業見込み} หรือ {中途退学} เติมชื่อประเทศให้โรงเรียนในต่างประเทศ และกรอกเดือนเปิดและปิดปีการศึกษาตามปกติของแต่ละประเทศ",
      ],
      [
        "*ประวัติการทำงาน* {職歴}",
        "งานประจำ งานสัญญาจ้าง หรืองานพาร์ทไทม์ ลาออกแล้ว? แอปเลือกวลีมาตรฐาน เช่น {一身上の都合により退社} งานปัจจุบันลงท้ายด้วย {現在に至る} และรายการปิดด้วย {以上}",
      ],
    ],
    tryIt: "ลองดู:",
    outcomes: { graduated: "สำเร็จการศึกษา", expected: "คาดว่าจะสำเร็จการศึกษา", withdrew: "ออกกลางคัน" },
  },
  checks: {
    title: "ข้อผิดพลาดถูกจับได้ก่อนที่ฝ่ายสรรหาจะเห็น",
    body: "แผงตรวจสอบอ่าน rirekisho ขณะที่คุณพิมพ์: ช่องที่ยังว่าง ฟุริงานะที่ใช้ตัวอักษรผิด วันที่ที่ไม่สอดคล้องกัน บรรทัดที่ยาวเกินแบบฟอร์ม นี่คือผลจริงจากสำเนาตัวอย่างที่กรอกไว้ครึ่งเดียว",
    aria: "ตัวอย่างการตรวจ",
    head: "การตรวจ",
    count: (e, n) => `ต้องแก้ ${e} รายการ หมายเหตุ ${n} รายการ`,
    fix: "แก้ก่อนพิมพ์",
    worth: "ควรดูอีกครั้ง",
    messages: {
      [MSG_FURIGANA]: "ฟุริงานะต้องเขียนด้วยฮิรางานะหรือคาตากานะเท่านั้น",
      [MSG_PHONE]: "ต้องกรอกหมายเลขโทรศัพท์",
      [MSG_MOTIVATION]: "ช่องแรงจูงใจ / แนะนำตัวยังว่าง นายจ้างส่วนใหญ่อ่านส่วนนี้อย่างละเอียด",
    },
  },
  journey: {
    title: "จากกระดาษแผ่นนี้ สู่วันแรกของการทำงาน",
    body: "งานทุกงานในญี่ปุ่นเริ่มต้นจาก rirekisho เราสัญญาเรื่องงานไม่ได้ แต่ทำให้ส่วนนี้ถูกต้องตามทุกกฎได้ คุณจะได้ทุ่มเทพลังให้กับการสัมภาษณ์",
    stops: [
      ["วันนี้", "เขียนเป็นภาษาอังกฤษ {履歴書}"],
      ["สัปดาห์นี้", "ส่งไปพร้อมใบสมัคร {応募}"],
      ["ต่อไป", "เข้าสัมภาษณ์อย่างพร้อม {面接}"],
      ["แล้วก็", "ได้รับข้อเสนองาน {内定}"],
    ],
  },
  countries: {
    title: "สร้างมาเพื่อคนจากทุกที่",
    body: (n) =>
      `ฮานอย เซาเปาลู โปขรา ซีแอตเทิล หรือซาราเยโว: โรงเรียนจาก ${n} ประเทศจะได้ชื่อประเทศภาษาญี่ปุ่นในวงเล็บ และเดือนของปีการศึกษาตามปกติ ไม่มีประเทศของคุณ? พิมพ์ชื่อประเทศต่อท้ายชื่อโรงเรียน`,
  },
  privacy: {
    title: "CV ของคุณอยู่บนอุปกรณ์ของคุณ",
    items: [
      [
        "rirekisho เก็บไว้ที่ไหน",
        "ในเบราว์เซอร์ของคุณ ไม่เคยอยู่บนเซิร์ฟเวอร์ ส่งออกเป็นไฟล์เพื่อย้ายไปคอมพิวเตอร์เครื่องอื่นหรือเก็บสำรองไว้",
      ],
      ["บัญชีเก็บอะไรบ้าง", "อีเมลและข้อมูลการเข้าสู่ระบบ ไม่มีข้อมูลใดจาก CV ของคุณ"],
      [
        "การเข้าสู่ระบบปลอดภัยอย่างไร",
        "รหัสผ่านหรือบัญชี Google ของคุณ หากต้องการ เปิดการเข้าสู่ระบบสองขั้นตอนเพื่อใช้รหัสจากมือถือทุกครั้งที่เข้าสู่ระบบ",
      ],
    ],
  },
  print: {
    title: "พิมพ์ที่บ้านหรือที่ร้านสะดวกซื้อ",
    steps: [
      "บันทึกกระดาษ A4 สองหน้าเป็น PDF บนแล็ปท็อปหรือมือถือ",
      "อัปโหลด PDF ไปที่ netprint (7-Eleven) หรือ network print (Lawson, FamilyMart, Ministop)",
      "พิมพ์ที่เครื่องในร้านด้วยหมายเลขจองของคุณ",
    ],
  },
  faq: {
    title: "คำถาม",
    items: [
      ["ฟรีจริงไหม", "จริง สร้าง บันทึก และพิมพ์ rirekisho ไม่มีค่าใช้จ่าย"],
      [
        "ต้องมีบัญชีไหม",
        "ไม่ต้อง เริ่มได้ทันที rirekisho จะถูกบันทึกในเบราว์เซอร์นี้ บัญชีช่วยให้แต่ละคนที่เข้าสู่ระบบในเบราว์เซอร์นี้มีสำเนาของตัวเอง พร้อมตัวเลือกการเข้าสู่ระบบสองขั้นตอน แต่ CV ยังอยู่บนอุปกรณ์ ถ้าใช้คอมพิวเตอร์ร่วมกัน ให้ลบออกเมื่อใช้เสร็จ",
      ],
      [
        "บริษัทรับ rirekisho ที่พิมพ์ด้วยคอมพิวเตอร์ไหม",
        "หลายบริษัทรับ rirekisho ที่พิมพ์ด้วยคอมพิวเตอร์หรือไฟล์ PDF ดูในประกาศรับสมัครงาน ถ้าต้องการให้เขียนด้วยลายมือ ใช้ฉบับนี้เป็นร่าง",
      ],
      [
        "ใช้แบบฟอร์มไหน",
        "แบบฟอร์มปี 2021 ของกระทรวงสาธารณสุข แรงงาน และสวัสดิการของญี่ปุ่น ({厚生労働省}) บนกระดาษ A4 สองหน้า ช่องเพศไม่บังคับ",
      ],
      [
        "ชื่อของฉันเขียนด้วยคันจิ ใช้ได้ไหม",
        "ได้ พิมพ์คันจิได้เลย ตัวช่วยชื่อมีไว้สำหรับชื่อที่เขียนด้วยอักษรโรมัน",
      ],
    ],
  },
  closing: {
    you: "คุณ?",
    title: "rirekisho ถัดไปอาจเป็น*ของคุณ*",
    body: "ฟรี กรอกเป็นภาษาอังกฤษ และพร้อมพิมพ์ในวันที่คุณสมัคร",
  },
  foot: {
    line: "Japan CV Builder เครื่องมือสร้าง rirekisho {(履歴書)} ฟรีสำหรับหางานในญี่ปุ่น",
    privacy: "ความเป็นส่วนตัว",
    source: "ซอร์สโค้ด",
  },
};

const pt: LandingText = {
  name: "Português",
  htmlLang: "pt-BR",
  title: "Japan CV Builder: rirekisho (履歴書) grátis, o currículo japonês",
  description:
    "Preencha em inglês e receba seu rirekisho em japonês no modelo oficial, com verificação de erros e pronto para imprimir em A4. Grátis para estrangeiros que procuram emprego no Japão.",
  nav: {
    home: "Japan CV Builder, início",
    account: "Conta",
    login: "Entrar",
    startFree: "Começar grátis",
    open: "Abrir seu rirekisho",
    language: "Idioma",
  },
  hero: {
    h1: "Seu emprego no Japão começa com *uma página*.",
    sub: "Responda em inglês. O Japan CV Builder escreve seu rirekisho {(履歴書)} no japonês que os recrutadores esperam, confere cada campo e imprime em A4.",
    cta: "Criar meu rirekisho grátis",
    promise: "Grátis. Sem cadastro. Funciona no celular.",
    pickerLabel: "Veja um rirekisho de exemplo de alguém de",
    pickerAria: "Mostrar um exemplo de",
    notesAria: (c) => `O que o app escreveu no exemplo (${c})`,
    sampleTag: (c) => `Pessoa fictícia de exemplo (${c}). Não é um CV real.`,
  },
  notes: {
    vn: [
      "Nguyễn Thị Mai em katakana, sobrenome primeiro.",
      "Escolas no exterior ganham o país entre parênteses.",
      "Ainda estudando? Ele escreve {修了見込み}, conclusão prevista.",
    ],
    br: [
      "Lucas Silva em katakana, pronto para conferir com o cartão de residente.",
      "De fevereiro a dezembro: o ano letivo do Brasil, preenchido para você.",
      "Ainda trabalha lá? A linha termina com {現在に至る}.",
    ],
    np: [
      "Ram Gurung em katakana, a partir da grafia romanizada.",
      "Vai se formar em março? Ele escreve {卒業見込み}.",
      "Trabalho de meio período aparece como {アルバイト}.",
    ],
    us: [
      "Emily Johnson em katakana, sobrenome primeiro.",
      "Seu diploma sai em japonês: {学士（国際関係学）}.",
      "O contrato terminou? Ele escolhe a frase padrão para você.",
    ],
  },
  walk: {
    title: "Cada campo, explicado em inglês.",
    steps: [
      [
        "*Nome* {氏名・ふりがな}",
        "Digite seu nome como você escreve. O assistente de nomes sugere katakana para nomes em inglês, vietnamita, espanhol, português, indonésio, nepalês e outros, e preenche a leitura em hiragana. Nomes escritos em kanji continuam em kanji.",
      ],
      [
        "*Data de nascimento* {生年月日}",
        "Escolha a data. Ela sai em anos ocidentais ou em eras japonesas como {令和} e {平成}, com sua idade no formato {満 ◯ 歳}.",
      ],
      [
        "*Foto* {写真}",
        "Envie qualquer foto e ajuste o zoom e a posição no quadro de 3 x 4 cm que os empregadores japoneses esperam.",
      ],
      [
        "*Formação* {学歴}",
        "Escolha em inglês o que aconteceu. Ele escreve {入学}, {卒業}, {卒業見込み} ou {中途退学}, adiciona o país das escolas no exterior e preenche os meses do ano letivo de cada país.",
      ],
      [
        "*Experiência profissional* {職歴}",
        "Efetivo, contrato ou meio período. Saiu de um emprego? Ele escolhe a frase padrão, como {一身上の都合により退社}. O emprego atual termina com {現在に至る}, e a lista fecha com {以上}.",
      ],
    ],
    tryIt: "Experimente:",
    outcomes: { graduated: "Formado", expected: "Formatura prevista", withdrew: "Desistiu" },
  },
  checks: {
    title: "Os erros aparecem antes que um recrutador veja.",
    body: "O painel de verificação lê seu rirekisho enquanto você digita: campos vazios, furigana no alfabeto errado, datas que não batem, linhas longas demais para o formulário. Estes são resultados reais de uma cópia do exemplo preenchida pela metade.",
    aria: "Exemplo de verificação",
    head: "Verificação",
    count: (e, n) => `${e} para corrigir, ${n} ${n === 1 ? "observação" : "observações"}`,
    fix: "Corrija antes de imprimir",
    worth: "Vale conferir",
    messages: {
      [MSG_FURIGANA]: "O furigana deve ser escrito só em hiragana ou katakana.",
      [MSG_PHONE]: "O telefone é obrigatório.",
      [MSG_MOTIVATION]:
        "O campo de motivação / autoapresentação está vazio. A maioria dos empregadores lê esse campo com atenção.",
    },
  },
  journey: {
    title: "Desta página até o seu primeiro dia de trabalho.",
    body: "Todo emprego no Japão começa com um rirekisho. Não podemos prometer a vaga, mas podemos garantir que esta parte siga todas as regras, para você guardar energia para a entrevista.",
    stops: [
      ["Hoje", "Escreva em inglês. {履歴書}"],
      ["Esta semana", "Envie junto com a candidatura. {応募}"],
      ["Depois", "Chegue preparado à entrevista. {面接}"],
      ["Então", "A oferta de emprego. {内定}"],
    ],
  },
  countries: {
    title: "Feito para gente de todo lugar.",
    body: (n) =>
      `Hanói, São Paulo, Pokhara, Seattle ou Sarajevo: escolas de ${n} países recebem o nome do país em japonês entre parênteses e os meses do ano letivo de lá. Seu país não está na lista? Digite o país depois do nome da escola.`,
  },
  privacy: {
    title: "Seu CV fica no seu aparelho.",
    items: [
      [
        "Onde fica seu rirekisho",
        "No seu navegador, nunca em um servidor. Exporte um arquivo para levá-lo a outro computador ou guardar uma cópia.",
      ],
      ["O que a conta guarda", "Seu e-mail e os dados de login. Nada do seu CV."],
      [
        "Como o login é protegido",
        "Sua senha ou conta Google. Se quiser, ative o login em duas etapas para pedir um código do celular a cada login.",
      ],
    ],
  },
  print: {
    title: "Imprima em casa ou na loja de conveniência.",
    steps: [
      "Salve as duas páginas A4 em PDF, no notebook ou no celular.",
      "Envie o PDF para o netprint (7-Eleven) ou o network print (Lawson, FamilyMart, Ministop).",
      "Imprima na máquina da loja com seu número de reserva.",
    ],
  },
  faq: {
    title: "Perguntas",
    items: [
      ["É grátis mesmo?", "Sim. Criar, salvar e imprimir seu rirekisho não custa nada."],
      [
        "Preciso de uma conta?",
        "Não. Comece agora e seu rirekisho fica salvo neste navegador. Uma conta dá a cada pessoa que entra neste navegador a sua própria cópia, com login em duas etapas opcional. O CV continua no aparelho, então num computador compartilhado, apague-o quando terminar.",
      ],
      [
        "As empresas aceitam rirekisho digitado?",
        "Muitas aceitam rirekisho digitado ou em PDF. Confira o anúncio da vaga. Se pedirem à mão, use este como rascunho.",
      ],
      [
        "Qual modelo ele segue?",
        "O modelo de 2021 do Ministério da Saúde, Trabalho e Bem-Estar do Japão ({厚生労働省}), em duas páginas A4. O campo de gênero é opcional.",
      ],
      [
        "Meu nome é escrito em kanji. Posso usar?",
        "Pode. Digite o kanji direto; o assistente de nomes é para nomes escritos no alfabeto latino.",
      ],
    ],
  },
  closing: {
    you: "Você?",
    title: "O próximo rirekisho pode ser *o seu*.",
    body: "Grátis, em inglês, e pronto para imprimir no dia em que você se candidatar.",
  },
  foot: {
    line: "Japan CV Builder, o criador gratuito de rirekisho {(履歴書)} para quem procura emprego no Japão.",
    privacy: "Privacidade",
    source: "Código-fonte",
  },
};

const es: LandingText = {
  name: "Español",
  htmlLang: "es",
  title: "Japan CV Builder: rirekisho (履歴書) gratis, el currículum japonés",
  description:
    "Rellena en inglés y obtén tu rirekisho en japonés con el formato oficial, con revisión de errores y listo para imprimir en A4. Gratis para extranjeros que buscan trabajo en Japón.",
  nav: {
    home: "Japan CV Builder, inicio",
    account: "Cuenta",
    login: "Iniciar sesión",
    startFree: "Empezar gratis",
    open: "Abrir tu rirekisho",
    language: "Idioma",
  },
  hero: {
    h1: "Tu trabajo en Japón empieza con *una página*.",
    sub: "Responde en inglés. Japan CV Builder escribe tu rirekisho {(履歴書)} en el japonés que esperan los reclutadores, revisa cada casilla y lo imprime en A4.",
    cta: "Crear mi rirekisho gratis",
    promise: "Gratis. Sin registro. Funciona en el móvil.",
    pickerLabel: "Mira un rirekisho de ejemplo de alguien de",
    pickerAria: "Mostrar un ejemplo de",
    notesAria: (c) => `Lo que la app escribió para el ejemplo de ${c}`,
    sampleTag: (c) => `Persona de ejemplo de ${c}. No es un CV real.`,
  },
  notes: {
    vn: [
      "Nguyễn Thị Mai en katakana, con el apellido primero.",
      "Las escuelas del extranjero llevan el país entre paréntesis.",
      "¿Sigues estudiando? Escribe {修了見込み}, finalización prevista.",
    ],
    br: [
      "Lucas Silva en katakana, listo para cotejar con la tarjeta de residencia.",
      "De febrero a diciembre: el año escolar de Brasil, ya rellenado.",
      "¿Sigues trabajando allí? La fila termina con {現在に至る}.",
    ],
    np: [
      "Ram Gurung en katakana, a partir de la grafía latina.",
      "¿Te gradúas el próximo marzo? Escribe {卒業見込み}.",
      "El trabajo a tiempo parcial se marca como {アルバイト}.",
    ],
    us: [
      "Emily Johnson en katakana, con el apellido primero.",
      "Tu título se imprime en japonés: {学士（国際関係学）}.",
      "¿Terminó el contrato? Elige la frase estándar por ti.",
    ],
  },
  walk: {
    title: "Cada casilla, explicada en inglés.",
    steps: [
      [
        "*Nombre* {氏名・ふりがな}",
        "Escribe tu nombre como lo deletreas. El asistente de nombres sugiere katakana para nombres en inglés, vietnamita, español, portugués, indonesio, nepalí y más, y rellena la lectura en hiragana. Los nombres escritos en kanji se quedan en kanji.",
      ],
      [
        "*Fecha de nacimiento* {生年月日}",
        "Elige una fecha. Se imprime en años occidentales o en eras japonesas como {令和} y {平成}, y añade tu edad como {満 ◯ 歳}.",
      ],
      [
        "*Foto* {写真}",
        "Sube cualquier foto y ajústala con el zoom dentro del marco de 3 x 4 cm que esperan las empresas japonesas.",
      ],
      [
        "*Estudios* {学歴}",
        "Elige en inglés lo que pasó. Escribe {入学}, {卒業}, {卒業見込み} o {中途退学}, añade el país a las escuelas del extranjero y rellena los meses habituales del año escolar de cada país.",
      ],
      [
        "*Experiencia laboral* {職歴}",
        "Jornada completa, contrato o tiempo parcial. ¿Dejaste un trabajo? Elige la frase estándar, como {一身上の都合により退社}. Un trabajo actual termina con {現在に至る}, y la lista se cierra con {以上}.",
      ],
    ],
    tryIt: "Pruébalo:",
    outcomes: { graduated: "Graduado", expected: "Graduación prevista", withdrew: "Abandonó" },
  },
  checks: {
    title: "Los errores se detectan antes de que los vea un reclutador.",
    body: "El panel de revisión lee tu rirekisho mientras escribes: casillas vacías, furigana en la escritura equivocada, fechas que no cuadran, filas demasiado largas para el formulario. Estos son resultados reales de una copia del ejemplo a medio rellenar.",
    aria: "Ejemplo de revisión",
    head: "Revisión",
    count: (e, n) => `${e} por corregir, ${n} ${n === 1 ? "nota" : "notas"}`,
    fix: "Corrige antes de imprimir",
    worth: "Vale la pena revisar",
    messages: {
      [MSG_FURIGANA]: "El furigana debe escribirse solo en hiragana o katakana.",
      [MSG_PHONE]: "El número de teléfono es obligatorio.",
      [MSG_MOTIVATION]:
        "La casilla de motivación / autopresentación está vacía. La mayoría de las empresas la leen con atención.",
    },
  },
  journey: {
    title: "De esta página a tu primer día de trabajo.",
    body: "Todo trabajo en Japón empieza con un rirekisho. No podemos prometerte el puesto, pero sí que esta parte cumpla todas las reglas, para que dediques tu energía a la entrevista.",
    stops: [
      ["Hoy", "Escríbelo en inglés. {履歴書}"],
      ["Esta semana", "Envíalo con tu solicitud. {応募}"],
      ["Después", "Llega a la entrevista preparado. {面接}"],
      ["Y luego", "La oferta de trabajo. {内定}"],
    ],
  },
  countries: {
    title: "Hecho para gente de todas partes.",
    body: (n) =>
      `Hanói, São Paulo, Pokhara, Seattle o Sarajevo: las escuelas de ${n} países reciben su nombre en japonés entre paréntesis y los meses habituales de su año escolar. ¿No está tu país? Escríbelo después del nombre de la escuela.`,
  },
  privacy: {
    title: "Tu CV se queda en tu dispositivo.",
    items: [
      [
        "Dónde vive tu rirekisho",
        "En tu navegador, nunca en un servidor. Exporta un archivo para llevarlo a otro ordenador o guardar una copia.",
      ],
      ["Qué guarda la cuenta", "Tu correo y tus datos de inicio de sesión. Nada de tu CV."],
      [
        "Cómo se protege el inicio de sesión",
        "Tu contraseña o tu cuenta de Google. Si quieres, activa el inicio de sesión en dos pasos para pedir un código del móvil cada vez que entras.",
      ],
    ],
  },
  print: {
    title: "Imprímelo en casa o en una tienda de conveniencia.",
    steps: [
      "Guarda las dos páginas A4 como PDF, en un portátil o en el móvil.",
      "Sube el PDF a netprint (7-Eleven) o a network print (Lawson, FamilyMart, Ministop).",
      "Imprímelo en la máquina de la tienda con tu número de reserva.",
    ],
  },
  faq: {
    title: "Preguntas",
    items: [
      ["¿De verdad es gratis?", "Sí. Crear, guardar e imprimir tu rirekisho no cuesta nada."],
      [
        "¿Necesito una cuenta?",
        "No. Empieza ya y tu rirekisho se guarda en este navegador. Una cuenta da a cada persona que inicia sesión en este navegador su propia copia, con inicio de sesión en dos pasos opcional. El CV sigue en el dispositivo, así que en un ordenador compartido, bórralo al terminar.",
      ],
      [
        "¿Las empresas aceptan un rirekisho hecho a ordenador?",
        "Muchas aceptan un rirekisho hecho a ordenador o en PDF. Revisa la oferta de trabajo. Si piden que sea a mano, usa este como borrador.",
      ],
      [
        "¿Qué modelo sigue?",
        "El modelo de 2021 del Ministerio de Salud, Trabajo y Bienestar de Japón ({厚生労働省}), en dos páginas A4. El sexo es opcional.",
      ],
      [
        "Mi nombre se escribe en kanji. ¿Puedo usarlo?",
        "Sí. Escribe el kanji directamente; el asistente de nombres es para nombres escritos en alfabeto latino.",
      ],
    ],
  },
  closing: {
    you: "¿Tú?",
    title: "El próximo rirekisho puede ser *el tuyo*.",
    body: "Gratis, en inglés y listo para imprimir el día que te postules.",
  },
  foot: {
    line: "Japan CV Builder, el creador gratuito de rirekisho {(履歴書)} para buscar trabajo en Japón.",
    privacy: "Privacidad",
    source: "Código fuente",
  },
};

const id: LandingText = {
  name: "Bahasa Indonesia",
  htmlLang: "id",
  title: "Japan CV Builder: buat rirekisho (履歴書) gratis",
  description:
    "Isi dalam bahasa Inggris, dapatkan rirekisho berbahasa Jepang sesuai format resmi, lengkap dengan pengecekan dan siap cetak di A4. Gratis untuk orang asing yang mencari kerja di Jepang.",
  nav: {
    home: "Japan CV Builder, beranda",
    account: "Akun",
    login: "Masuk",
    startFree: "Mulai gratis",
    open: "Buka rirekisho kamu",
    language: "Bahasa",
  },
  hero: {
    h1: "Pekerjaanmu di Jepang dimulai dari *satu halaman*.",
    sub: "Jawab dalam bahasa Inggris. Japan CV Builder menulis rirekisho {(履歴書)} kamu dalam bahasa Jepang yang diharapkan perekrut, memeriksa setiap kolom, dan mencetaknya di A4.",
    cta: "Buat rirekisho gratis",
    promise: "Gratis. Tanpa daftar. Bisa di HP.",
    pickerLabel: "Lihat contoh rirekisho orang dari",
    pickerAria: "Tampilkan contoh dari",
    notesAria: (c) => `Yang ditulis aplikasi untuk contoh dari ${c}`,
    sampleTag: (c) => `Orang contoh dari ${c}. Bukan CV asli.`,
  },
  notes: {
    vn: [
      "Nguyễn Thị Mai dalam katakana, nama keluarga di depan.",
      "Sekolah di luar negeri diberi nama negaranya dalam kurung.",
      "Masih kuliah? Aplikasi menulis {修了見込み}, perkiraan selesai.",
    ],
    br: [
      "Lucas Silva dalam katakana, siap dicocokkan dengan kartu izin tinggal.",
      "Februari sampai Desember: tahun ajaran Brasil, sudah diisi.",
      "Masih bekerja di sana? Barisnya diakhiri {現在に至る}.",
    ],
    np: [
      "Ram Gurung dalam katakana, dari ejaan Latin.",
      "Lulus Maret depan? Aplikasi menulis {卒業見込み}.",
      "Kerja paruh waktu ditandai {アルバイト}.",
    ],
    us: [
      "Emily Johnson dalam katakana, nama keluarga di depan.",
      "Gelarmu dicetak dalam bahasa Jepang: {学士（国際関係学）}.",
      "Kontrak berakhir? Aplikasi memilih frasa standarnya.",
    ],
  },
  walk: {
    title: "Setiap kolom, dijelaskan dalam bahasa Inggris.",
    steps: [
      [
        "*Nama* {氏名・ふりがな}",
        "Ketik namamu seperti biasa kamu mengejanya. Asisten nama menyarankan katakana untuk nama Inggris, Vietnam, Spanyol, Portugis, Indonesia, Nepal, dan lainnya, lalu mengisi bacaan hiragana. Nama yang ditulis dalam kanji tetap kanji.",
      ],
      [
        "*Tanggal lahir* {生年月日}",
        "Pilih tanggal. Dicetak dalam tahun Masehi atau era Jepang seperti {令和} dan {平成}, dengan usia dalam bentuk {満 ◯ 歳}.",
      ],
      [
        "*Foto* {写真}",
        "Unggah foto apa saja, lalu perbesar dan geser ke bingkai 3 x 4 cm yang diharapkan perusahaan Jepang.",
      ],
      [
        "*Pendidikan* {学歴}",
        "Pilih dalam bahasa Inggris apa yang terjadi. Aplikasi menulis {入学}, {卒業}, {卒業見込み} atau {中途退学}, menambahkan negara untuk sekolah di luar negeri, dan mengisi bulan tahun ajaran yang umum di tiap negara.",
      ],
      [
        "*Riwayat kerja* {職歴}",
        "Karyawan tetap, kontrak, atau paruh waktu. Sudah berhenti? Aplikasi memilih frasa standar, misalnya {一身上の都合により退社}. Pekerjaan saat ini diakhiri {現在に至る}, dan daftarnya ditutup dengan {以上}.",
      ],
    ],
    tryIt: "Coba:",
    outcomes: { graduated: "Lulus", expected: "Perkiraan lulus", withdrew: "Berhenti" },
  },
  checks: {
    title: "Kesalahan ketahuan sebelum perekrut melihatnya.",
    body: "Panel pengecekan membaca rirekisho saat kamu mengetik: kolom kosong, furigana dengan huruf yang salah, tanggal yang tidak cocok, baris yang terlalu panjang untuk formulir. Ini hasil asli dari salinan contoh yang baru diisi setengah.",
    aria: "Contoh pengecekan",
    head: "Pengecekan",
    count: (e, n) => `${e} perlu diperbaiki, ${n} catatan`,
    fix: "Perbaiki sebelum dicetak",
    worth: "Layak dicek",
    messages: {
      [MSG_FURIGANA]: "Furigana hanya boleh ditulis dalam hiragana atau katakana.",
      [MSG_PHONE]: "Nomor telepon wajib diisi.",
      [MSG_MOTIVATION]: "Kolom motivasi / promosi diri masih kosong. Sebagian besar perusahaan membacanya dengan teliti.",
    },
  },
  journey: {
    title: "Dari halaman ini sampai hari pertamamu bekerja.",
    body: "Setiap pekerjaan di Jepang dimulai dengan rirekisho. Kami tidak bisa menjanjikan pekerjaannya, tapi kami bisa memastikan bagian ini mengikuti semua aturan, supaya tenagamu bisa dipakai untuk wawancara.",
    stops: [
      ["Hari ini", "Tulis dalam bahasa Inggris. {履歴書}"],
      ["Minggu ini", "Kirim bersama lamaranmu. {応募}"],
      ["Berikutnya", "Datang ke wawancara dengan persiapan. {面接}"],
      ["Lalu", "Tawaran kerja. {内定}"],
    ],
  },
  countries: {
    title: "Dibuat untuk orang dari mana saja.",
    body: (n) =>
      `Hanoi, São Paulo, Pokhara, Seattle atau Sarajevo: sekolah dari ${n} negara mendapat nama negaranya dalam bahasa Jepang di dalam kurung dan bulan tahun ajaran yang umum. Negaramu tidak ada? Ketik nama negara setelah nama sekolah.`,
  },
  privacy: {
    title: "CV-mu tetap di perangkatmu.",
    items: [
      [
        "Di mana rirekisho disimpan",
        "Di browsermu, tidak pernah di server. Ekspor file untuk memindahkannya ke komputer lain atau menyimpan cadangan.",
      ],
      ["Apa yang disimpan akun", "Alamat email dan data masuk. Tidak ada isi CV-mu."],
      [
        "Bagaimana login dilindungi",
        "Kata sandi atau akun Google. Jika mau, aktifkan login dua langkah agar setiap masuk meminta kode dari HP.",
      ],
    ],
  },
  print: {
    title: "Cetak di rumah atau di minimarket.",
    steps: [
      "Simpan dua halaman A4 sebagai PDF, di laptop atau HP.",
      "Unggah PDF ke netprint (7-Eleven) atau network print (Lawson, FamilyMart, Ministop).",
      "Cetak di mesin toko dengan nomor reservasimu.",
    ],
  },
  faq: {
    title: "Pertanyaan",
    items: [
      ["Benar-benar gratis?", "Ya. Membuat, menyimpan, dan mencetak rirekisho tidak dipungut biaya."],
      [
        "Apakah perlu akun?",
        "Tidak. Langsung mulai, dan rirekisho-mu tersimpan di browser ini. Akun memberi setiap orang yang masuk di browser ini salinannya sendiri, dengan login dua langkah opsional. CV tetap ada di perangkat, jadi di komputer bersama, hapus setelah selesai.",
      ],
      [
        "Apakah perusahaan menerima rirekisho yang diketik?",
        "Banyak yang menerima rirekisho ketikan atau PDF. Cek iklan lowongannya. Jika diminta tulisan tangan, pakai ini sebagai draf.",
      ],
      [
        "Mengikuti format yang mana?",
        "Format 2021 dari Kementerian Kesehatan, Tenaga Kerja, dan Kesejahteraan Jepang ({厚生労働省}), dua halaman A4. Jenis kelamin boleh dikosongkan.",
      ],
      [
        "Namaku ditulis dalam kanji. Bisa dipakai?",
        "Bisa. Ketik kanjinya langsung; asisten nama untuk nama yang ditulis dengan huruf Latin.",
      ],
    ],
  },
  closing: {
    you: "Kamu?",
    title: "Rirekisho berikutnya bisa jadi *milikmu*.",
    body: "Gratis, dalam bahasa Inggris, dan siap cetak di hari kamu melamar.",
  },
  foot: {
    line: "Japan CV Builder, pembuat rirekisho {(履歴書)} gratis untuk mencari kerja di Jepang.",
    privacy: "Privasi",
    source: "Kode sumber",
  },
};

const zh: LandingText = {
  name: "中文",
  htmlLang: "zh-Hans",
  title: "Japan CV Builder：免费制作日本履历书（rirekisho）",
  description:
    "用英文填写，生成符合日本官方模板的日文履历书，自动检查错误，可直接用 A4 打印。为在日本求职的外国人免费提供。",
  nav: {
    home: "Japan CV Builder，首页",
    account: "账户",
    login: "登录",
    startFree: "免费开始",
    open: "打开你的履历书",
    language: "语言",
  },
  hero: {
    h1: "你在日本的工作，从*一页纸*开始。",
    sub: "用英文回答。Japan CV Builder 会用招聘方期待的日文写好你的履历书 {(履歴書)}，检查每一栏，并用 A4 打印。",
    cta: "免费制作我的履历书",
    promise: "免费。无需注册。手机也能用。",
    pickerLabel: "查看这些国家的人的履历书示例：",
    pickerAria: "显示示例",
    notesAria: (c) => `应用为来自${c}的示例写的内容`,
    sampleTag: (c) => `来自${c}的示例人物，并非真实简历。`,
  },
  notes: {
    vn: [
      "Nguyễn Thị Mai 写成片假名，姓在前。",
      "国外学校会在括号里注明国家。",
      "还在读书？会写成 {修了見込み}，即预计修完。",
    ],
    br: [
      "Lucas Silva 写成片假名，可与在留卡核对。",
      "2 月到 12 月：巴西的学年，已自动填好。",
      "还在那里工作？这一行以 {現在に至る} 结尾。",
    ],
    np: [
      "Ram Gurung 根据罗马字拼写转成片假名。",
      "明年 3 月毕业？会写成 {卒業見込み}。",
      "兼职工作标注为 {アルバイト}。",
    ],
    us: [
      "Emily Johnson 写成片假名，姓在前。",
      "学位以日文印出：{学士（国際関係学）}。",
      "合同到期？它会为你选好标准说法。",
    ],
  },
  walk: {
    title: "每一栏，都有英文说明。",
    steps: [
      [
        "*姓名* {氏名・ふりがな}",
        "按你平时的拼写输入名字。姓名助手会为英语、越南语、西班牙语、葡萄牙语、印尼语、尼泊尔语等名字推荐片假名，并填好平假名读音。用汉字书写的名字保持汉字。",
      ],
      [
        "*出生日期* {生年月日}",
        "选择日期。可按公历或 {令和}、{平成} 等日本年号打印，并以 {満 ◯ 歳} 的形式加上年龄。",
      ],
      ["*照片* {写真}", "上传任意照片，缩放并移动到日本雇主期待的 3 x 4 cm 框内。"],
      [
        "*学历* {学歴}",
        "用英文选择实际情况。它会写成 {入学}、{卒業}、{卒業見込み} 或 {中途退学}，为国外学校加上国家名，并填好各国常见的学年月份。",
      ],
      [
        "*工作经历* {職歴}",
        "全职、合同工或兼职。已经离职？它会选择标准说法，如 {一身上の都合により退社}。目前的工作以 {現在に至る} 结尾，列表以 {以上} 收尾。",
      ],
    ],
    tryIt: "试试看：",
    outcomes: { graduated: "已毕业", expected: "预计毕业", withdrew: "中途退学" },
  },
  checks: {
    title: "错误在招聘方看到之前就被发现。",
    body: "检查面板会在你输入时读取履历书：空着的栏目、写错文字的假名注音、对不上的日期、超出表格的过长行。以下是示例填到一半时的真实检查结果。",
    aria: "检查示例",
    head: "检查",
    count: (e, n) => `${e} 项需修改，${n} 条提示`,
    fix: "打印前请修改",
    worth: "值得看一下",
    messages: {
      [MSG_FURIGANA]: "假名注音只能用平假名或片假名书写。",
      [MSG_PHONE]: "必须填写电话号码。",
      [MSG_MOTIVATION]: "志望动机 / 自我推荐栏是空的。大多数雇主会仔细阅读这一栏。",
    },
  },
  journey: {
    title: "从这一页，到你上班的第一天。",
    body: "在日本，每份工作都从一份履历书开始。我们无法保证你得到工作，但能确保这一步符合所有规则，让你把精力留给面试。",
    stops: [
      ["今天", "用英文填写。{履歴書}"],
      ["本周", "随申请一起投递。{応募}"],
      ["接下来", "有备而来地参加面试。{面接}"],
      ["然后", "拿到录用通知。{内定}"],
    ],
  },
  countries: {
    title: "为来自世界各地的人而做。",
    body: (n) =>
      `河内、圣保罗、博卡拉、西雅图或萨拉热窝：来自 ${n} 个国家的学校会在括号里加上日文国名，并填好当地常见的学年月份。没有你的国家？在学校名后面输入国家名即可。`,
  },
  privacy: {
    title: "你的简历留在你自己的设备上。",
    items: [
      ["履历书存在哪里", "存在你的浏览器里，从不上传服务器。可导出文件，转到另一台电脑或留作备份。"],
      ["账户保存什么", "你的邮箱地址和登录信息。不保存简历中的任何内容。"],
      ["登录如何受保护", "你的密码或 Google 账户。如有需要，可开启两步验证，每次登录时输入手机上的验证码。"],
    ],
  },
  print: {
    title: "在家或便利店打印。",
    steps: [
      "在电脑或手机上把两页 A4 保存为 PDF。",
      "把 PDF 上传到 netprint（7-Eleven）或 network print（Lawson、FamilyMart、Ministop）。",
      "在店内的机器上输入预约号码打印。",
    ],
  },
  faq: {
    title: "常见问题",
    items: [
      ["真的免费吗？", "是的。制作、保存和打印履历书都不收费。"],
      ["需要注册账户吗？",
        "不需要。可以直接开始，履历书会保存在这个浏览器里。注册账户后，在这个浏览器登录的每个人都有自己的一份，还可以开启两步验证。简历仍然保存在设备上，所以在共用电脑上，用完后请删除。"],
      [
        "公司接受打字的履历书吗？",
        "很多公司接受打字或 PDF 版履历书。请查看招聘信息。如果要求手写，可以把这份当作草稿。",
      ],
      ["使用的是哪个模板？", "日本厚生劳动省（{厚生労働省}）2021 年发布的模板，共两页 A4。性别栏可以不填。"],
      ["我的名字用汉字书写，可以用吗？", "可以。直接输入汉字即可；姓名助手是为用字母书写的名字准备的。"],
    ],
  },
  closing: { you: "你？", title: "下一份履历书，可以是*你的*。", body: "免费、用英文填写，投递当天就能打印。" },
  foot: {
    line: "Japan CV Builder，在日本求职用的免费履历书 {(履歴書)} 制作工具。",
    privacy: "隐私",
    source: "源代码",
  },
};

export const LANDING: Record<Lang, LandingText> = { en, vi, ne, th, pt, es, id, zh };

/** Names the browser may not know, at least for the sample people's countries. */
const COUNTRY_NAMES: Partial<Record<Lang, Record<string, string>>> = {
  ne: { VN: "भियतनाम", BR: "ब्राजिल", NP: "नेपाल", US: "संयुक्त राज्य अमेरिका" },
};

/** A country's name in the page language, from its ISO code; English falls back to our own list. */
export function countryLabel(lang: Lang, code: string, nameEn: string): string {
  if (lang === "en") return nameEn;
  const own = COUNTRY_NAMES[lang]?.[code];
  if (own) return own;
  try {
    // Browsers without data for a language quietly answer in another one (Chrome gives
    // Serbian for Nepali), so only trust a language the browser says it supports.
    if (Intl.DisplayNames.supportedLocalesOf([LANDING[lang].htmlLang]).length === 0) return nameEn;
    const name = new Intl.DisplayNames([LANDING[lang].htmlLang], { type: "region" }).of(code);
    return name && name !== code ? name : nameEn;
  } catch {
    return nameEn;
  }
}
