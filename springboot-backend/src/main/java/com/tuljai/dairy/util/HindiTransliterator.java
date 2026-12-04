package com.tuljai.dairy.util;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Offline English -> Devanagari (Hindi / Marathi) name transliteration.
 * No API / internet required. Common names use an accurate dictionary,
 * unknown words are converted phonetically.
 *
 * The same algorithm exists in the React frontend (src/utils/nameTranslator.js).
 */
public final class HindiTransliterator {

    private static final Pattern DEVANAGARI = Pattern.compile("[\\u0900-\\u097F]");

    private static final Map<String, String> DICTIONARY = new LinkedHashMap<>();

    private static final String[][] CONSONANTS = {
            {"chh", "छ"}, {"ksh", "क्ष"}, {"shr", "श्र"},
            {"kh", "ख"}, {"gh", "घ"}, {"ch", "च"}, {"jh", "झ"}, {"th", "थ"}, {"dh", "ध"},
            {"ph", "फ"}, {"bh", "भ"}, {"sh", "श"}, {"tr", "त्र"}, {"kr", "क्र"}, {"pr", "प्र"},
            {"br", "ब्र"}, {"dr", "द्र"}, {"gr", "ग्र"},
            {"k", "क"}, {"g", "ग"}, {"c", "क"}, {"j", "ज"}, {"t", "त"}, {"d", "द"}, {"n", "न"},
            {"p", "प"}, {"b", "ब"}, {"m", "म"}, {"y", "य"}, {"r", "र"}, {"l", "ल"}, {"v", "व"},
            {"w", "व"}, {"s", "स"}, {"h", "ह"}, {"f", "फ"}, {"q", "क"}, {"x", "क्स"}, {"z", "ज़"},
    };

    /** {latin, matra (after consonant), independent vowel} */
    private static final String[][] VOWELS = {
            {"aa", "ा", "आ"}, {"ee", "ी", "ई"}, {"ii", "ी", "ई"}, {"oo", "ू", "ऊ"}, {"uu", "ू", "ऊ"},
            {"ai", "ै", "ऐ"}, {"au", "ौ", "औ"},
            {"a", "", "अ"}, {"i", "ि", "इ"}, {"u", "ु", "उ"}, {"e", "े", "ए"}, {"o", "ो", "ओ"},
    };

    private static final String HALANT = "्";

