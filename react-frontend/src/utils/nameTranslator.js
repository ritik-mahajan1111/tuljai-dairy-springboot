// ==========================================
// Offline English -> Devanagari (Hindi / Marathi) name transliteration.
// Same algorithm as the Spring Boot backend (HindiTransliterator.java).
// ==========================================

const DICTIONARY = {
  // First names
  rahul: "राहुल", ramesh: "रमेश", suresh: "सुरेश", mahesh: "महेश", ganesh: "गणेश", gajanan: "गजानन",
  rajesh: "राजेश", mukesh: "मुकेश", dinesh: "दिनेश", naresh: "नरेश", anil: "अनिल", sunil: "सुनील",
  amit: "अमित", sumit: "सुमित", rohit: "रोहित", mohit: "मोहित", ritik: "रितिक", vikas: "विकास",
  vijay: "विजय", sanjay: "संजय", ajay: "अजय", akshay: "अक्षय", prakash: "प्रकाश", raju: "राजू",
  raj: "राज", santosh: "संतोष", manoj: "मनोज", arvind: "अरविंद", sachin: "सचिन", akash: "आकाश",
  jeevan: "जीवन", kishor: "किशोर", kishan: "किशन", krishna: "कृष्ण", shankar: "शंकर",
  mahendra: "महेंद्र", narendra: "नरेंद्र", rajendra: "राजेंद्र", surendra: "सुरेंद्र",
  ravindra: "रविंद्र", rakesh: "राकेश", yogesh: "योगेश", lokesh: "लोकेश", rupesh: "रुपेश",
  umesh: "उमेश", hitesh: "हितेश", nitesh: "नितेश", nitin: "नितीन", nikhil: "निखिल",
  roshan: "रोशन", rohan: "रोहन", manish: "मनीष", dheeraj: "धीरज", deepak: "दीपक", dipak: "दिपक",
  pawan: "पवन", pankaj: "पंकज", vivek: "विवेक", vinod: "विनोद", vinay: "विनय", amar: "अमर",
  vishal: "विशाल", omkar: "ओंकार", shubham: "शुभम", pratik: "प्रतीक", prashant: "प्रशांत",
  govind: "गोविंद", suman: "सुमन",
  pooja: "पूजा", puja: "पूजा", priya: "प्रिया", neha: "नेहा", sneha: "स्नेहा", kavita: "कविता",
  sunita: "सुनीता", anita: "अनिता", rekha: "रेखा", seema: "सीमा", meena: "मीना", radha: "राधा",
  savita: "सविता", asha: "आशा", rani: "रानी", rina: "रीना", komal: "कोमल", monika: "मोनिका",
  sonali: "सोनाली", swati: "स्वाती", jyoti: "ज्योति", archana: "अर्चना", vandana: "वंदना",
  aarti: "आरती", mamta: "ममता", lata: "लता", geeta: "गीता", sita: "सीता", sarita: "सरिता",
  sakshi: "साक्षी", nikita: "निकिता", payal: "पायल",
  // Surnames
  patil: "पाटील", mahajan: "महाजन", sharma: "शर्मा", verma: "वर्मा", jadhav: "जाधव",
  pawar: "पवार", deshmukh: "देशमुख", shinde: "शिंदे", more: "मोरे", kale: "काळे",
  chavan: "चव्हाण", chaudhari: "चौधरी", chaudhary: "चौधरी", choudhary: "चौधरी",
  bhosale: "भोसले", bhosle: "भोसले", joshi: "जोशी", kulkarni: "कुलकर्णी", desai: "देसाई",
  thakur: "ठाकूर", yadav: "यादव", singh: "सिंह", gupta: "गुप्ता", agrawal: "अग्रवाल",
  gaikwad: "गायकवाड", kadam: "कदम", salve: "साळवे", wagh: "वाघ", rathod: "राठोड",
  shelar: "शेलार", borkar: "बोरकर", bhagat: "भगत", karange: "करांगे",
};

const CONSONANTS = [
  ["chh", "छ"], ["ksh", "क्ष"], ["shr", "श्र"],
  ["kh", "ख"], ["gh", "घ"], ["ch", "च"], ["jh", "झ"], ["th", "थ"], ["dh", "ध"],
  ["ph", "फ"], ["bh", "भ"], ["sh", "श"], ["tr", "त्र"], ["kr", "क्र"], ["pr", "प्र"],
  ["br", "ब्र"], ["dr", "द्र"], ["gr", "ग्र"],
  ["k", "क"], ["g", "ग"], ["c", "क"], ["j", "ज"], ["t", "त"], ["d", "द"], ["n", "न"],
  ["p", "प"], ["b", "ब"], ["m", "म"], ["y", "य"], ["r", "र"], ["l", "ल"], ["v", "व"],
  ["w", "व"], ["s", "स"], ["h", "ह"], ["f", "फ"], ["q", "क"], ["x", "क्स"], ["z", "ज़"],
];

// [latin, matra (after consonant), independent vowel]
const VOWELS = [
  ["aa", "ा", "आ"], ["ee", "ी", "ई"], ["ii", "ी", "ई"], ["oo", "ू", "ऊ"], ["uu", "ू", "ऊ"],
  ["ai", "ै", "ऐ"], ["au", "ौ", "औ"],
  ["a", "", "अ"], ["i", "ि", "इ"], ["u", "ु", "उ"], ["e", "े", "ए"], ["o", "ो", "ओ"],
];

const HALANT = "्";
const DEVANAGARI = /[ऀ-ॿ]/;

const match = (table, text, index) =>
  table.find(([latin]) => text.startsWith(latin, index));

const transliterateWord = (word) => {
  const lower = word.toLowerCase();
  if (DICTIONARY[lower]) return DICTIONARY[lower];

  let result = "";
  let i = 0;

  while (i < lower.length) {
    const consonant = match(CONSONANTS, lower, i);
    if (consonant) {
      result += consonant[1];
      i += consonant[0].length;

      const vowel = match(VOWELS, lower, i);
      if (vowel) {
        result += vowel[1];
        i += vowel[0].length;
      } else if (i < lower.length && match(CONSONANTS, lower, i)) {
        result += HALANT;
      }
      continue;
    }

    const vowel = match(VOWELS, lower, i);
    if (vowel) {
      result += vowel[2];
      i += vowel[0].length;
      continue;
    }

    result += lower[i];
    i += 1;
  }
  return result;
};

export const toDevanagari = (name) => {
  if (!name) return "";
  const trimmed = name.trim();
  if (DEVANAGARI.test(trimmed)) return trimmed;
  return trimmed.split(/\s+/).map(transliterateWord).join(" ");
};

/** Name shown in the UI: original for English, Devanagari for Hindi / Marathi. */
export const translateCustomerName = (name, language) => {
  if (!name) return "";
  if (language === "en") return name;
  return toDevanagari(name);
};
