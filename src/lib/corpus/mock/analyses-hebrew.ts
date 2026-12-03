import type { WordAnalysis } from "../types";

type CuratedWordAnalysis = Omit<WordAnalysis, "provenance">;

// Curated Hebrew (Biblical Hebrew) contrastive analyses.
// Keys must match the lemma spelling used by the OSHB-derived corpus data
// (e.g. חֵסֵד, אֶמֶת, חׇכְמָה), so lookups by token lemma succeed.
//
// Tone: hedged, comparative, never dogmatic. Prefer "may suggest", "can imply",
// "often associated with". Avoid "the author definitely meant".

export const hebrewAnalyses: Record<string, CuratedWordAnalysis> = {
  אֱלֹהִים: {
    lemma: "אֱלֹהִים",
    translit: "elohim",
    pronunciation: "/ʔɛloˈhim/",
    morphSummary:
      "Noun, masculine plural (takes singular verb agreement when naming Israel's God).",
    glosses: ["God", "gods", "divine being"],
    shortDef:
      "The plural form of אֱלוֹהַּ, used both for the God of Israel — where it regularly takes a singular verb — and, in other contexts, for 'gods' or heavenly beings. Genesis 1 uses it throughout with singular agreement.",
    neighbours: [
      {
        lemma: "אֵל",
        translit: "el",
        overlap: "Both are ordinary nouns for deity, and both can name the God of Israel.",
        distinction:
          "אֵל is the short, archaic West Semitic word for 'god', also embedded in compound titles (אֵל עֶלְיוֹן, אֵל שַׁדַּי). אֱלֹהִים is the fuller, grammatically plural form that becomes the standard designation in prose.",
        typicalUsage:
          "אֵל clusters in poetry and archaic formulae (Gen. 14:18–22; Ps. 18). אֱלֹהִים dominates narrative prose and legal material.",
        implication:
          "Genesis 1's use of אֱלֹהִים rather than אֵל may place the creation account in the standard prose register of Israelite worship rather than in an archaic poetic idiom.",
        ifReplaced:
          "'אֵל בָּרָא' would sound archaic and could be heard as a particular epithet (El) rather than as the unqualified subject of the sentence.",
      },
      {
        lemma: "אֱלוֹהַּ",
        translit: "eloah",
        overlap: "Singular and plural of the same root; both name deity.",
        distinction:
          "אֱלוֹהַּ is the singular and is comparatively rare. אֱלֹהִים is the plural form used for the one God of Israel.",
        typicalUsage:
          "אֱלוֹהַּ is concentrated in Job and the Psalms, where the poetic register favours it. אֱלֹהִים appears across prose and poetry alike.",
        implication:
          "The plural form may carry a nuance of fullness or majesty — many grammarians treat it as a plural of majesty or an intensive plural — but it need not be read as a numerical claim.",
        ifReplaced:
          "The singular אֱלוֹהַּ in Genesis 1:1 would read as markedly poetic in a prose cosmogony, shifting the register of the whole chapter.",
      },
      {
        lemma: "יְהוָה",
        translit: "yhwh",
        overlap: "Both refer to the God of Israel and can stand as the subject of the same verbs.",
        distinction:
          "The tetragrammaton is the personal name, disclosed in Exodus 3:15; אֱלֹהִים is the appellative, the common noun for deity used as a title.",
        typicalUsage:
          "Genesis 1 uses אֱלֹהִים alone throughout. From Genesis 2:4b the narrative uses the compound יְהוָה אֱלֹהִים.",
        implication:
          "The switch between the two chapters is one of the most discussed features of Genesis. Using אֱלֹהִים in chapter 1 may keep the focus on God as creator of all, while the compound name in chapter 2 ties the account to Israel's covenant God.",
        ifReplaced:
          "Reading יְהוָה in Genesis 1:1 would foreground the covenant name from the first line, before it is narrated as revealed.",
      },
    ],
    examples: [
      {
        ref: "Genesis 1:1",
        englishSnippet: "In the beginning, God created the heavens and the earth.",
        originalSnippet: "בְּרֵאשִׁית בָּרָא אֱלֹהִים",
        highlightLemma: "אֱלֹהִים",
      },
      {
        ref: "Exodus 20:3",
        englishSnippet: "You shall have no other gods before me.",
        originalSnippet: "לֹא יִהְיֶה־לְךָ אֱלֹהִים אֲחֵרִים",
        highlightLemma: "אֱלֹהִים",
        note: "The same plural form names 'other gods' here, which shows how much the singular verb agreement does in Genesis 1.",
      },
    ],
  },

  רוּחַ: {
    lemma: "רוּחַ",
    translit: "ruach",
    pronunciation: "/ˈruaħ/",
    morphSummary: "Noun, feminine singular.",
    glosses: ["spirit", "wind", "breath"],
    shortDef:
      "One word for moving air and the life it carries: wind, breath, and spirit are not separate meanings but a single image. Genesis 1:2 uses it of God's presence over the deep.",
    neighbours: [
      {
        lemma: "נְשָׁמָה",
        translit: "neshamah",
        overlap: "Both denote the breath that animates a living creature.",
        distinction:
          "נְשָׁמָה is breath as the gift of life — the 'breath of life' breathed into the human in Genesis 2:7. It is concrete and rarely means 'wind'. רוּחַ is broader: wind, breath, disposition, and the Spirit of God.",
        typicalUsage:
          "נְשָׁמָה appears about two dozen times, mostly in poetry and in the creation and anthropology texts. רוּחַ is far more frequent and far more various.",
        implication:
          "Genesis 1 could have said God's נְשָׁמָה hovered over the waters. Choosing רוּחַ keeps the wind/breath/Spirit ambiguity open, which the hovering image exploits.",
        ifReplaced:
          "נְשָׁמָה would make the image strictly about the life-breath given to creatures, weakening the picture of wind moving over water.",
      },
      {
        lemma: "נֶפֶשׁ",
        translit: "nephesh",
        overlap:
          "Both are sometimes translated 'soul' or 'spirit' and both concern the life of a creature.",
        distinction:
          "נֶפֶשׁ is the whole living self — throat, appetite, life, person. רוּחַ is the moving breath or wind, and can be God's own Spirit.",
        typicalUsage:
          "נֶפֶשׁ is the ordinary anthropological term, used hundreds of times. רוּחַ is more often divine or meteorological.",
        implication:
          "רוּחַ in Genesis 1:2 may present God's own moving presence rather than the life of a creature.",
        ifReplaced:
          "'וְנֶפֶשׁ אֱלֹהִים' would be a strange expression, since נֶפֶשׁ is creature-language. The swap is nearly impossible, which itself shows the two words are not freely interchangeable.",
      },
      {
        lemma: "הֶבֶל",
        translit: "hevel",
        overlap: "Both denote air or breath, and both can carry a note of transience.",
        distinction:
          "הֶבֶל is vapour — what passes, what is futile. רוּחַ is the moving air itself, which can be vigorous and purposive.",
        typicalUsage:
          "הֶבֶל is the keyword of Ecclesiastes. רוּחַ is widespread and only occasionally carries the futility note (e.g. 'striving after wind').",
        implication:
          "Genesis uses the substantial, moving term rather than the vanishing one; the Spirit is not depicted as breath that dissipates.",
        ifReplaced:
          "הֶבֶל in Genesis 1:2 would import Ecclesiastes' vocabulary of futility into the opening of creation.",
      },
    ],
    examples: [
      {
        ref: "Genesis 1:2",
        englishSnippet:
          "The earth was formless and empty… and God's Spirit was hovering over the surface of the waters.",
        originalSnippet: "וְרוּחַ אֱלֹהִים מְרַחֶפֶת עַל־פְּנֵי הַמָּיִם",
        highlightLemma: "רוּחַ",
      },
      {
        ref: "Ezekiel 37:9",
        englishSnippet: "Come from the four winds, breath, and breathe on these slain.",
        originalSnippet: "מֵאַרְבַּע רוּחוֹת בֹּאִי הָרוּחַ",
        highlightLemma: "רוּחַ",
        note: "Wind and life-breath are the same word here, which is hard to reproduce in English.",
      },
    ],
  },

  בָּרָא: {
    lemma: "בָּרָא",
    translit: "bara",
    pronunciation: "/baˈraʔ/",
    morphSummary: "Verb, Qal perfect 3rd person masculine singular.",
    glosses: ["to create", "to shape (by divine action)"],
    shortDef:
      "A creation verb used in the Hebrew Bible only with God as its subject. It is not lexically restricted to creation out of nothing, but its subject is never a human craftsman.",
    neighbours: [
      {
        lemma: "עָשָׂה",
        translit: "asah",
        overlap: "Both describe God making the world, and Genesis 1 uses both.",
        distinction:
          "עָשָׂה is the ordinary verb 'do, make', used of human work and divine work alike. בָּרָא is reserved for divine agency.",
        typicalUsage:
          "Genesis 1 alternates: בָּרָא in verses 1 and 27, עָשָׂה in verses 7, 16, 25, and 31. Outside creation texts בָּרָא appears mostly in restoration oracles (Isa. 65:17).",
        implication:
          "The alternation may be stylistic, or it may mark the high points — the whole and humanity — with the weightier verb. Choosing בָּרָא for the opening sentence sets the register for the chapter.",
        ifReplaced:
          "'עָשָׂה אֱלֹהִים' would be perfectly intelligible, but it would lose the exclusively divine resonance and could make creation sound more like fabrication.",
      },
      {
        lemma: "יָצַר",
        translit: "yatsar",
        overlap:
          "Both are making-verbs used of God, and both can describe the formation of the world.",
        distinction:
          "יָצַר is the potter's verb: forming from existing material (Gen. 2:7). בָּרָא carries no such material implication, though it says nothing explicit about how the creating was done.",
        typicalUsage:
          "יָצַר is frequent in prophetic and poetic texts (Isa. 45:9–11). בָּרָא is rarer and concentrated in creation and new-creation passages.",
        implication:
          "Genesis 1's בָּרָא may foreground divine initiative rather than craft, while Genesis 2:7's יָצַר foregrounds intimate shaping.",
        ifReplaced:
          "יָצַר in Genesis 1:1 would import the potter image and arguably make pre-existent material more explicit than the text does.",
      },
    ],
    examples: [
      {
        ref: "Genesis 1:1",
        englishSnippet: "In the beginning, God created the heavens and the earth.",
        originalSnippet: "בְּרֵאשִׁית בָּרָא אֱלֹהִים",
        highlightLemma: "בָּרָא",
      },
      {
        ref: "Isaiah 65:17",
        englishSnippet: "For behold, I create new heavens and a new earth.",
        originalSnippet: "כִּי־הִנְנִי בוֹרֵא שָׁמַיִם חֲדָשִׁים",
        highlightLemma: "בָּרָא",
        note: "The same verb carries the promise of restoration, which suggests its force is not limited to origins.",
      },
    ],
  },

  אָמַר: {
    lemma: "אָמַר",
    translit: "amar",
    pronunciation: "/ʔaˈmar/",
    morphSummary: "Verb, Qal (wayyiqtol in narrative: וַיֹּאמֶר).",
    glosses: ["to say", "to declare", "to command (by context)"],
    shortDef:
      "The ordinary verb 'to say'. In Genesis 1 it introduces divine speech, and creation proceeds by what God says.",
    neighbours: [
      {
        lemma: "דִּבֶּר",
        translit: "dibber",
        overlap: "Both introduce speech, and both are rendered 'speak' or 'say' in English.",
        distinction:
          "דִּבֶּר (Piel) foregrounds the act or manner of speaking and often takes אֶל or a preposition. אָמַר normally introduces the content, usually followed by a clause or quotation.",
        typicalUsage:
          "Prophetic formulae favour דִּבֶּר ('the word of the LORD which he spoke'). Narrative dialogue favours אָמַר.",
        implication:
          "אָמַר in Genesis 1 keeps attention on the content of each decree — light, expanse, lights — rather than on the manner of delivery.",
        ifReplaced:
          "'וַיְדַבֵּר אֱלֹהִים' would sound like the opening of a prophetic speech formula, shifting the tone toward address to an audience.",
      },
      {
        lemma: "צִוָּה",
        translit: "tsivvah",
        overlap: "Both can introduce a divine directive that is expected to be carried out.",
        distinction:
          "צִוָּה is 'command', with a legislative or covenantal frame. אָמַר is neutral as to the force of what is said.",
        typicalUsage: "צִוָּה dominates legal and Deuteronomic contexts.",
        implication:
          "The creation decrees are effective speech rather than legislation; a command verb might over-legalise the scene.",
        ifReplaced:
          "צִוָּה would align creation with the covenant-law register and could suggest an audience already under obligation.",
      },
      {
        lemma: "קָרָא",
        translit: "qara",
        overlap: "Both are verbs of speech, and both appear in Genesis 1.",
        distinction:
          "קָרָא is 'call, name' and appears in the naming formulae of verses 5, 8, and 10. אָמַר introduces the creative utterance.",
        typicalUsage: "קָרָא clusters in naming, proclamation, and summons contexts.",
        implication:
          "The alternation of אָמַר and קָרָא in Genesis 1 may distinguish creating-by-speech from naming what has been made.",
        ifReplaced:
          "Using קָרָא for the decrees would blur that distinction and make creation sound like designation.",
      },
    ],
    examples: [
      {
        ref: "Genesis 1:3",
        englishSnippet: "God said, 'Let there be light,' and there was light.",
        originalSnippet: "וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר",
        highlightLemma: "אָמַר",
      },
      {
        ref: "Psalm 33:9",
        englishSnippet: "For he spoke, and it was done.",
        originalSnippet: "כִּי הוּא אָמַר וַיֶּהִי",
        highlightLemma: "אָמַר",
      },
    ],
  },

  רֵאשִׁית: {
    lemma: "רֵאשִׁית",
    translit: "reshit",
    pronunciation: "/reˈʃit/",
    morphSummary: "Noun, feminine singular construct (here with prefixed בְּ).",
    glosses: ["beginning", "firstfruits", "first and best part"],
    shortDef:
      "The first or best part of something: the opening of a sequence, or the firstfruits offered from a harvest. Not simply 'once upon a time'.",
    neighbours: [
      {
        lemma: "תְּחִלָּה",
        translit: "techillah",
        overlap: "Both mark a starting point.",
        distinction:
          "תְּחִלָּה is the more purely temporal 'beginning, start'. רֵאשִׁית carries the sense of the first and best portion and appears in offering laws.",
        typicalUsage:
          "תְּחִלָּה is common in later prose (Chronicles, Daniel). רֵאשִׁית appears in creation texts, wisdom (Prov. 1:7), and firstfruits legislation (Lev. 2:12).",
        implication:
          "רֵאשִׁית in Genesis 1:1 may suggest the opening as the generative firstfruits of everything, not merely a timestamp.",
        ifReplaced:
          "בִּתְחִלָּה would read as a plain temporal marker and lose the overtone of firstfruits and principle.",
      },
      {
        lemma: "קֶדֶם",
        translit: "qedem",
        overlap: "Both point to what lies before the present.",
        distinction:
          "קֶדֶם is 'east' as well as 'antiquity, from of old' — an orientation in space and in hoary time. רֵאשִׁית is a point of origin.",
        typicalUsage: "קֶדֶם appears in poetic texts about primeval days (Mic. 5:2; Ps. 74:12).",
        implication:
          "Genesis 1 uses the origin term rather than the antiquity term: the claim concerns the start of the created order, not merely that something is ancient.",
        ifReplaced:
          "מִקֶּדֶם would sound like a claim about remote antiquity rather than about the beginning of creation.",
      },
    ],
    examples: [
      {
        ref: "Genesis 1:1",
        englishSnippet: "In the beginning, God created the heavens and the earth.",
        originalSnippet: "בְּרֵאשִׁית בָּרָא אֱלֹהִים",
        highlightLemma: "רֵאשִׁית",
      },
      {
        ref: "Proverbs 1:7",
        englishSnippet: "The fear of the LORD is the beginning of knowledge.",
        originalSnippet: "יִרְאַת יְהוָה רֵאשִׁית דָּעַת",
        highlightLemma: "רֵאשִׁית",
        note: "Here the sense is closer to 'principle' or 'firstfruits' than to a point in time — the same ambiguity as Genesis 1:1.",
      },
    ],
  },

  טוֹב: {
    lemma: "טוֹב",
    translit: "tov",
    pronunciation: "/tˤov/",
    morphSummary: "Adjective, masculine singular.",
    glosses: ["good", "pleasing", "fit for purpose", "beneficial"],
    shortDef:
      "Not merely 'morally good'. In Genesis 1 it names what is fit for its purpose and pleasing to the one who sees it, in the recurring judgement 'God saw that it was good'.",
    neighbours: [
      {
        lemma: "יָפֶה",
        translit: "yafeh",
        overlap: "Both can be rendered 'beautiful' or 'good to look at'.",
        distinction:
          "יָפֶה is aesthetic — fair of form or appearance, used of people and buildings. טוֹב is broader: functional, moral, beneficial, and pleasant.",
        typicalUsage:
          "יָפֶה concentrates in descriptions of appearance. טוֹב ranges across wisdom, law, and everyday evaluation.",
        implication:
          "The Genesis 1 refrain uses טוֹב rather than יָפֶה: creation is declared fit and beneficial, not merely attractive.",
        ifReplaced:
          "כִּי־יָפֶה would make the refrain an aesthetic judgement and mute the note of purpose and blessing.",
      },
      {
        lemma: "נָעִים",
        translit: "na'im",
        overlap: "Both describe what is pleasant or agreeable.",
        distinction:
          "נָעִים is 'delightful, lovely', often of sound, company, or a place (Ps. 133:1). טוֹב evaluates worth and use.",
        typicalUsage: "נָעִים is poetic and comparatively rare.",
        implication:
          "Genesis uses the everyday evaluative adjective, which keeps the judgement anchored to created function rather than charm.",
        ifReplaced:
          "נָעִים would narrow the verdict to delight and lose the sense that the made thing works as it should.",
      },
      {
        lemma: "רַע",
        translit: "ra",
        overlap: "The two form the antonym pair that structures Genesis 2–3.",
        distinction:
          "רַע is 'bad, harmful, evil' — the counterpart of טוֹב in the fixed expression טוֹב וָרַע.",
        typicalUsage:
          "The pair appears in the tree of the knowledge of good and evil (Gen. 2:9, 17; 3:5) and throughout wisdom literature.",
        implication:
          "Using טוֹב in chapter 1 sets up the later contrast: the created order is evaluated positively before the tree enters the story.",
        ifReplaced:
          "Removing the evaluative note altogether — describing creation without טוֹב — would leave the reader without the chapter's central verdict.",
      },
    ],
    examples: [
      {
        ref: "Genesis 1:4",
        englishSnippet: "God saw the light, and saw that it was good.",
        originalSnippet: "וַיַּרְא אֱלֹהִים אֶת־הָאוֹר כִּי־טוֹב",
        highlightLemma: "טוֹב",
      },
      {
        ref: "Genesis 1:31",
        englishSnippet: "God saw everything that he had made, and behold, it was very good.",
        originalSnippet: "וְהִנֵּה־טוֹב מְאֹד",
        highlightLemma: "טוֹב",
        note: "The intensified final verdict gathers the seven refrains into one.",
      },
    ],
  },

  נֶפֶשׁ: {
    lemma: "נֶפֶשׁ",
    translit: "nephesh",
    pronunciation: "/ˈnɛfɛʃ/",
    morphSummary: "Noun, feminine singular (also treated as 'both' gender in the corpus data).",
    glosses: ["living being", "self", "life", "throat", "desire", "person"],
    shortDef:
      "The whole living creature, not a detachable soul. The word names life as embodied and desiring: the throat that needs, the self that lives.",
    neighbours: [
      {
        lemma: "רוּחַ",
        translit: "ruach",
        overlap: "Both are sometimes translated 'soul' or 'spirit', and both relate to life.",
        distinction:
          "רוּחַ is breath and wind, and can denote God's Spirit. נֶפֶשׁ is the living being or its life, and never means 'wind'.",
        typicalUsage:
          "נֶפֶשׁ is the ordinary word for a person or a life, used hundreds of times. רוּחַ is reserved for Spirit, wind, and disposition.",
        implication:
          "Genesis 2:7 calls the formed human a 'living נֶפֶשׁ' — a living creature — with the divine breath as what animates it.",
        ifReplaced:
          "'רוּחַ חַיָּה' would shift the claim toward 'a living spirit' and import a body/soul dualism the Hebrew does not require.",
      },
      {
        lemma: "לֵב",
        translit: "lev",
        overlap: "Both name the inner person in Hebrew anthropology.",
        distinction:
          "לֵב is the seat of thought, intention, and decision. נֶפֶשׁ is the living self and its appetite.",
        typicalUsage:
          "לֵב dominates Deuteronomy and the Psalms for interior life. נֶפֶשׁ covers life, person, and longing ('my soul thirsts').",
        implication:
          "Love 'with all your heart and all your נֶפֶשׁ' (Deut. 6:5) stacks the deliberative and the living-desiring dimensions rather than repeating one idea.",
        ifReplaced:
          "Replacing נֶפֶשׁ with לֵב in that command would collapse two dimensions of devotion into one.",
      },
      {
        lemma: "נְשָׁמָה",
        translit: "neshamah",
        overlap: "Both are tied to the breath of life.",
        distinction: "נְשָׁמָה is the breath itself. נֶפֶשׁ is the creature that lives by it.",
        typicalUsage: "נְשָׁמָה is rare; נֶפֶשׁ is ubiquitous.",
        implication:
          "Genesis 2:7 uses both in a single verse, distinguishing the breath given from the living being that results.",
        ifReplaced:
          "Using only נְשָׁמָה would describe the gift without describing what the human became.",
      },
    ],
    examples: [
      {
        ref: "Genesis 2:7",
        englishSnippet: "Man became a living soul.",
        originalSnippet: "וַיְהִי הָאָדָם לְנֶפֶשׁ חַיָּה",
        highlightLemma: "נֶפֶשׁ",
        note: "'Living soul' is the traditional rendering; 'living creature' is closer to the Hebrew idiom, which is also used of animals.",
      },
      {
        ref: "Psalm 42:2",
        englishSnippet: "As the deer pants for the water brooks, so my soul pants for you, God.",
        originalSnippet: "כֵּן נַפְשִׁי תַעֲרֹג אֵלֶיךָ",
        highlightLemma: "נֶפֶשׁ",
      },
    ],
  },

  יָדַע: {
    lemma: "יָדַע",
    translit: "yada",
    pronunciation: "/jaˈdaʕ/",
    morphSummary: "Verb, Qal perfect 3rd person masculine singular.",
    glosses: ["to know", "to recognize", "to experience", "to be acquainted with"],
    shortDef:
      "Knowledge as acquaintance and experience rather than detached information. It covers knowing a person, knowing a fact, and knowing in the sense of intimate relation.",
    neighbours: [
      {
        lemma: "בִּין",
        translit: "bin",
        overlap: "Both describe grasping something mentally.",
        distinction:
          "בִּין is 'understand, discern' — perceiving a distinction or a situation. יָדַע is knowing as acquaintance or experience, and is wider in scope.",
        typicalUsage:
          "בִּין is the wisdom-literature verb of insight. יָדַע is the everyday verb, used even for sexual knowledge (Gen. 4:1).",
        implication:
          "'The LORD knows' in narrative expresses relational acquaintance and attention, not merely possession of data.",
        ifReplaced:
          "'וְהָאָדָם בִּין אֶת־חַוָּה' would be incoherent in Genesis 4:1, which shows the two verbs are not interchangeable.",
      },
      {
        lemma: "נָכַר",
        translit: "nakar",
        overlap: "Both involve recognition.",
        distinction:
          "נָכַר is 'recognize, acknowledge' — often in the Hiphil, 'make known'. יָדַע includes recognition but also the possession of knowledge more broadly.",
        typicalUsage:
          "נָכַר appears in recognition scenes, such as Joseph's brothers in Genesis 42:7.",
        implication:
          "Choosing יָדַע for knowledge of God foregrounds relationship rather than mere recognition.",
        ifReplaced:
          "נָכַר would reduce the claim to acknowledgement and lose the note of sustained acquaintance.",
      },
      {
        lemma: "חָכַם",
        translit: "chakham",
        overlap: "Both belong to the field of knowing and understanding.",
        distinction:
          "חָכַם is skill and competence in living — practical wisdom. יָדַע is the broader, more basic verb of knowing.",
        typicalUsage:
          "חָכַם and its cognates dominate Proverbs. יָדַע appears everywhere, including narrative and law.",
        implication:
          "The knowledge the prophets and psalmists prize is framed with יָדַע, which suggests it is relational before it is technical.",
        ifReplaced:
          "חָכַם would make the claim about skill in living rather than about knowing God.",
      },
    ],
    examples: [
      {
        ref: "Genesis 4:1",
        englishSnippet: "The man knew Eve his wife.",
        originalSnippet: "וְהָאָדָם יָדַע אֶת־חַוָּה אִשְׁתּוֹ",
        highlightLemma: "יָדַע",
        note: "The same verb covers knowing a fact and knowing a person; English usually needs two different verbs.",
      },
      {
        ref: "Jeremiah 31:34",
        englishSnippet: "They will all know me, from their least to their greatest.",
        originalSnippet: "כִּי כוּלָּם יֵדְעוּ אוֹתִי",
        highlightLemma: "יָדַע",
      },
    ],
  },

  שָׁלוֹם: {
    lemma: "שָׁלוֹם",
    translit: "shalom",
    pronunciation: "/ʃaˈlom/",
    morphSummary: "Noun, masculine singular.",
    glosses: ["peace", "wholeness", "welfare", "completeness"],
    shortDef:
      "Not only the absence of conflict. שָׁלוֹם names completeness, well-being, and right relation — the state in which things are as they should be.",
    neighbours: [
      {
        lemma: "שֶׁקֶט",
        translit: "sheqet",
        overlap: "Both describe calm.",
        distinction:
          "שֶׁקֶט is quiet, stillness, the absence of disturbance (Isa. 30:15). שָׁלוֹם is positive wholeness, not merely stillness.",
        typicalUsage:
          "שֶׁקֶט is rare and poetic. שָׁלוֹם appears in greetings, treaties, and blessings.",
        implication:
          "The priestly blessing asks for שָׁלוֹם, not merely for calm: it asks that Israel be set whole.",
        ifReplaced: "'וְיָשֵׂם לְךָ שֶׁקֶט' would promise quiet rather than well-being.",
      },
      {
        lemma: "מְנוּחָה",
        translit: "menuchah",
        overlap: "Both suggest rest and settledness.",
        distinction:
          "מְנוּחָה is rest from labour, or a resting place (Ps. 95:11). שָׁלוֹם is relational completeness.",
        typicalUsage:
          "מְנוּחָה appears in wilderness and land-rest contexts. שָׁלוֹם in blessing and treaty language.",
        implication:
          "The Aaronic blessing's שָׁלוֹם concerns the whole of life under God's favour, not a pause from work.",
        ifReplaced:
          "מְנוּחָה would make the blessing a promise of rest, narrowing its scope considerably.",
      },
      {
        lemma: "שָׁלֵם",
        translit: "shalem",
        overlap:
          "Same root: complete, whole, at peace; the adjective and the noun share a semantic core.",
        distinction:
          "The adjective describes a state of completeness (or a whole offering). The noun names the condition itself.",
        typicalUsage: "שָׁלֵם is rare as an adjective; שָׁלוֹם is the dominant form.",
        implication:
          "The root link is worth noticing: peace is wholeness, from the same root as the verb 'to be complete, to repay'.",
        ifReplaced:
          "The adjective would describe a single whole thing rather than the settled condition of a relationship.",
      },
    ],
    examples: [
      {
        ref: "Numbers 6:26",
        englishSnippet: "The LORD lift up his face toward you, and give you peace.",
        originalSnippet: "יִשָּׂא יְהוָה פָּנָיו אֵלֶיךָ וְיָשֵׂם לְךָ שָׁלוֹם",
        highlightLemma: "שָׁלוֹם",
      },
      {
        ref: "Isaiah 57:19",
        englishSnippet: "Peace, peace, to him who is far off and to him who is near.",
        originalSnippet: "שָׁלוֹם שָׁלוֹם לָרָחוֹק וְלַקָּרוֹב",
        highlightLemma: "שָׁלוֹם",
        note: "The doubling intensifies the claim: wholeness for those outside the circle as well as within.",
      },
    ],
  },

  חֵסֵד: {
    lemma: "חֵסֵד",
    translit: "hesed",
    pronunciation: "/ˈħɛsɛd/",
    morphSummary: "Noun, masculine singular.",
    glosses: ["steadfast love", "covenant loyalty", "kindness", "mercy"],
    shortDef:
      "The loyal, generous commitment one party owes another within a relationship. Often translated 'steadfast love'; no single English word covers both the obligation and the warmth.",
    neighbours: [
      {
        lemma: "רַחֲמִים",
        translit: "rachamim",
        overlap: "Both name God's merciful disposition toward people.",
        distinction:
          "רַחֲמִים is compassion — the visceral, womb-like pity for the weak (from רֶחֶם, 'womb'). חֵסֵד is loyal commitment that acts for the other's good.",
        typicalUsage:
          "The pair appears together in Exodus 34:6 and Psalm 103:8. רַחֲמִים is grammatically plural, which intensifies it.",
        implication:
          "Exodus 34:6 stacks חֵסֵד and רַחֲמִים so that God's self-description holds obligation and tenderness together.",
        ifReplaced:
          "רַחֲמִים alone would stress pity for the helpless and lose the note of loyalty owed within a relationship.",
      },
      {
        lemma: "אֶמֶת",
        translit: "emet",
        overlap: "Pairs with חֵסֵד in the fixed expression 'steadfast love and faithfulness'.",
        distinction:
          "אֶמֶת is reliability, truth, firmness. חֵסֵד is the loyal generosity that is expressed.",
        typicalUsage: "חֶסֶד וֶאֱמֶת is a set pair, especially in the Psalms and Proverbs.",
        implication:
          "The two words together may mean 'loyal love that can be relied upon' — a single compound idea rather than two separate virtues.",
        ifReplaced:
          "אֶמֶת alone would assert reliability without naming the generosity that makes it worth trusting.",
      },
      {
        lemma: "חֵן",
        translit: "chen",
        overlap: "Both can be translated 'favour' or 'grace'.",
        distinction:
          "חֵן is favour freely given or found, often in the eyes of a superior (Gen. 6:8). חֵסֵד presumes an existing relationship with obligations.",
        typicalUsage:
          "חֵן appears in narrative formulae ('found favour in the eyes of'). חֵסֵד in covenant and psalmic language.",
        implication:
          "A plea can lean on חֵן where it asks for undeserved favour and on חֵסֵד where it appeals to covenant loyalty.",
        ifReplaced:
          "חֵן would make the appeal a request for unmerited kindness rather than an appeal to an existing bond.",
      },
    ],
    examples: [
      {
        ref: "Exodus 34:6",
        englishSnippet:
          "The LORD, the LORD, a God merciful and gracious, slow to anger, abounding in steadfast love and faithfulness.",
        originalSnippet: "יְהוָה יְהוָה אֵל רַחוּם וְחַנּוּן",
        highlightLemma: "חֵסֵד",
        note: "The creed-like formula continues 'abounding in חֵסֵד and אֶמֶת' — the pair is the heart of God's self-description.",
      },
      {
        ref: "Psalm 136:1",
        englishSnippet:
          "Give thanks to the LORD, for he is good, for his steadfast love endures forever.",
        originalSnippet: "הוֹדוּ לַיהוָה כִּי־טוֹב כִּי לְעוֹלָם חַסְדּוֹ",
        highlightLemma: "חֵסֵד",
        note: "The refrain repeats in every verse of the psalm, which suggests חֵסֵד is being treated as God's defining attribute.",
      },
    ],
  },

  קָדוֹשׁ: {
    lemma: "קָדוֹשׁ",
    translit: "qadosh",
    pronunciation: "/qaˈdoʃ/",
    morphSummary: "Adjective, masculine singular.",
    glosses: ["holy", "set apart", "consecrated"],
    shortDef:
      "Set apart, consecrated, belonging to the divine sphere. Holiness in the Hebrew Bible is first about separation and belonging, and only secondarily about moral purity.",
    neighbours: [
      {
        lemma: "טָהוֹר",
        translit: "tahor",
        overlap: "Both describe what may approach God and be used in worship.",
        distinction:
          "טָהוֹר is ritually clean — fit for use. קָדוֹשׁ is set apart for God, which is a different axis: something can be clean without being holy.",
        typicalUsage:
          "טָהוֹר dominates the Levitical purity laws alongside טָמֵא. קָדוֹשׁ dominates the sanctuary, the divine name, and God himself.",
        implication:
          "Isaiah's thrice-repeated קָדוֹשׁ in the temple vision identifies set-apartness as God's defining attribute, not merely purity.",
        ifReplaced:
          "טָהוֹר in Isaiah 6:3 would make the seraphs' cry about ritual fitness rather than about the overwhelming otherness of God.",
      },
      {
        lemma: "קֹדֶשׁ",
        translit: "qodesh",
        overlap: "Same root; both name the holy.",
        distinction:
          "The noun names the sphere or thing set apart (the sanctuary, the holy place). The adjective characterises God and persons.",
        typicalUsage:
          "קֹדֶשׁ appears in cultic and architectural descriptions; קָדוֹשׁ especially in doxologies.",
        implication:
          "The adjectival form in Isaiah 6:3 predicates holiness of God directly rather than of a place.",
        ifReplaced:
          "The noun would name a location or institution instead of describing the one who is praised.",
      },
      {
        lemma: "חֵרֶם",
        translit: "herem",
        overlap: "Both concern something dedicated to God.",
        distinction:
          "חֵרֶם is devotion to destruction, the thing irrevocably given over. קָדוֹשׁ is dedication that preserves and separates.",
        typicalUsage:
          "חֵרֶם appears in conquest and vow texts (Josh. 6–7); קָדוֹשׁ in worship and law.",
        implication:
          "The two show that 'set apart for God' can mean either blessing or judgement depending on what is set apart.",
        ifReplaced: "חֵרֶם would turn the vision's praise into a sentence of destruction.",
      },
    ],
    examples: [
      {
        ref: "Isaiah 6:3",
        englishSnippet:
          "Holy, holy, holy is the LORD of Armies! The whole earth is full of his glory!",
        originalSnippet: "קָדוֹשׁ קָדוֹשׁ קָדוֹשׁ יְהוָה צְבָאוֹת",
        highlightLemma: "קָדוֹשׁ",
      },
      {
        ref: "Leviticus 19:2",
        englishSnippet: "You shall be holy, for I the LORD your God am holy.",
        originalSnippet: "קְדֹשִׁים תִּהְיוּ כִּי קָדוֹשׁ אֲנִי",
        highlightLemma: "קָדוֹשׁ",
        note: "The command derives Israel's holiness from God's, which is the logic behind the whole Holiness Code.",
      },
    ],
  },

  תּוֹרָה: {
    lemma: "תּוֹרָה",
    translit: "torah",
    pronunciation: "/toˈra/",
    morphSummary: "Noun, feminine singular.",
    glosses: ["instruction", "teaching", "law", "direction"],
    shortDef:
      "Primarily 'instruction' or 'teaching' — direction given by God, and also by priest, parent, or prophet. 'Law' is a narrower English rendering that can make it sound like a legal code.",
    neighbours: [
      {
        lemma: "מִצְוָה",
        translit: "mitsvah",
        overlap: "Both name divine requirements.",
        distinction:
          "מִצְוָה is a specific commandment, one item in a list. תּוֹרָה is the body of teaching, or instruction as a whole.",
        typicalUsage:
          "The pair appears in Deuteronomic and psalmic summaries ('his commandments and his statutes'). מִצְוָה is countable.",
        implication:
          "Psalm 1's delight is in תּוֹרָה, the whole instruction, not in individual commandments — a wider and more formative idea.",
        ifReplaced:
          "בְּמִצְוַת יְהוָה would focus the psalmist's devotion on a single command and lose the sense of a whole way of life.",
      },
      {
        lemma: "חֹק",
        translit: "choq",
        overlap: "Both belong to the vocabulary of divine instruction and law.",
        distinction:
          "חֹק is a statute or prescribed portion, an enacted rule, often tied to a fixed rite. תּוֹרָה is teaching with a directive character.",
        typicalUsage:
          "חֹק appears in priestly and Deuteronomic legislation; תּוֹרָה in narrative and wisdom framing.",
        implication:
          "Using תּוֹרָה frames the material as formative teaching rather than as a statute book.",
        ifReplaced: "חֹק would narrow the object of meditation to enacted rules.",
      },
      {
        lemma: "דָּבָר",
        translit: "davar",
        overlap: "Both can name divine communication, and both are rendered 'word' in English.",
        distinction:
          "דָּבָר is a word or a matter, often a specific utterance. תּוֹרָה is the collected instruction.",
        typicalUsage:
          "דָּבָר is extremely common; תּוֹרָה is concentrated in Deuteronomy, the Psalms, and prophetic texts.",
        implication:
          "Psalm 1 uses תּוֹרָה rather than the more general דָּבָר, naming the whole tradition as the object of meditation.",
        ifReplaced:
          "דָּבָר would make the psalmist meditate on a particular word rather than on the tradition as a whole.",
      },
    ],
    examples: [
      {
        ref: "Psalm 1:2",
        englishSnippet:
          "But his delight is in the LORD's law, and on his law he meditates day and night.",
        originalSnippet: "כִּי אִם בְּתוֹרַת יְהוָה חֶפְצוֹ",
        highlightLemma: "תּוֹרָה",
      },
      {
        ref: "Psalm 19:8",
        englishSnippet: "The LORD's law is perfect, restoring the soul.",
        originalSnippet: "תּוֹרַת יְהוָה תְּמִימָה מְשִׁיבַת נָפֶשׁ",
        highlightLemma: "תּוֹרָה",
        note: "'Restoring the soul' is the psalm's claim for instruction: it is formative, not merely regulatory.",
      },
    ],
  },
};