    static {
        String[] entries = {
                // First names
                "rahul:राहुल", "ramesh:रमेश", "suresh:सुरेश", "mahesh:महेश", "ganesh:गणेश", "gajanan:गजानन",
                "rajesh:राजेश", "mukesh:मुकेश", "dinesh:दिनेश", "naresh:नरेश", "anil:अनिल", "sunil:सुनील",
                "amit:अमित", "sumit:सुमित", "rohit:रोहित", "mohit:मोहित", "ritik:रितिक", "vikas:विकास",
                "vijay:विजय", "sanjay:संजय", "ajay:अजय", "akshay:अक्षय", "prakash:प्रकाश", "raju:राजू",
                "raj:राज", "santosh:संतोष", "manoj:मनोज", "arvind:अरविंद", "sachin:सचिन", "akash:आकाश",
                "jeevan:जीवन", "kishor:किशोर", "kishan:किशन", "krishna:कृष्ण", "shankar:शंकर",
                "mahendra:महेंद्र", "narendra:नरेंद्र", "rajendra:राजेंद्र", "surendra:सुरेंद्र",
                "ravindra:रविंद्र", "rakesh:राकेश", "yogesh:योगेश", "lokesh:लोकेश", "rupesh:रुपेश",
                "umesh:उमेश", "hitesh:हितेश", "nitesh:नितेश", "nitin:नितीन", "nikhil:निखिल",
                "roshan:रोशन", "rohan:रोहन", "manish:मनीष", "dheeraj:धीरज", "deepak:दीपक", "dipak:दिपक",
                "pawan:पवन", "pankaj:पंकज", "vivek:विवेक", "vinod:विनोद", "vinay:विनय", "amar:अमर",
                "vishal:विशाल", "omkar:ओंकार", "shubham:शुभम", "pratik:प्रतीक", "prashant:प्रशांत",
                "govind:गोविंद", "suman:सुमन",
                "pooja:पूजा", "puja:पूजा", "priya:प्रिया", "neha:नेहा", "sneha:स्नेहा", "kavita:कविता",
                "sunita:सुनीता", "anita:अनिता", "rekha:रेखा", "seema:सीमा", "meena:मीना", "radha:राधा",
                "savita:सविता", "asha:आशा", "rani:रानी", "rina:रीना", "komal:कोमल", "monika:मोनिका",
                "sonali:सोनाली", "swati:स्वाती", "jyoti:ज्योति", "archana:अर्चना", "vandana:वंदना",
                "aarti:आरती", "mamta:ममता", "lata:लता", "geeta:गीता", "sita:सीता", "sarita:सरिता",
                "sakshi:साक्षी", "nikita:निकिता", "payal:पायल",
                // Surnames
                "patil:पाटील", "mahajan:महाजन", "sharma:शर्मा", "verma:वर्मा", "jadhav:जाधव",
                "pawar:पवार", "deshmukh:देशमुख", "shinde:शिंदे", "more:मोरे", "kale:काळे",
                "chavan:चव्हाण", "chaudhari:चौधरी", "chaudhary:चौधरी", "choudhary:चौधरी",
                "bhosale:भोसले", "bhosle:भोसले", "joshi:जोशी", "kulkarni:कुलकर्णी", "desai:देसाई",
                "thakur:ठाकूर", "yadav:यादव", "singh:सिंह", "gupta:गुप्ता", "agrawal:अग्रवाल",
                "gaikwad:गायकवाड", "kadam:कदम", "salve:साळवे", "wagh:वाघ", "rathod:राठोड",
                "shelar:शेलार", "borkar:बोरकर", "bhagat:भगत", "karange:करांगे",
        };
        for (String entry : entries) {
            String[] parts = entry.split(":");
            DICTIONARY.put(parts[0], parts[1]);
        }
    }

    private HindiTransliterator() {
    }

    public static String toDevanagari(String name) {
        if (name == null || name.isBlank()) {
            return "";
        }
        String trimmed = name.trim();
        if (DEVANAGARI.matcher(trimmed).find()) {
            return trimmed;
        }
        StringBuilder out = new StringBuilder();
        for (String word : trimmed.split("\\s+")) {
            if (!out.isEmpty()) {
                out.append(' ');
            }
            out.append(word(word));
        }
        return out.toString();
    }

    private static String word(String word) {
        String lower = word.toLowerCase(Locale.ROOT);
        String known = DICTIONARY.get(lower);
        if (known != null) {
            return known;
        }

        StringBuilder result = new StringBuilder();
        int i = 0;
        while (i < lower.length()) {
            String[] consonant = match(CONSONANTS, lower, i);
            if (consonant != null) {
                result.append(consonant[1]);
                i += consonant[0].length();

                String[] vowel = match(VOWELS, lower, i);
                if (vowel != null) {
                    result.append(vowel[1]);
                    i += vowel[0].length();
                } else if (i < lower.length() && match(CONSONANTS, lower, i) != null) {
                    result.append(HALANT);
                }
                continue;
            }

            String[] vowel = match(VOWELS, lower, i);
            if (vowel != null) {
                result.append(vowel[2]);
                i += vowel[0].length();
                continue;
            }

            result.append(lower.charAt(i));
            i++;
        }
        return result.toString();
    }

    private static String[] match(String[][] table, String text, int index) {
        for (String[] row : table) {
            if (text.startsWith(row[0], index)) {
                return row;
            }
        }
        return null;
    }
}
