/* Kodshim Quest — the halachic content.
   Everything the game teaches or tests lives here, with its sources. The
   Rambam citations follow the halacha numbering of the Mishneh Torah text in
   source-material/ (Hilchos Maaseh HaKorbanos = "MK"). */
window.Content = (function () {

  // ------------------------------------------------------------------
  // Sources (Hebrew text shown in the Sefer and after answers)
  // ------------------------------------------------------------------
  const SOURCES = {
    'MK 1:1': { he: 'כָּל הַקָּרְבָּנוֹת שֶׁל מִינֵי נֶפֶשׁ חַיָּה בָּאִין מֵחֲמִשָּׁה מִינִין בִּלְבַד. מִן הַבָּקָר וּמִן הַכְּבָשִׂים וּמִן הָעִזִּים וּמִן הַתּוֹרִים וּמִן בְּנֵי הַיּוֹנָה.', en: 'All offerings of living creatures come from five species only: cattle, sheep, goats, turtledoves and young pigeons.' },
    'MK 1:2': { he: 'וְכָל הַקָּרְבָּנוֹת בֵּין שֶׁל צִבּוּר בֵּין שֶׁל יָחִיד אַרְבָּעָה מִינִין. עוֹלָה. וְחַטָּאת. וְאָשָׁם. וּשְׁלָמִים.', en: 'All offerings, communal or individual, are of four kinds: olah, chatas, asham and shelamim.' },
    'MK 1:3': { he: 'וְעוֹד יֵשׁ שָׁם שְׁלֹשָׁה מִינֵי קָרְבַּן יָחִיד וְהֵם הַפֶּסַח. וְהַבְּכוֹר. וְהַמַּעֲשֵׂר.', en: 'There are three more kinds of individual offering: the pesach, the bechor and the maaser.' },
    'MK 1:4': { he: 'כָּל קָרְבָּנוֹת הַצִּבּוּר הֵן עוֹלָה אוֹ חַטָּאת. וְאֵין בְּקָרְבְּנוֹת הַצִּבּוּר שְׁלָמִים חוּץ מִשְּׁנֵי כְּבָשִׂים הַבָּאִים עִם לֶחֶם הַתְּנוּפָה בַּעֲצֶרֶת... וְאֵין הַצִּבּוּר מַקְרִיבִין אָשָׁם לְעוֹלָם וְלֹא עוֹף.', en: 'All communal offerings are an olah or a chatas. The community brings no shelamim except the two lambs that come with the loaves on Shavuos; the community never brings an asham, nor a bird.' },
    'MK 1:8': { he: 'כָּל עוֹלַת בְּהֵמָה אֵינָהּ בָּאָה אֶלָּא מִן הַזְּכָרִים בִּלְבַד. וְהִיא בָּאָה מִן הַכְּבָשִׂים וּמִן הָעִזִּים וּמִן הַבָּקָר בֵּין גְּדוֹלִים בֵּין קְטַנִּים. וּמִן הַתּוֹרִים וּבְנֵי יוֹנָה וְאֶחָד בָּהֶן הַזָּכָר וְהַנְּקֵבָה.', en: 'An animal olah comes only from males: sheep, goats or cattle, large or small. A bird olah comes from turtledoves or young pigeons, male or female alike.' },
    'MK 1:9': { he: 'הַחַטָּאת בָּאָה מֵחֲמֵשֶׁת הַמִּינִים הָאֵלּוּ מִן הַזְּכָרִים וּמִן הַנְּקֵבוֹת מִן הַגְּדוֹלִים וּמִן הַקְּטַנִּים.', en: 'A chatas comes from all five species, male or female, large or small.' },
    'MK 1:10': { he: 'הָאָשָׁם אֵינוֹ בָּא אֶלָּא מִזִּכְרֵי כְּבָשִׂים בִּלְבַד. יֵשׁ אָשָׁם בָּא מִגְּדוֹלֵי מִין זֶה וְיֵשׁ אָשָׁם בָּא מִן הַקְּטַנִּים.', en: 'An asham comes only from male sheep. Some ashamos come from grown ones (a ram) and some from young ones (a lamb).' },
    'MK 1:11': { he: 'הַשְּׁלָמִים בָּאִים מִן הַכְּבָשִׂים וּמִן הָעִזִּים וּמִן הַבָּקָר מִזְּכָרִים וּמִנְּקֵבוֹת מִן הַגְּדוֹלִים וּמִן הַקְּטַנִּים. וְאֵין הָעוֹף בָּא שְׁלָמִים. הַקְּטַנִּים הֵם מִבֶּן שְׁמוֹנַת יָמִים עַד שָׁנָה תְּמִימָה מִיּוֹם לְיוֹם... וְהַגְּדוֹלִים בַּבָּקָר עַד שָׁלֹשׁ שָׁנִים שְׁלֵמוֹת מִיּוֹם לְיוֹם. וּבַצֹּאן עַד שְׁתֵּי שָׁנִים שְׁלֵמוֹת מִיּוֹם לְיוֹם. יוֹתֵר עַל זֶה הֲרֵי הוּא זָקֵן וְאֵין מַקְרִיבִין אוֹתוֹ.', en: 'Shelamim come from sheep, goats or cattle, male or female, large or small; no bird is brought as shelamim. "Small" is from eight days to a full year, day for day. "Large": cattle up to three full years, sheep and goats up to two full years. Older than that it is zaken and is not offered.' },
    'MK 1:12': { he: 'אַף עַל פִּי שֶׁכָּל הַקָּרְבָּנוֹת כְּשֵׁרִין מִיּוֹם הַשְּׁמִינִי וָהָלְאָה אֵין מַקְרִיבִין לְכַתְּחִלָּה אֶלָּא מִיּוֹם שְׁלֹשִׁים וָהָלְאָה. חוּץ מִן הַבְּכוֹר וּמִן הַפֶּסַח וּמִן הַמַּעֲשֵׂר.', en: 'Although every offering is valid from the eighth day on, one does not offer it lechatchilah before the thirtieth day, except the bechor, the pesach and the maaser.' },
    'MK 1:13': { he: 'שָׁעוֹת מוֹנִין לְקָדָשִׁים. וְאִם הוֹסִיפוּ שָׁעָה אַחַת אוֹ פָּחֲתוּ שָׁעָה פְּסוּלִין... אֲפִלּוּ הָיָה בֶּן שָׁנָה בִּשְׁעַת שְׁחִיטָה וְהוֹסִיף עַל הַשָּׁנָה בִּשְׁעַת זְרִיקָה נִפְסַל.', en: 'Hours are counted for kodashim: one hour over or under the window disqualifies. Even if it was within its year at shechitah but crossed the line by the time of zerikah, it is pasul.' },
    'MK 1:14': { he: 'כָּל מָקוֹם שֶׁנֶּאֱמַר בַּתּוֹרָה כֶּבֶשׂ אוֹ כַּבְשָׂה אוֹ כְּבָשִׂים הֲרֵי אֵלּוּ בְּנֵי שָׁנָה. וְכָל מָקוֹם שֶׁנֶּאֱמַר אַיִל אוֹ אֵילִים הֵם הַזְּכָרִים בְּנֵי שְׁנָתַיִם. וּמֵאֵימָתַי יִקָּרֵא אַיִל מִשֶּׁיִּכָּנֵס בְּשָׁנָה שְׁנִיָּה אֶחָד וּשְׁלֹשִׁים יוֹם. אֲבָל בְּיוֹם שְׁלֹשִׁים אֵינוֹ כָּשֵׁר לֹא לְכֶבֶשׂ וְלֹא לָאַיִל וְהוּא הַנִּקְרָא פִּלְגָּס. וְכָל מָקוֹם שֶׁנֶּאֱמַר בּוֹ עֵגֶל הֲרֵי זֶה בֶּן שָׁנָה. פַּר בֶּן שְׁתַּיִם. שְׂעִיר עִזִּים בֶּן שָׁנָה. שָׂעִיר בֶּן שְׁתַּיִם. כָּל שָׁנָה שְׁנִיָּה הוּא נִקְרָא שָׂעִיר.', en: 'Wherever the Torah says keves, kavsah or kevasim: first year. Ayil: a male in its second year, from thirty-one days into the second year. Within those thirty days it is fit neither as a keves nor as an ayil, and is called a pilgas. Egel: first year; par: second year. Se\'ir izim: first year; sa\'ir: second year, all of it.' },
    'MK 1:15': { he: 'כָּל קָרְבְּנוֹת הַצִּבּוּר זְכָרִים... כָּל חַטַּאת יָחִיד נְקֵבָה וְתֵאָכֵל לַכֹּהֲנִים וְאֵינָהּ בָּאָה מִן הַבָּקָר. חוּץ מִשָּׁלֹשׁ חַטָּאוֹת. חַטַּאת נָשִׂיא שֶׁהִיא עֵז וְנֶאֱכֶלֶת. וְחַטַּאת כֹּהֵן מָשִׁיחַ שֶׁהוּא פַּר וְנִשְׂרֶפֶת... וְהַשְּׁלִישִׁי פַּר שֶׁמֵּבִיא כֹּהֵן גָּדוֹל בְּיוֹם הַכִּפּוּרִים.', en: 'All communal offerings are male. Every individual\'s chatas is female, is eaten by the kohanim, and does not come from cattle, except three: the nasi\'s (a male goat, eaten), the kohen mashiach\'s (a bull, burned) and the kohen gadol\'s bull on Yom Kippur.' },
    'MK 1:17': { he: 'וְכָל הָעוֹלוֹת וְהַחַטָּאוֹת וְהָאֲשָׁמוֹת וּשְׁנֵי כַּבְשֵׂי שְׁלָמִים שֶׁל עֲצֶרֶת נִקְרָאִים קָדְשֵׁי קָדָשִׁים. אֲבָל שְׁלָמִים שֶׁל יָחִיד וְהַבְּכוֹר וְהַמַּעֲשֵׂר וְהַפֶּסַח נִקְרָאִים קָדָשִׁים קַלִּים.', en: 'All olos, chataos, ashamos and the two shelamim lambs of Shavuos are called kodshei kodashim; an individual\'s shelamim, the bechor, the maaser and the pesach are called kodashim kalim.' },
    'MK 1:18': { he: 'הָאֵיבָרִים שֶׁשּׂוֹרְפִין אוֹתָן עַל גַּבֵּי הַמִּזְבֵּחַ... הֵן הַנִּקְרָאִין אֵימוּרִין... הַחֵלֶב אֲשֶׁר עַל הַקֶּרֶב... וּשְׁתֵּי הַכְּלָיוֹת וְחֵלֶב שֶׁעֲלֵיהֶן עִם הַחֵלֶב אֲשֶׁר עַל הַכְּסָלִים וְיוֹתֶרֶת הַכָּבֵד... וְאִם הָיָה הַקָּרְבָּן מִמִּין הַכְּבָשִׂים מוֹסִיף עַל אֵלּוּ הָאַלְיָה תְּמִימָה.', en: 'The parts burned on the altar are called eimurin: the fat on the innards, the two kidneys with their fat and the fat on the flanks, and the lobe of the liver. If the offering is a sheep, the whole fat tail (alyah) is added.' },
    'MK 5:2': { he: 'קָדְשֵׁי קָדָשִׁים אֵין שׁוֹחֲטִין אוֹתָן וְאֵין מְקַבְּלִין אֶת דָּמָן אֶלָּא בִּצְפוֹן הַמִּזְבֵּחַ... וְקָדָשִׁים קַלִּים שְׁחִיטָתָן וְקִבּוּל דָּמָן בְּכָל מָקוֹם מִן הָעֲזָרָה.', en: 'Kodshei kodashim are slaughtered, and their blood received, only north of the altar; kodashim kalim anywhere in the Azarah.' },
    'MK 6:1': { he: 'וְכֵיצַד מַעֲשֵׂה הָעוֹלָה. שׁוֹחֵט וְזוֹרֵק הַדָּם... וּמַפְשִׁיט וּמְנַתֵּחַ וּמַקְטִיר כָּל הַנְּתָחִים עַל גַּבֵּי הַמִּזְבֵּחַ שֶׁנֶּאֱמַר "וְהִקְטִיר הַכֹּהֵן אֶת הַכֹּל הַמִּזְבֵּחָה".', en: 'The olah: slaughter, cast the blood, flay, cut into pieces and burn all the pieces on the altar, as it says "the kohen shall burn it all on the altar".' },
    'MK 10:3': { he: 'וְאֵין חַטָּאת וְאָשָׁם וּשְׁיָרֵי מְנָחוֹת נֶאֱכָלִין אֶלָּא לְזִכְרֵי כְּהֻנָּה בָּעֲזָרָה.', en: 'Chatas, asham and the remainder of menachos are eaten only by male kohanim, in the Azarah.' },
    'MK 10:5': { he: 'וְכֻלָּן נֶאֱכָלִים בְּכָל הָעִיר... וְהוּא הַדִּין לְמַעֲשֵׂר וּפֶסַח שֶׁהֲרֵי הֵן קָדָשִׁים קַלִּים כִּשְׁלָמִים.', en: 'All of these (shelamim and the like) are eaten anywhere in the city, and so the maaser and the pesach, since they are kodashim kalim like shelamim.' },
    'MK 10:6': { he: 'הַשְּׁלָמִים נֶאֱכָלִים בְּיוֹם הַזְּבִיחָה וְכָל הַלַּיְלָה וְכָל יוֹם הַמָּחֳרָת עַד שֶׁתִּשְׁקַע הַחַמָּה... נֶאֱכָלִין לִשְׁנֵי יָמִים וְלַיְלָה אֶחָד.', en: 'Shelamim are eaten on the day of slaughter, that night and the next day until sunset: two days and one night.' },
    'MK 10:7': { he: 'אֲבָל הַתּוֹדָה אַף עַל פִּי שֶׁהִיא קָדָשִׁים קַלִּים אֵינָהּ נֶאֱכֶלֶת אֶלָּא בְּיוֹם הַזְּבִיחָה עִם הַלַּיְלָה... וְהוּא הַדִּין לְחַטָּאת וּלְאָשָׁם.', en: 'The todah, though kodashim kalim, is eaten only on the day of slaughter and the night that follows; so too the chatas and the asham.' },
    'Vayikra 1:2': { he: 'אָדָם כִּי־יַקְרִיב מִכֶּם קָרְבָּן לַה׳ מִן־הַבְּהֵמָה מִן־הַבָּקָר וּמִן־הַצֹּאן תַּקְרִיבוּ אֶת־קָרְבַּנְכֶם׃', en: 'When a person among you brings an offering to Hashem, from the animals, from the cattle or from the flock you shall bring your offering.' },
    'Vayikra 1:3': { he: 'אִם־עֹלָה קָרְבָּנוֹ מִן־הַבָּקָר זָכָר תָּמִים יַקְרִיבֶנּוּ׃', en: 'If his offering is an olah of cattle, he shall bring a male without blemish.' },
    'Vayikra 1:10': { he: 'וְאִם־מִן־הַצֹּאן קָרְבָּנוֹ מִן־הַכְּשָׂבִים אוֹ מִן־הָעִזִּים לְעֹלָה זָכָר תָּמִים יַקְרִיבֶנּוּ׃', en: 'If his offering is from the flock, of sheep or of goats, for an olah: a male without blemish.' },
    'Vayikra 1:14': { he: 'וְאִם מִן־הָעוֹף עֹלָה קָרְבָּנוֹ לַה׳ וְהִקְרִיב מִן־הַתֹּרִים אוֹ מִן־בְּנֵי הַיּוֹנָה אֶת־קָרְבָּנוֹ׃', en: 'If his offering to Hashem is an olah of birds, he shall bring his offering from turtledoves or from young pigeons.' },
    'Vayikra 1:9': { he: 'וְהִקְטִיר הַכֹּהֵן אֶת־הַכֹּל הַמִּזְבֵּחָה עֹלָה אִשֵּׁה רֵיחַ־נִיחוֹחַ לַה׳׃', en: 'The kohen shall burn it all on the altar: an olah, a fire-offering of pleasing aroma to Hashem.' },
    'Vayikra 1:11': { he: 'וְשָׁחַט אֹתוֹ עַל יֶרֶךְ הַמִּזְבֵּחַ צָפֹנָה לִפְנֵי ה׳׃', en: 'He shall slaughter it on the north side of the altar before Hashem.' },
    'Vayikra 3:1': { he: 'וְאִם־זֶבַח שְׁלָמִים קָרְבָּנוֹ אִם מִן־הַבָּקָר הוּא מַקְרִיב אִם־זָכָר אִם־נְקֵבָה תָּמִים יַקְרִיבֶנּוּ לִפְנֵי ה׳׃', en: 'If his offering is a shelamim, if he brings from the cattle, whether male or female, without blemish he shall bring it.' },
    'Vayikra 3:9': { he: 'חֶלְבּוֹ הָאַלְיָה תְמִימָה לְעֻמַּת הֶעָצֶה יְסִירֶנָּה...', en: 'Its fat, the whole fat tail, he shall remove close to the backbone...' },
    'Bamidbar 15:27': { he: 'וְאִם־נֶפֶשׁ אַחַת תֶּחֱטָא בִשְׁגָגָה וְהִקְרִיבָה עֵז בַּת־שְׁנָתָהּ לְחַטָּאת׃', en: 'If one person sins unintentionally, he shall bring a she-goat in her first year as a chatas.' },
    'MK 1:5': { he: 'קָרְבְּנוֹת הַצִּבּוּר הֵם שְׁנֵי תְּמִידִין שֶׁל כָּל יוֹם. וּמוּסְפֵי שַׁבָּתוֹת וְרָאשֵׁי חֳדָשִׁים וְהַמּוֹעֲדוֹת וּשְׂעִיר חַטָּאת שֶׁל יוֹם הַכִּפּוּרִים. וְכֵן אִם שָׁגְגוּ בֵּית דִּין וְהוֹרוּ בַּעֲבוֹדָה זָרָה מֵבִיא כָּל שֵׁבֶט וְשֵׁבֶט פַּר וְשָׂעִיר. הַפָּר עוֹלָה וְהַשָּׂעִיר חַטָּאת... וְאִם שָׁגְגוּ וְהוֹרוּ בִּשְׁאָר הַמִּצְוֹת מְבִיאִין פַּר לְחַטָּאת וְהוּא הַנִּקְרָא פַּר הֶעְלֵם דָּבָר שֶׁל צִבּוּר.', en: 'The communal offerings are the two daily tamid offerings, the musafim of Shabbos, Rosh Chodesh and the festivals, and the chatas goat of Yom Kippur. And if the beis din erred and ruled to permit idolatry, each tribe brings a bull and a goat: the bull an olah, the goat a chatas. If they erred in any other mitzvah, they bring a bull as a chatas, the par he\'elem davar of the community.' },
    'MK 1:6': { he: '...וְכֵן אֵיל הָעוֹלָה וּפַר הַחַטָּאת שֶׁמַּקְרִיב כֹּהֵן גָּדוֹל מִשֶּׁלּוֹ בְּיוֹם הַכִּפּוּרִים הֲרֵי הֵן קָרְבַּן יָחִיד. וּפַר זֶה הוּא הַנִּקְרָא פַּר יוֹם הַכִּפּוּרִים.', en: 'The ram for an olah and the bull for a chatas that the kohen gadol brings from his own funds on Yom Kippur are individual offerings. This bull is called the bull of Yom Kippur.' },
    'Shegagos 1:4': { he: '...אִם שָׁגַג בַּעֲבוֹדָה זָרָה מֵבִיא עֵז בַּת שְׁנָתָהּ לְחַטָּאת... אֲבָל אִם שָׁגַג בְּאַחַת מִשְּׁאָר אַרְבָּעִים וּשְׁתַּיִם אִם הָיָה הֶדְיוֹט מֵבִיא שְׂעִירַת עִזִּים אוֹ נְקֵבָה מִן הַכְּבָשִׂים... וְאִם כֹּהֵן מָשׁוּחַ הוּא מֵבִיא פַּר בֶּן בָּקָר לְחַטָּאת וְהוּא נִשְׂרָף.', en: 'One who worshipped idolatry by mistake brings a she-goat in her first year as a chatas. For any of the other forty-two sins, an ordinary person brings a female goat or a female sheep. A kohen mashiach brings a young bull as a chatas, and it is burned.' },
    'Vayikra 4:28': { he: 'וְהֵבִיא קָרְבָּנוֹ שְׂעִירַת עִזִּים תְּמִימָה נְקֵבָה עַל־חַטָּאתוֹ אֲשֶׁר חָטָא׃', en: 'He shall bring as his offering a female goat without blemish for the sin he committed.' },
    'Vayikra 4:32': { he: 'וְאִם־כֶּבֶשׂ יָבִיא קָרְבָּנוֹ לְחַטָּאת נְקֵבָה תְמִימָה יְבִיאֶנָּה׃', en: 'If he brings a sheep as his chatas, he shall bring a female without blemish.' },
    'Vayikra 5:15': { he: 'וְהֵבִיא אֶת־אֲשָׁמוֹ לַה׳ אַיִל תָּמִים מִן־הַצֹּאן בְּעֶרְכְּךָ כֶּסֶף־שְׁקָלִים בְּשֶׁקֶל־הַקֹּדֶשׁ לְאָשָׁם׃', en: 'He shall bring his asham to Hashem: a ram without blemish from the flock, by your valuation in silver shekels, for an asham.' },
    'Vayikra 7:8': { he: 'וְהַכֹּהֵן הַמַּקְרִיב אֶת־עֹלַת אִישׁ עוֹר הָעֹלָה אֲשֶׁר הִקְרִיב לַכֹּהֵן לוֹ יִהְיֶה׃', en: 'The kohen who offers a person\'s olah: the hide of the olah he offered shall be the kohen\'s.' },
    'Vayikra 22:20': { he: 'כֹּל אֲשֶׁר־בּוֹ מוּם לֹא תַקְרִיבוּ כִּי־לֹא לְרָצוֹן יִהְיֶה לָכֶם׃', en: 'Anything that has a blemish you shall not offer, for it will not be accepted for you.' },
    'Vayikra 22:27': { he: 'שׁוֹר אוֹ־כֶשֶׂב אוֹ־עֵז כִּי יִוָּלֵד וְהָיָה שִׁבְעַת יָמִים תַּחַת אִמּוֹ וּמִיּוֹם הַשְּׁמִינִי וָהָלְאָה יֵרָצֶה לְקָרְבַּן אִשֶּׁה לַה׳׃', en: 'When an ox, a sheep or a goat is born, it shall stay seven days with its mother; from the eighth day on it is acceptable as a fire-offering to Hashem.' },
    'Chullin 1:5': { he: 'כָּשֵׁר בַּתּוֹרִין פָּסוּל בִּבְנֵי יוֹנָה, כָּשֵׁר בִּבְנֵי יוֹנָה פָּסוּל בַּתּוֹרִין. תְּחִלַּת הַצִּהוּב בָּזֶה וּבָזֶה פָּסוּל.', en: 'What is fit in turtledoves is unfit in young pigeons, and what is fit in young pigeons is unfit in turtledoves (grown turtledoves, young pigeons). At the start of the yellowing of the neck feathers, both are unfit.' },
    'Issurei Mizbeach 3:1': { he: 'תַּמּוּת וְזַכְרוּת בִּבְהֵמָה, וְאֵין תַּמּוּת וְזַכְרוּת בָּעוֹפוֹת.', en: '(Chullin 23a, cited by the Rambam) "Blemish-free and male/female apply to animals, not to birds." The Rambam adds the limit: a bird whose wing has dried, whose eye is blinded or whose leg is severed (a missing limb) is unfit.' },
    'Zevachim 5:8': { he: 'הַבְּכוֹר נֶאֱכָל לַכֹּהֲנִים, וְהַמַּעֲשֵׂר לְכָל אָדָם... הַפֶּסַח אֵינוֹ נֶאֱכָל אֶלָּא בַלַּיְלָה, וְאֵינוֹ נֶאֱכָל אֶלָּא עַד חֲצוֹת, וְאֵינוֹ נֶאֱכָל אֶלָּא לִמְנוּיָו, וְאֵינוֹ נֶאֱכָל אֶלָּא צָלִי.', en: 'The bechor is eaten by kohanim, and the maaser by anyone. The pesach is eaten only at night, only until midnight, only by those registered for it, and only roasted.' },
    'Shekalim 5:3': { he: 'אַרְבָּעָה חוֹתָמוֹת הָיוּ בַּמִּקְדָּשׁ, וְכָתוּב עֲלֵיהֶן עֵגֶל, זָכָר, גְּדִי, חוֹטֵא. בֶּן עַזַּאי אוֹמֵר, חֲמִשָּׁה הָיוּ... עֵגֶל, זָכָר, גְּדִי, חוֹטֵא דַּל, וְחוֹטֵא עָשִׁיר.', en: 'There were four seals in the Mikdash, inscribed: egel, zachar, gedi, chotei. Ben Azzai says there were five: egel, zachar, gedi, chotei dal, and chotei ashir.' },
  };

  // ------------------------------------------------------------------
  // Animals (the Sefer's first chapter)
  // ------------------------------------------------------------------
  const ANIMALS = {
    egel:   { he: 'עֵגֶל', tr: 'egel', en: 'bull calf', species: 'cattle', sex: 'm', age: 'young', sprite: 'calf',
              facts: ['A male of the herd (cattle) in its first year ("ben shanah"), through its first birthday. It may be offered from day 8.', 'From its second year it is a par.'], src: ['MK 1:14'] },
    eglah:  { he: 'עֶגְלָה', tr: 'eglah', en: 'heifer calf', species: 'cattle', sex: 'f', age: 'young', sprite: 'calf',
              facts: ['A female of the herd in its first year.', 'She will grow up to be a parah.'], src: ['MK 1:14'] },
    par:    { he: 'פַּר', tr: 'par', alt: 'shor — שׁוֹר', en: 'bull', species: 'cattle', sex: 'm', age: 'adult', sprite: 'bull',
              facts: ['A male of the herd from its second year.', 'Cattle may be offered until three full years, day for day; older is zaken and is not offered.'], src: ['MK 1:6', 'MK 1:5', 'MK 1:14', 'MK 1:11', 'Shegagos 1:4'] },
    parah:  { he: 'פָּרָה', tr: 'parah', en: 'cow', species: 'cattle', sex: 'f', age: 'adult', sprite: 'cow',
              facts: ['A grown female of the herd.', 'Like male cattle, she may be offered until three full years.'], src: ['MK 1:11'] },
    keves:  { he: 'כֶּבֶשׂ', tr: 'keves', alt: 'kesev — כֶּשֶׂב', en: 'lamb (male, first year)', species: 'sheep', sex: 'm', age: 'young', sprite: 'lamb',
              facts: ['Wherever the Torah says keves it means a sheep in its first year.', 'After the year ends it is a pilgas for thirty days, then an ayil.'], src: ['MK 1:14', 'Vayikra 22:27'] },
    kivsah: { he: 'כִּבְשָׂה', tr: 'kivsah', alt: 'kisbah — כִּשְׂבָּה', en: 'ewe lamb (female, first year)', species: 'sheep', sex: 'f', age: 'young', sprite: 'lamb',
              facts: ['A female sheep in its first year.'], src: ['MK 1:14'] },
    ayil:   { he: 'אַיִל', tr: 'ayil', en: 'ram', species: 'sheep', sex: 'm', age: 'adult', sprite: 'ram',
              facts: ['A male sheep in its second year, from day 31 of that year.', 'Sheep may be offered until two full years; older is zaken.', 'Most ashamos call for an ayil.'], src: ['MK 1:14', 'MK 1:11'] },
    rachel: { he: 'רָחֵל', tr: 'rachel', en: 'ewe', species: 'sheep', sex: 'f', age: 'adult', sprite: 'ewe',
              facts: ['A grown female sheep. Of the four kinds she can only be a shelamim: an olah and an asham are male, and the individual\'s chatas is a sheep in its first year (a keves is a first-year animal).', 'The alyah (fat tail) of every sheep offering is burned with the eimurin.'], src: ['MK 1:11', 'MK 1:14', 'MK 1:18'] },
    gedi:   { he: 'גְּדִי', tr: 'gedi', alt: 'se\'ir izim — שְׂעִיר עִזִּים', en: 'kid (male, first year)', species: 'goat', sex: 'm', age: 'young', sprite: 'kid',
              facts: ['A male goat in its first year; the Torah calls it se\'ir izim.', 'Goats have no pilgas stage: the whole second year it is simply a sa\'ir.'], src: ['MK 1:14', 'MK 1:5'] },
    gediyah:{ he: 'גְּדִיָּה', tr: 'gediyah', alt: 'se\'irah — שְׂעִירָה', en: 'kid (female, first year)', species: 'goat', sex: 'f', age: 'young', sprite: 'kid',
              facts: ['A female goat in its first year: the se\'iras izim of an ordinary person\'s chatas.'], src: ['MK 1:14', 'Vayikra 4:28'] },
    sair:   { he: 'שָׂעִיר', tr: 'sa\'ir', alt: 'tayish — תַּיִשׁ', en: 'he-goat', species: 'goat', sex: 'm', age: 'adult', sprite: 'buck',
              facts: ['A male goat in its second year, all of it.', 'Goats may be offered until two full years; older is zaken.'], src: ['MK 1:14', 'MK 1:11'] },
    ez:     { he: 'עֵז', tr: 'ez', alt: 'se\'irah — שְׂעִירָה', en: 'she-goat', species: 'goat', sex: 'f', age: 'adult', sprite: 'nanny',
              facts: ['A grown female goat. Of the four kinds she can only be a shelamim: the individual\'s chatas must be "a she-goat in her first year", ez bas shenasah.', 'The word ez also names the goat species as a whole; the Rambam calls even the nasi\'s male goat "ez".'], src: ['MK 1:11', 'Bamidbar 15:27', 'MK 1:15'] },
    tor:    { he: 'תּוֹר', tr: 'tor', alt: 'pl. torim — תּוֹרִים', en: 'turtledove', species: 'turtledove', sprite: 'turtledove',
              facts: ['Fit only when grown: after the neck feathers turn golden (tzihuv).', 'Male or female alike. Ordinary blemishes do not disqualify a bird; a missing limb, a dried wing or a blinded eye does.'], src: ['MK 1:14', 'Chullin 1:5', 'Issurei Mizbeach 3:1'] },
    ben_yonah: { he: 'בֶּן יוֹנָה', tr: 'ben yonah', alt: 'pl. bnei yonah — בְּנֵי יוֹנָה', en: 'young pigeon', species: 'pigeon', sprite: 'pigeon',
              facts: ['Fit only while young: before the neck feathers turn golden.', 'At the very start of the yellowing, both turtledoves and pigeons are unfit.'], src: ['Chullin 1:5', 'MK 1:8'] },
    pilgas: { he: 'פִּלְגָּס', tr: 'pilgas', en: 'sheep in the first 30 days of its second year', species: 'sheep', sex: 'm', age: 'between', sprite: 'ram', bonus: true,
              facts: ['No longer a keves, not yet an ayil: fit as neither.', 'From day 31 of the second year it is an ayil.'], src: ['MK 1:14'] },
  };
  const ANIMAL_ORDER = ['egel', 'eglah', 'par', 'parah', 'keves', 'kivsah', 'ayil', 'rachel', 'gedi', 'gediyah', 'sair', 'ez', 'tor', 'ben_yonah', 'pilgas'];
  // Bonus sightings are separate from the altar animals and the gate's name count.
  const PASTURE_ONLY = {
    chicken: 'The only birds offered are turtledoves and young pigeons.',
    duck: 'A duck cannot be offered at any age. The two birds used are turtledoves and young pigeons.',
    deer: 'A deer is a kosher wild animal. The mammals offered are cattle, sheep and goats.',
    gazelle: 'A gazelle is a kosher wild animal. Its horns do not make it a goat.',
  };
  const SPECIES = {
    cattle: { he: 'בָּקָר', en: 'cattle', small: 'cattle' },
    sheep: { he: 'כְּבָשִׂים', en: 'sheep', small: 'sheep' },
    goat: { he: 'עִזִּים', en: 'goat', small: 'goat' },
    turtledove: { he: 'תּוֹרִים', en: 'turtledove', small: 'bird' },
    pigeon: { he: 'בְּנֵי יוֹנָה', en: 'pigeon', small: 'bird' },
  };

  // ------------------------------------------------------------------
  // Korbanos (the Sefer's second chapter)
  // ------------------------------------------------------------------
  const KORBANOS = {
    olah: { he: 'עוֹלָה', tr: 'olah', en: 'burnt offering', kedushah: 'kk',
      facts: ['From the cattle, sheep or goats: males only, young or grown. Or from turtledoves and young pigeons, either sex.',
              'Entirely burned on the mizbeach; nothing is eaten. Only the hide goes to the kohanim.',
              'Kodshei kodashim: slaughtered north of the mizbeach.'], src: ['MK 1:8', 'Vayikra 1:3', 'MK 6:1', 'Vayikra 7:8', 'MK 5:2'] },
    chatat: { he: 'חַטָּאת', tr: 'chatas', en: 'sin offering', kedushah: 'kk',
      facts: ['Brought for an unintentional sin whose deliberate violation carries kares.',
              'The category spans all five species, male or female; but an ordinary person\'s standard chatas is a female sheep or goat in its first year (a kivsah or a se\'irah), never cattle. Three exceptions: the nasi (first-year male goat), the kohen mashiach and the kohen gadol on Yom Kippur (bulls).',
              'Kodshei kodashim: slaughtered in the north; eaten by male kohanim in the Azarah, on the day of slaughter and that night.'], src: ['MK 1:9', 'MK 1:15', 'Vayikra 4:28', 'Bamidbar 15:27', 'MK 10:3', 'MK 10:7'] },
    asham: { he: 'אָשָׁם', tr: 'asham', en: 'guilt offering', kedushah: 'kk',
      facts: ['Only from male sheep: a ram (ayil) for most ashamos, a lamb (keves) for the asham of a nazir and of a metzora.',
              'Brought for specific cases: me\'ilah, a false oath over money, a doubtful chatas, a shifchah charufah, and in the purification of a nazir and a metzora.',
              'Kodshei kodashim: north; eaten by male kohanim in the Azarah, a day and a night.'], src: ['MK 1:10', 'Vayikra 5:15', 'MK 10:3', 'MK 10:7'] },
    shelamim: { he: 'שְׁלָמִים', tr: 'shelamim', en: 'peace offering', kedushah: 'kalim',
      facts: ['From cattle, sheep or goats, male or female, young or grown. Never from birds.',
              'The eimurin are burned; the chazeh and shok go to the kohanim; the rest is eaten by the owners.',
              'Kodashim kalim: slaughtered anywhere in the Azarah; eaten anywhere in Yerushalayim by anyone tahor, for two days and a night. A todah: only a day and a night.'], src: ['MK 1:11', 'Vayikra 3:1', 'MK 5:2', 'MK 10:5', 'MK 10:6', 'MK 10:7'] },
    pesach: { he: 'פֶּסַח', tr: 'pesach', en: 'paschal offering', kedushah: 'kalim', brief: true,
      facts: ['One of the three further individual offerings (with the bechor and the maaser).', 'A male lamb or kid in its first year. Kodashim kalim.', 'Eaten roasted, only by those registered for it, that night until midnight.'], src: ['MK 1:3', 'MK 1:17', 'Zevachim 5:8'] },
    bechor: { he: 'בְּכוֹר', tr: 'bechor', en: 'firstborn', kedushah: 'kalim', brief: true,
      facts: ['A male that opens its mother\'s womb; holy from birth; given to a kohen.', 'Kodashim kalim. Eaten by kohanim and their households, anywhere in Yerushalayim, for two days and a night.', 'May be offered from the eighth day even lechatchilah.'], src: ['MK 1:3', 'MK 1:12', 'MK 1:17', 'Zevachim 5:8'] },
    maaser: { he: 'מַעֲשֵׂר בְּהֵמָה', tr: 'maaser beheimah', en: 'animal tithe', kedushah: 'kalim', brief: true,
      facts: ['Every tenth animal born to the herd or flock.', 'Kodashim kalim. Eaten by anyone tahor, anywhere in Yerushalayim, for two days and a night.', 'May be offered from the eighth day even lechatchilah.'], src: ['MK 1:3', 'MK 1:12', 'MK 1:17', 'Zevachim 5:8'] },
  };
  const KORBAN_ORDER = ['olah', 'chatat', 'asham', 'shelamim', 'pesach', 'bechor', 'maaser'];

  const SEALS = {
    egel: { he: 'עֵגֶל', en: 'Egel seal', level: 1, desc: 'Earned at Sha\'ar HaTzon: the five species, their names and ages.' },
    zachar: { he: 'זָכָר', en: 'Zachar seal', level: 2, desc: 'Earned at the Azarah gate: the four korbanos, their species and sanctity.' },
    gedi: { he: 'גְּדִי', en: 'Gedi seal', level: 3, desc: 'Earned in the Court of the Pilgrims for helping pilgrims choose the right offerings.' },
    chotei: { he: 'חוֹטֵא', en: 'Chotei seal', level: 4, desc: 'Olah, chatas and asham in detail. Coming soon.' },
    dal: { he: 'דַּל', en: 'Dal seal', level: 5, desc: 'Communal offerings and kodashim kalim. Coming soon.' },
  };

  // ------------------------------------------------------------------
  // Lessons: what the NPCs teach, a few short lines at a time. Each part ends
  // with one quick check. The lesson goes into the journal after its last part.
  // ------------------------------------------------------------------
  const LESSONS = {
    rank: { who: 'Ezra the scribe', title: 'A king and a shepherd', src: 'Vayikra 4:22–35',
      parts: [
        { lines: [
          'A shepherd and a king each owe a standard chatas. I mixed up their orders!',
          'The shepherd brings a female goat or a ewe lamb.',
          'The king, the NASI, brings a male goat in its first year.',
          'Rich or poor, a standard chatas stays the same.',
        ], check: { q: 'Who gets the male goat?', yes: 'The king', no: ['The shepherd'], why: 'The shepherd’s chatas is female.' } },
      ],
      journal: 'Standard chatas in these cases • Ordinary individual: female goat or ewe lamb. Nasi (king): male goat in its first year. The standard chatas does not change with a person\'s means. See Vayikra 4:22–35.' },
    means: { who: 'Natan', title: 'An oath and an empty purse', src: 'Vayikra 5:4–13',
      parts: [
        { lines: [
          'I forgot my oath and broke it. Now I owe a korban OLEH VEYORED.',
          'That means it depends on what I can afford.',
          'If I have enough, I bring a female goat or a ewe lamb as a chatas.',
        ], check: { q: 'Natan has enough money. What can he bring?', yes: 'A ewe lamb', no: ['Two pigeons'], why: 'He can afford an animal from the flock.' } },
        { lines: [
          'Is that too much? Then two turtledoves or two young pigeons.',
          'One is a chatas and one is an olah.',
          'Are even birds too much? Then a tenth of an ephah of fine flour, as a chatas.',
          'With no oil and no frankincense.',
        ], check: { q: 'Natan can’t afford even birds. What does he bring?', yes: 'Plain fine flour', no: ['Fine flour with oil'], why: 'His flour takes no oil.' } },
      ],
      journal: 'Oath case • Female goat or ewe lamb as chatas. If too costly, two turtledoves or two young pigeons (chatas + olah). If even birds cost too much, 1/10 ephah fine flour without oil or frankincense. Vayikra 5:4–13.' },
    birth: { who: 'Miriam', title: 'After childbirth', src: 'Vayikra 12:6–8',
      parts: [
        { lines: [
          'My sister had a baby! Her days of purification are over.',
          'Now she brings two korbanos.',
          'A lamb in its first year is her olah.',
          'A young pigeon or a turtledove is her chatas.',
        ], check: { q: 'Which one is the olah?', yes: 'The lamb', no: ['The bird'], why: 'The bird is her chatas.' } },
        { lines: [
          'What if a lamb costs too much?',
          'Then she brings two young pigeons or two turtledoves.',
          'One is an olah and one is a chatas.',
          'She doesn’t have a flour choice.',
        ], check: { q: 'She can’t afford a lamb. What does she bring?', yes: 'Two birds', no: ['One bird', 'Flour'], why: 'She needs two birds: an olah and a chatas.' } },
      ],
      journal: 'After childbirth • First-year lamb as olah + young pigeon or turtledove as chatas. If the lamb is too costly, two young pigeons or two turtledoves (olah + chatas). No flour option. Vayikra 12:6–8.' },
    nazir: { who: 'Elkanah the nazir', title: 'The end of a nazir\'s term', src: 'Bamidbar 6:9–14',
      parts: [
        { lines: [
          'I finished my time as a NAZIR, and I stayed tahor. I bring three animals.',
          'A male lamb in its first year is my olah.',
          'A ewe lamb in her first year is my chatas.',
          'A ram is my shelamim.',
        ], check: { q: 'Which one is his shelamim?', yes: 'The ram', no: ['The ewe lamb'], why: 'The ewe lamb is his chatas.' } },
        { lines: [
          'What if a nazir becomes tamei from a dead body?',
          'He brings two turtledoves or two young pigeons: a chatas and an olah.',
          'He also brings a male lamb in its first year, as an asham.',
          'Then he starts his count over.',
        ], check: { q: 'What is his lamb for?', yes: 'An asham', no: ['An olah'], why: 'One of the birds is his olah.' } },
      ],
      journal: 'Nazir who finished • Male first-year lamb (olah), first-year ewe lamb (chatas), ram (shelamim). Nazir who became tamei • Two turtledoves or two young pigeons (chatas + olah), and a male first-year lamb (asham). Bamidbar 6:9–14.' },
    metzora: { who: 'Gershon', title: 'A metzora comes back', src: 'Vayikra 14:10–22',
      parts: [
        { lines: [
          'My TZARAAS has healed! On day eight of my purification, I bring three animals.',
          'One male lamb is an asham. Another male lamb is an olah.',
          'A ewe lamb in her first year is my chatas.',
        ], check: { q: 'How many male lambs does he bring?', yes: 'Two', no: ['One'], why: 'One is an asham and one is an olah.' } },
        { lines: [
          'What if I couldn’t afford all that?',
          'I’d still need a male lamb for the asham.',
          'Two turtledoves or two young pigeons would replace the others: a chatas and an olah.',
        ], check: { q: 'Which one is always a lamb?', yes: 'The asham', no: ['The olah'], why: 'The olah can be a bird if he can’t afford a lamb.' } },
      ],
      journal: 'Metzora • Two male lambs (asham + olah) and a first-year ewe lamb (chatas). If that is too costly: one male lamb (asham) and two turtledoves or two young pigeons (chatas + olah). The asham is always a lamb. Vayikra 14:10–22.' },
    meilah: { who: 'Peretz', title: 'Something that belonged to the Mikdash', src: 'Vayikra 5:15–16',
      parts: [
        { lines: [
          'I used something that belonged to the Mikdash. I had no idea!',
          'That’s called ME\'ILAH.',
          'I pay back what it was worth, plus a fifth.',
          'I also bring an asham: an AYIL, a true ram, past his pilgas days.',
        ], check: { q: 'Which one does he bring?', yes: 'An ayil', no: ['A keves'], why: 'He needs a grown ram.' } },
      ],
      journal: 'Me\'ilah (using holy property by mistake) • Repay the value plus a fifth, and bring a ram as an asham. Vayikra 5:15–16.' },
    five_species: { who: 'the scrolls in Elazar\'s house', title: 'The five species', src: 'MK 1:1',
      parts: [
        { lines: [
          'Only FIVE kinds of animals can go on the mizbeach, the altar.',
          'Three walk: cattle {he:בָּקָר}, sheep {he:כְּבָשִׂים} and goats {he:עִזִּים}.',
          'Two fly: turtledoves {he:תּוֹרִים} and young pigeons {he:בְּנֵי יוֹנָה}.',
        ], check: { q: 'Which of these can be a korban?', yes: 'A goat', no: ['A deer', 'A chicken'], why: 'It’s not one of the five.' } },
      ],
      journal: 'Five species only: cattle, sheep, goats, turtledoves, young pigeons.' },
    names_sheep: { who: 'Shepherd Tziviya', title: 'Keves, ayil and the pilgas', src: 'MK 1:14',
      parts: [
        { lines: [
          'See my lambs? They’re all in their first year.',
          'A male lamb is a KEVES {he:כֶּבֶשׂ}.',
          'A female lamb is a KIVSAH {he:כִּבְשָׂה}. Some say KISBAH {he:כִּשְׂבָּה}.',
        ], check: { q: 'What do we call a female lamb?', yes: 'Kivsah', no: ['Keves'], why: 'A keves is a male lamb.' } },
        { lines: [
          'A grown female is a RACHEL {he:רָחֵל}. That’s a "ewe" in English. It sounds like "you."',
          'A grown male is an AYIL {he:אַיִל}, a ram.',
          'But he only becomes an ayil on day 31 of his second year.',
          'For the thirty days before that, he’s a PILGAS {he:פִּלְגָּס}: not a keves, and not yet an ayil.',
        ], check: { q: 'A male sheep turned one last week. What is he?', yes: 'A pilgas', no: ['A keves', 'An ayil'], why: 'He’s in his first thirty days of year two.' } },
      ],
      journal: 'Keves/kivsah = first year. Ayil = male from day 31 of second year. Days 1–30 of year two = pilgas, fit as neither. Rachel = grown ewe.' },
    names_goats: { who: 'Shepherd Yoav', title: 'Gedi and sa\'ir', src: 'MK 1:14',
      parts: [
        { lines: [
          'Goats are simpler than sheep!',
          'A young male is a GEDI {he:גְּדִי}, a kid. The Torah calls him SE\'IR IZIM {he:שְׂעִיר עִזִּים}.',
          'A young female is a GEDIYAH {he:גְּדִיָּה}.',
        ], check: { q: 'What is a se\'ir izim?', yes: 'A male goat in his first year', no: ['A male goat in his second year'], why: 'It’s a young male, a gedi.' } },
        { lines: [
          'After his first birthday, the male is a SA\'IR {he:שָׂעִיר}. Some say TAYISH {he:תַּיִשׁ}.',
          'A grown female is an EZ {he:עֵז}.',
          'No thirty days in between. Goats have no pilgas!',
        ], check: { q: 'A male goat turned one last week. What is he?', yes: 'A sa\'ir', no: ['A pilgas', 'A gedi'], why: 'He’s past year one, and goats have no pilgas.' } },
      ],
      journal: 'Gedi / gediyah (se\'irah) = first year. Sa\'ir (tayish) = all of second year, no pilgas. Ez = she-goat.' },
    names_cattle: { who: 'Cowherd Nachum', title: 'Egel and par', src: 'MK 1:14',
      parts: [
        { lines: [
          'Big ones, eh? Let’s start with the calves.',
          'A male calf is an EGEL {he:עֵגֶל}.',
          'A female calf is an EGLAH {he:עֶגְלָה}.',
        ], check: { q: 'What do we call a female calf?', yes: 'Eglah', no: ['Egel'], why: 'An egel is a male calf.' } },
        { lines: [
          'After his first birthday, the male is a PAR {he:פַּר}, a bull. He’s also called SHOR {he:שׁוֹר}.',
          'A grown female is a PARAH {he:פָּרָה}, a cow.',
          'Cattle can be korbanos until they turn three. Sheep and goats only until two.',
        ], check: { q: 'A bull is two and a half. Is he too old?', yes: 'No, he’s fine until three', no: ['Yes'], why: 'That’s the limit for sheep and goats. Cattle get another year.' } },
      ],
      journal: 'Egel/eglah = first year; par (shor)/parah = grown. Cattle fit until 3 full years; sheep and goats until 2. Older = zaken.' },
    ages: { who: 'Avigdor the Elder', title: 'Eight days, thirty days, to the hour', src: 'MK 1:12',
      parts: [
        { lines: [
          'An animal can be a korban from day eight.',
          'But LECHATCHILAH, ideally, we wait until day thirty.',
          'Three don’t have to wait: the bechor, the pesach and the maaser.',
        ], check: { q: 'Which one can come on day eight, even lechatchilah?', yes: 'A pesach', no: ['An olah'], why: 'The three are the bechor, the pesach and the maaser.' } },
        { lines: [
          'We count to the hour. Born at noon? It turns one at noon.',
          'It has to stay the right age until ZERIKAH, when the blood is thrown on the mizbeach.',
          'One hour too old, and the korban is PASUL, disqualified.',
        ], check: { q: 'A lamb was born at noon. When does it turn one?', yes: 'At noon', no: ['At sunrise'], why: 'We count to the hour it was born.' } },
      ],
      journal: 'Fit from day 8 (bedi\'eved); lechatchilah from day 30, except bechor, pesach, maaser. Age is counted to the hour, through zerikah.' },
    birds: { who: 'Bird-seller Chanah', title: 'Torim and bnei yonah', src: 'Chullin 1:5',
      parts: [
        { lines: [
          'For birds, look at the neck feathers, not the birthday.',
          'A turtledove {he:תּוֹר} must be GROWN, with golden feathers.',
          'A pigeon {he:בֶּן יוֹנָה} must be YOUNG, before any gold shows.',
          'Feathers just starting to turn? Then neither one can be brought.',
        ], check: { q: 'Which bird must be young?', yes: 'The pigeon', no: ['The turtledove'], why: 'A turtledove must be grown.' } },
        { lines: [
          'Male or female? With birds, it doesn’t matter.',
          'An ordinary blemish doesn’t matter either.',
          'But a missing limb, a dried wing or a blinded eye rules a bird out.',
        ], check: { q: 'A grown turtledove has a scar on its beak. Can it be brought?', yes: 'Yes', no: ['No'], why: 'That’s an ordinary blemish, so it’s fine for a bird.' } },
      ],
      journal: 'Turtledove: fit only grown (after tzihuv). Pigeon: fit only young (before tzihuv). Start of tzihuv: both unfit. Sex and ordinary blemishes do not matter for birds; a missing limb, dried wing or blinded eye does.' },
    calendar: { who: 'Rivka the record-keeper', title: 'Counting an animal\'s age', src: 'MK 1:14',
      parts: [
        { lines: [
          'Shalom! I keep track of how old the animals are.',
          'This lamb was just born. We’d say it’s zero years old. But its FIRST YEAR has already started!',
          'Now it’s 60 days old, and still in its first year. The Torah calls that BEN SHANAH {he:בֶּן שָׁנָה}.',
          'On its first birthday we say “one year old.” That’s when year one ENDS and year two begins.',
        ], check: { q: 'A lamb is 60 days old. Which year is it in?', yes: 'Its first year', no: ['No year yet', 'Its second year'], why: 'The first year starts at birth, not at the first birthday.' } },
        { lines: [
          'In its first year, an animal is young. In its second year, it’s an adult.',
          'Only cattle get a third year.',
          'After that it’s ZAKEN {he:זָקֵן}, too old.',
        ], check: { q: 'A goat is two and a half. Can it be a korban?', yes: 'No, it’s too old', no: ['Yes'], why: 'Only cattle get a third year.' } },
        { lines: [
          'Now let’s look closely at the first 60 days.',
          'For its first seven days, it’s too young to be a korban.',
          'From day 8, it’s allowed.',
          'From day 30 it’s even better. We usually wait until then.',
        ], check: { q: 'A lamb is 5 days old. Can it be a korban?', yes: 'Not yet', no: ['Yes'], why: 'It has to wait for day 8.' } },
      ],
      journal: 'The first year starts at birth and ends at the first birthday, so a 60-day-old animal is in its first year (ben shanah). The first year is for young animals, the second for adults. Only cattle get a third year. Zaken means too old to offer. We may offer an animal from day 8. Usually we wait until day 30. Birthdays count to the hour of birth.' },
    mum: { who: 'Mevaker Shimon', title: 'A mum disqualifies', src: 'Vayikra 22:20',
      parts: [
        { lines: [
          'I’m the mevaker, the inspector.',
          'I look for a MUM {he:מוּם}, a blemish: a blind eye, a broken leg, a split ear.',
          'An animal with a mum can’t be a korban, at any age.',
        ], check: { q: 'This ram is the right age, but his ear is split. Can he be brought?', yes: 'No', no: ['Yes'], why: 'A split ear is a mum.' } },
      ],
      journal: 'Any mum (blemish) disqualifies an animal at any age: blind, broken limb, and the rest.' },
    four_kinds: { who: 'Kohen Nechunya', title: 'The four kinds', src: 'MK 1:2',
      parts: [
        { lines: [
          'There are four main kinds of korban. Here are two.',
          'An OLAH is a burnt offering. All its meat goes up on the mizbeach.',
          'A CHATAS is a sin offering, for certain mistakes.',
        ], check: { q: 'Which one goes up completely?', yes: 'The olah', no: ['The chatas'], why: 'A chatas is a sin offering.' } },
        { lines: [
          'An ASHAM is a guilt offering. It’s always a sheep.',
          'A SHELAMIM is a peace offering. The person who brings it gets to eat from it.',
          'Three more are only for individuals: pesach, bechor and maaser.',
        ], check: { q: 'Which one does the owner eat from?', yes: 'The shelamim', no: ['The asham'], why: 'An asham is a guilt offering.' } },
      ],
      journal: 'Four kinds: olah, chatas, asham, shelamim. Plus three individual ones: pesach, bechor, maaser.' },
    olah_rules: { who: 'Kohen Yishmael', title: 'The olah', src: 'MK 1:8',
      parts: [
        { lines: [
          'An OLAH is burned completely. Nobody eats it.',
          'Only the hide is left, and it goes to the kohanim.',
          'Any of the five kinds can be an olah.',
          'Cattle, sheep and goats must be MALE. Birds can be male or female.',
        ], check: { q: 'Can a parah be an olah?', yes: 'No, she’s female', no: ['Yes'], why: 'Cattle for an olah must be male.' } },
      ],
      journal: 'Olah: entirely burned, hide to the kohanim. Animal olah is male only; bird olah either sex.' },
    chatat_rules: { who: 'Kohen Yishmael', title: 'The chatas', src: 'MK 1:15',
      parts: [
        { lines: [
          'A CHATAS is for certain sins done by mistake.',
          'These are sins that carry KARES when someone does them on purpose.',
          'An ordinary person brings a FEMALE in her first year: a goat or a sheep.',
          'Never cattle.',
        ], check: { q: 'Which one works for a standard chatas?', yes: 'A kivsah', no: ['A keves', 'An eglah'], why: 'It has to be female, and never cattle.' } },
        { lines: [
          'Some people bring something else.',
          'The NASI, the king, brings a male goat in its first year.',
          'The kohen gadol brings a PAR, a bull.',
          'In a few special cases it’s a bird. You’ll meet those later.',
        ], check: { q: 'Who brings a male goat?', yes: 'The nasi', no: ['The kohen gadol'], why: 'The kohen gadol brings a bull.' } },
        { lines: [
          'The fats are burned on the mizbeach.',
          'Male kohanim eat the meat of an ordinary chatas, in the Azarah.',
          'They have that day and that night to finish.',
        ], check: { q: 'How long do they have to eat it?', yes: 'One day and one night', no: ['Two days and one night'], why: 'They have to finish that same night.' } },
      ],
      journal: 'Standard chatas of an individual: a female sheep or goat in its first year (kivsah or se\'irah), never cattle. Exceptions: nasi (first-year male goat), kohen mashiach (bull), kohen gadol on Yom Kippur (bull). Eaten by male kohanim in the Azarah, a day and a night.' },
    asham_rules: { who: 'Merchant Baruch', title: 'The asham', src: 'MK 1:10',
      parts: [
        { lines: [
          'Need an ASHAM? It has to be a MALE SHEEP.',
          'No goats, no cattle, no birds.',
          'Usually it’s an ayil. A nazir or a metzora brings a keves.',
          'Male kohanim eat it in the Azarah, for one day and one night.',
        ], check: { q: 'Which one can be an asham?', yes: 'An ayil', no: ['A sa\'ir', 'A par'], why: 'It has to be a male sheep.' } },
      ],
      journal: 'Asham: male sheep only (ayil for most; keves for nazir and metzora). Kodshei kodashim.' },
    shelamim_rules: { who: 'Devorah', title: 'The shelamim', src: 'MK 10:6',
      parts: [
        { lines: [
          'Mmm, smell that? Our SHELAMIM is roasting!',
          'It can be cattle, a sheep or a goat. Male or female, young or grown.',
          'But never a bird.',
        ], check: { q: 'Can a rachel be a shelamim?', yes: 'Yes', no: ['No, it must be male'], why: 'A shelamim can be male or female.' } },
        { lines: [
          'The eimurin burn on the mizbeach. The kohanim get the CHAZEH and SHOK, the breast and thigh.',
          'We eat the rest, anywhere in Yerushalayim. You just have to be TAHOR.',
          'We have two days, with the night between.',
          'A TODAH, a thanksgiving shelamim, gets only one day and one night.',
        ], check: { q: 'How long do you have to eat a todah?', yes: 'One day and one night', no: ['Two days and one night'], why: 'That’s for a regular shelamim. A todah gets less time.' } },
      ],
      journal: 'Shelamim: cattle/sheep/goats, male or female, no birds. Eaten anywhere in Yerushalayim by anyone tahor, two days and a night (todah: one day and a night). Kohanim get chazeh and shok.' },
    kedushah: { who: 'Levi Asaf', title: 'Two levels of holiness', src: 'MK 1:17',
      parts: [
        { lines: [
          'Some korbanos are holier than others.',
          'KODSHEI KODASHIM {he:קָדְשֵׁי קָדָשִׁים} are the most holy: every olah, chatas and asham, and the two lambs of Shavuos.',
          'KODASHIM KALIM {he:קָדָשִׁים קַלִּים} are less holy: a person’s shelamim, a bechor, maaser and pesach.',
        ], check: { q: 'Which one is kodshei kodashim?', yes: 'An asham', no: ['A bechor'], why: 'A bechor is kodashim kalim.' } },
        { lines: [
          'Kodshei kodashim are slaughtered only NORTH of the mizbeach.',
          'Male kohanim eat them in the Azarah. Nobody eats the olah.',
          'Kodashim kalim are slaughtered anywhere in the Azarah, and eaten anywhere in Yerushalayim.',
        ], check: { q: 'Where is a chatas slaughtered?', yes: 'North of the mizbeach', no: ['Anywhere in the Azarah'], why: 'A chatas is kodshei kodashim.' } },
        { lines: [
          'So who eats kodashim kalim?',
          'Shelamim and maaser: anyone who is tahor.',
          'A bechor: kohanim and their households.',
          'A pesach: only the people registered for it, that night until midnight.',
        ], check: { q: 'Who eats a bechor?', yes: 'Kohanim and their households', no: ['Anyone who is tahor'], why: 'That’s for shelamim and maaser.' } },
      ],
      journal: 'Kodshei kodashim (olah, chatas, asham, Shavuos lambs): north; eaten by male kohanim in the Azarah. Kodashim kalim (shelamim, bechor, maaser, pesach): anywhere in the Azarah; eaten anywhere in the city. Shelamim and maaser: anyone tahor. Bechor: kohanim and their households. Pesach: only those registered for it, that night until midnight.' },
    eimurin: { who: 'Kohen Yishmael', title: 'Eimurin and the alyah', src: 'MK 1:18',
      parts: [
        { lines: [
          'Some parts of a chatas, asham or shelamim burn on the mizbeach. They’re called EIMURIN.',
          'They are the fat inside and on the flanks, the two kidneys with their fat, and the lobe of the liver.',
          'A SHEEP adds one more: its fat tail, the ALYAH {he:אַלְיָה}.',
        ], check: { q: 'Which animal adds the alyah?', yes: 'A sheep', no: ['A goat', 'A cow'], why: 'The alyah is a sheep’s fat tail.' } },
      ],
      journal: 'Eimurin: fat on the innards, two kidneys with their fat and the flank fat, lobe of the liver. Sheep add the alyah.' },
    tzibur: { who: 'Levi Asaf', title: 'What the community brings', src: 'MK 1:4',
      parts: [
        { lines: [
          'Sometimes the whole Jewish people brings a korban together.',
          'It’s an OLAH or a CHATAS, and it’s always male.',
          'There’s one more: the two shelamim lambs of Shavuos.',
          'The community never brings an asham, and never a bird.',
        ], check: { q: 'Can the community bring an asham?', yes: 'Never', no: ['Yes'], why: 'It brings an olah or a chatas, and the two Shavuos lambs.' } },
      ],
      journal: 'Community: only olah and chatas (plus the two Shavuos shelamim lambs). Never asham, never birds. All male.' },
    seals: { who: 'Mevaker Shimon', title: 'The seals of the Mikdash', src: 'Shekalim 5:3',
      parts: [
        { lines: [
          'Keep this seal safe. In the Mikdash they used four: EGEL, ZACHAR, GEDI and CHOTEI.',
          'You don’t need to know why yet.',
        ] },
      ],
      journal: 'The Mikdash\'s seals (Shekalim 5:3): egel, zachar, gedi, chotei (Ben Azzai: chotei dal, chotei ashir).' },
  };

  // ------------------------------------------------------------------
  // Curated questions (for pilgrims and gatekeepers). a = index of answer.
  // ------------------------------------------------------------------
  const QUESTIONS = [
    { id: 'q3_king', lvl: 3, q: 'The king owes the standard chatas Ezra described. Which animal do you reserve?', opts: ['A male goat', 'A ewe lamb', 'A bull', 'A ram'], a: 0, why: 'The nasi brings a male goat in its first year for this chatas.', src: 'Vayikra 4:22–23' },
    { id: 'q3_flock', lvl: 3, q: 'The shepherd owes a standard chatas. There are no female goats left. What else can he bring?', opts: ['A ram', 'A ewe lamb', 'A male goat', 'A calf'], a: 1, why: 'An ordinary individual can choose a ewe lamb instead of a female goat.', src: 'Vayikra 4:27–32' },
    { id: 'q3_swap', lvl: 3, q: 'A male goat and a female goat arrive for the two chataos in Ezra’s story. Who gets the female?', opts: ['The king', 'The shepherd', 'Either one'], a: 1, why: 'The king needs the male goat. The shepherd can use the female.', src: 'Vayikra 4:22–32' },
    { id: 'q3_oath', lvl: 3, q: 'Natan can afford a sheep for his oath offering. What should he bring?', opts: ['Two pigeons', 'A ram', 'A ewe lamb', 'Fine flour'], a: 2, why: 'The less expensive options apply only when the flock offering is beyond his means.', src: 'Vayikra 5:4–7' },
    { id: 'q3_pair', lvl: 3, q: 'Natan can afford birds but no sheep or goat. How does he use his two young pigeons?', opts: ['Both as olos', 'Both as chataos', 'One chatas, one olah'], a: 2, why: 'One bird is his chatas and the other is his olah.', src: 'Vayikra 5:7' },
    { id: 'q3_flour', lvl: 3, q: 'Even birds are beyond Natan’s means. What does he need for his oath offering?', opts: ['1/10 ephah fine flour', 'Flour with oil', 'One young pigeon', 'Nothing'], a: 0, why: 'His flour chatas takes neither oil nor frankincense.', src: 'Vayikra 5:11' },
    { id: 'q3_birth', lvl: 3, q: 'After childbirth Miriam’s sister brings a lamb and a young pigeon. Which is the olah?', opts: ['The pigeon', 'The lamb', 'Both'], a: 1, why: 'The first-year lamb is the olah. The bird is the chatas.', src: 'Vayikra 12:6' },
    { id: 'q3_poor', lvl: 3, q: 'A new mother cannot afford a lamb. Which pair can she bring?', opts: ['Two young pigeons', 'Two mature pigeons', 'A goat and a bird'], a: 0, why: 'Two young pigeons or two turtledoves serve as olah and chatas.', src: 'Vayikra 12:8' },
    { id: 'q3_compare', lvl: 3, q: 'Who has a fine flour option if even birds are too expensive?', opts: ['The new mother', 'Both of them', 'Natan for his oath'], a: 2, why: 'The oath case has a flour option. The childbirth offerings stop at birds.', src: 'Vayikra 5:11 and 12:8' },
    // ---- Level 1
    { id: 'q1_species_count', lvl: 1, q: 'From how many species (mammals and birds) may a korban of a living creature be brought?', opts: ['Five', 'Three', 'Seven', 'Two'], a: 0, why: 'Five: cattle, sheep, goats, turtledoves and young pigeons.', src: 'MK 1:1', gate: false },
    { id: 'q1_mammals', lvl: 1, q: 'Which three mammals may be brought as korbanos?', opts: ['Cattle, sheep, goats', 'Cattle, sheep, deer', 'Sheep, goats, camels', 'Cattle, goats, gazelles'], a: 0, why: 'Only the domesticated herd and flock: bakar, kevasim, izim.', src: 'Vayikra 1:2' },
    { id: 'q1_birds', lvl: 1, q: 'Which species of birds may be brought as korbanos?', opts: ['Turtledoves and pigeons', 'Turtledoves, pigeons and quail', 'Chickens and ducks', 'Any kosher bird'], a: 0, why: 'Torim and bnei yonah only.', src: 'Vayikra 1:14' },
    { id: 'q1_tor_age', lvl: 1, q: 'When is a turtledove (tor) fit for the mizbeach?', opts: ['Only when grown', 'Only when young', 'At any age', 'After day 30'], a: 0, why: 'Turtledoves must be grown; pigeons must be young.', src: 'Chullin 1:5' },
    { id: 'q1_yonah_age', lvl: 1, q: 'When is a pigeon (ben yonah) fit?', opts: ['Only while young', 'Only when grown', 'At any age', 'From its eighth day'], a: 0, why: 'A ben yonah is fit while young, before its neck feathers turn golden.', src: 'Chullin 1:5' },
    { id: 'q1_tzihuv', lvl: 1, q: 'A bird is right at the START of tzihuv (its neck feathers beginning to yellow). Is it fit?', opts: ['Unfit either way', 'Fit if it is a turtledove', 'Fit if it is a pigeon', 'Fit either way'], a: 0, why: 'At the start of the yellowing, both species are unfit.', src: 'Chullin 1:5' },
    { id: 'q1_min_age', lvl: 1, q: 'From what age is an animal valid as a korban?', opts: ['From the eighth day', 'From the first day', 'From the thirtieth day', 'From one year'], a: 0, why: 'Valid from day eight; although for most korbanot, ideally you\'d wait for day thirty.', src: 'Vayikra 22:27' },
    { id: 'q1_lechatchilah', lvl: 1, q: 'An animal is 12 days old. May it be offered?', opts: ['Valid, but better to wait', 'Not valid until day 30', 'Yes, with no reservation', 'Not until it is a year old'], a: 0, why: 'From day eight it is valid, but for most sacrifices, one should ideally not offer an animal before day thirty, except for bechor, pesach and maaser.', src: 'MK 1:12' },
    { id: 'q1_exceptions30', lvl: 1, q: 'Which may be offered on day eight even lechatchilah?', opts: ['Bechor, pesach and maaser', 'Olah, chatas and shelamim', 'Chatas and asham', 'None at all'], a: 0, why: 'The bechor, the pesach and the maaser are the exceptions to waiting for day thirty.', src: 'MK 1:12' },
    { id: 'q1_max_cattle', lvl: 1, q: 'Up to what age may cattle be offered?', opts: ['Three full years', 'Two full years', 'One year', 'Five years'], a: 0, why: 'Cattle until three full years, day for day; beyond that it is zaken.', src: 'MK 1:11' },
    { id: 'q1_max_tzon', lvl: 1, q: 'Up to what age may sheep and goats be offered?', opts: ['Two full years', 'Three full years', 'One year', 'Eighteen months'], a: 0, why: 'The flock until two full years; beyond that it is zaken and is not offered.', src: 'MK 1:11' },
    { id: 'q1_keves', lvl: 1, q: 'Until when is a male sheep called a keves?', opts: ['Until its first birthday', 'Until its second birthday', 'Until it grows horns', 'Until day 30'], a: 0, why: 'Keves, kavsah, kevasim: first year.', src: 'MK 1:14' },
    { id: 'q1_ayil_from', lvl: 1, q: 'From when is a male sheep called an ayil?', opts: ['From day 31 of its second year', 'The day it turns one', 'From day 30 of its first year', 'From its third year'], a: 0, why: 'An ayil from thirty-one days into the second year; the first thirty days are the pilgas.', src: 'MK 1:14' },
    { id: 'q1_pilgas', lvl: 1, q: 'A male sheep is one year and twenty days old. What is it?', opts: ['A pilgas', 'A keves', 'An ayil', 'A zaken'], a: 0, why: 'In the first thirty days of its second year it is a pilgas: unfit as a keves and unfit as an ayil.', src: 'MK 1:14' },
    { id: 'q1_goat_second', lvl: 1, q: 'A male goat is one year and ten days old. What is it?', opts: ['A sa\'ir', 'A pilgas', 'A gedi', 'A zaken'], a: 0, why: 'Goats have no pilgas: the whole second year it is called a sa\'ir.', src: 'MK 1:14' },
    { id: 'q1_mum', lvl: 1, q: 'A ram in its second year has a broken leg. Is it fit?', opts: ['No: it has a blemish', 'No: it is too old', 'Yes, but only as an olah', 'Yes, but only as a shelamim'], a: 0, why: '"Anything that has a blemish you shall not offer."', src: 'Vayikra 22:20' },
    { id: 'q1_bird_mum', lvl: 1, q: 'A turtledove has a blemish on its wing but no limb is missing. Is it fit?', opts: ['Fit, blemish and all', 'Unfit: like any animal with a mum', 'Fit only as an olah', 'Unfit unless it is young'], a: 0, why: 'Blemish-free and male/female apply to animals, not birds. Only a missing limb, a dried wing or a blinded eye disqualifies a bird.', src: 'Issurei Mizbeach 3:1' },
    { id: 'q1_egel', lvl: 1, q: 'Wherever the Torah says egel, the animal is...', opts: ['In its first year', 'In its second year', 'Any age under three', 'Under thirty days'], a: 0, why: 'Egel: ben shanah. Par: from the second year.', src: 'MK 1:14' },
    { id: 'q1_name_cow', lvl: 1, q: 'What is a grown female of the herd (cattle) called?', opts: ['Parah', 'Eglah', 'Rachel', 'Ez'], a: 0, why: 'Parah is the cow; eglah is the female calf.', src: 'MK 1:11' },
    { id: 'q1_name_ram', lvl: 1, q: 'What is a grown male sheep called?', opts: ['Ayil', 'Kisbah', 'Ez', 'Parah'], a: 0, why: 'An ayil is a grown male sheep. Rachel is the ewe; kisbah (or kivsah) is a female in its first year.', src: 'MK 1:14' },
    { id: 'q1_name_gedi', lvl: 1, q: 'The Torah\'s se\'ir izim is...', opts: ['A male goat in its first year', 'A male sheep in its second year', 'A female goat in its first year', 'A female goat in its second year'], a: 0, why: 'Se\'ir izim: ben shanah, a goat in its first year.', src: 'MK 1:14' },
    { id: 'q1_zaken', lvl: 1, q: 'A goat is two years and one month old. Is it fit?', opts: ['No: it is too old', 'Yes, until three years', 'Yes, as a sa\'ir', 'Only as a shelamim'], a: 0, why: 'Sheep and goats only until two full years.', src: 'MK 1:11' },
    { id: 'q1_name_kivsah', lvl: 1, q: 'What is a female sheep in its first year called?', opts: ['Kivsah', 'Rachel', 'Eglah', 'Gediyah'], a: 0, why: 'A kivsah, also called kisbah, is a female sheep in its first year; grown, she is a rachel.', src: 'MK 1:14' },
    { id: 'q1_hours_birthday', lvl: 1, q: 'A lamb was born at noon. When does it turn one year old?', opts: ['At noon on its birthday', 'At sunrise on its birthday', 'At nightfall the evening before', 'At the end of its birthday'], a: 0, why: 'Ages are counted to the hour, so it turns one at the same hour it was born.', src: 'MK 1:13' },
    // ---- Level 2
    { id: 'q2_four', lvl: 2, q: 'What are the four main kinds of korban?', opts: ['Olah, chatas, asham, shelamim', 'Olah, minchah, pesach, bechor', 'Chatas, asham, todah, minchah', 'Olah, chatas, pesach, maaser'], a: 0, why: 'These are the four main kinds. Pesach, bechor and maaser are three more that only individuals bring.', src: 'MK 1:2' },
    { id: 'q2_three_more', lvl: 2, q: 'Which three further offerings belong to individuals alone?', opts: ['Pesach, bechor, maaser', 'Todah, nazir, metzora', 'Tamid, musaf, omer', 'Olah, chatas, asham'], a: 0, why: 'The pesach, the bechor and the maaser.', src: 'MK 1:3' },
    { id: 'q2_olah_eaten', lvl: 2, q: 'What happens to the flesh of an olah?', opts: ['Entirely burned on the mizbeach', 'Eaten by the kohanim', 'Eaten by the owner and guests', 'Part is eaten by the owner, part by kohanim'], a: 0, why: 'The olah goes up entirely; nothing is eaten. Only the hide goes to the kohanim.', src: 'MK 6:1' },
    { id: 'q2_olah_hide', lvl: 2, q: 'Who receives the hide of an olah?', opts: ['The kohanim', 'The owner', 'It is burned', 'The Levi\'im'], a: 0, why: '"The hide of the olah he offered shall be the kohen\'s."', src: 'Vayikra 7:8' },
    { id: 'q2_olah_sex', lvl: 2, q: 'What kind of (mammal) animal can be brought as an olah?', opts: ['Only a male', 'Only a sheep', 'Only a goat', 'Only a young animal (lamb, kid, or calf)'], a: 0, why: 'An animal olah comes only from males, but different circumstances call for different species. A bird olah may be either sex.', src: 'MK 1:8' },
    { id: 'q2_olah_bird', lvl: 2, q: 'May a female turtledove be brought as an olah?', opts: ['Yes: bird olos are either sex', 'No: olos are male only', 'No: birds are never olos', 'Only if it is young'], a: 0, why: 'From turtledoves and young pigeons, "male and female alike".', src: 'MK 1:8' },
    { id: 'q2_chatat_what', lvl: 2, q: 'A chatas is brought for...', opts: ['An unintentional sin of kares', 'Any sin, even a deliberate one', 'A false oath about money', 'Thanksgiving after danger'], a: 0, why: 'The chatas atones for a shogeg on a kares-level sin.', src: 'MK 1:9' },
    { id: 'q2_chatat_sex', lvl: 2, q: 'An ordinary Yisrael who brings a standard chatas must use...', opts: ['A female sheep or goat in its first year', 'A male sheep in its first year', 'A male sheep after its first year', 'A female sheep or goat after its first year'], a: 0, why: 'Every individual\'s chatas is female and not from cattle, and the Torah asks for "a she-goat in her first year": a se\'iras izim or a kivsah.', src: 'Bamidbar 15:27' },
    { id: 'q2_chatat_exc', lvl: 2, q: 'Which of these people bring a MALE animal as a chatas?', opts: ['The nasi and the kohen mashiach', 'The nazir and the metzora', 'Anyone who is wealthy enough to afford it', 'Nobody: every chatas is female'], a: 0, why: 'Three exceptions: the nasi (male goat), the kohen mashiach (bull), the kohen gadol\'s Yom Kippur bull.', src: 'MK 1:15' },
    { id: 'q2_nasi', lvl: 2, q: 'What chatas does a nasi bring?', opts: ['A male goat', 'A bull', 'A female goat', 'A ram'], a: 0, why: 'The nasi\'s chatas is a male goat in its first year, and it is eaten.', src: 'MK 1:15' },
    { id: 'q2_asham_species', lvl: 2, q: 'From which animals may an asham be brought?', opts: ['Male sheep only', 'Male sheep or goats', 'Female sheep in its first year', 'Female goat in its first year'], a: 0, why: 'The asham comes only from male sheep.', src: 'MK 1:10' },
    { id: 'q2_asham_age', lvl: 2, q: 'Which asham is brought from a keves (lamb) rather than a ram?', opts: ['The asham of a nazir or a metzora', 'The asham for me\'ilah or a false oath', 'The asham talui', 'None: every asham is a ram'], a: 0, why: 'Some ashamos come from grown sheep and some from young: the nazir\'s and the metzora\'s are lambs.', src: 'MK 1:10' },
    { id: 'q2_shelamim_species', lvl: 2, q: 'From which animals may shelamim be brought?', opts: ['Cattle, sheep or goats, male or female', 'Cattle, sheep or goats, but only males', 'Cattle, sheep, goats or birds, male or female', 'Sheep and goats only'], a: 0, why: 'Shelamim from the herd and flock, either sex; no bird shelamim.', src: 'MK 1:11' },
    { id: 'q2_shelamim_bird', lvl: 2, q: 'A pair of turtledoves CAN be brought as...', opts: ['Olah of an individual', 'Shelamim of an individual', 'Olah of the community', 'Shelamim of the community'], a: 0, why: 'Birds can be an individual\'s olah. There are no bird shelamim, and the community never brings birds.', src: 'MK 1:11' },
    { id: 'q2_shelamim_who', lvl: 2, q: 'Who eats the shelamim?', opts: ['The owners, and kohanim get a share', 'Male kohanim only, inside the Azarah', 'No one: it is burned', 'The Levi\'im'], a: 0, why: 'The eimurin burn, the chazeh and shok go to the kohanim, the rest is the owners\'.', src: 'MK 10:6' },
    { id: 'q2_shelamim_where', lvl: 2, q: 'Where may shelamim be eaten?', opts: ['Anywhere in Yerushalayim', 'Only inside the Azarah', 'Only in the owner\'s own house', 'Only on the Har HaBayis'], a: 0, why: 'Kodashim kalim are eaten anywhere in the city.', src: 'MK 10:5' },
    { id: 'q2_shelamim_time', lvl: 2, q: 'For how long may shelamim be eaten?', opts: ['Two days and one night', 'One day and one night', 'Three days', 'Until midnight'], a: 0, why: 'The day of slaughter, the night, and the next day until sunset.', src: 'MK 10:6' },
    { id: 'q2_todah_time', lvl: 2, q: 'For how long may a todah be eaten?', opts: ['One day and one night', 'Two days and one night', 'Seven days', 'Until sunset only'], a: 0, why: 'The todah, though kodashim kalim, is eaten only that day and that night.', src: 'MK 10:7' },
    { id: 'q2_chatat_time', lvl: 2, q: 'For how long may a chatas or asham be eaten?', opts: ['One day and one night', 'Two days and one night', 'Until the next morning\'s tamid', 'Seven days'], a: 0, why: 'Chatas and asham: a day and a night.', src: 'MK 10:7' },
    { id: 'q2_chatat_who', lvl: 2, q: 'Who eats an ordinary chatas, and where?', opts: ['Male kohanim, in the Azarah', 'The owners, in the city', 'Any kohen, anywhere', 'No one: every chatas is burned'], a: 0, why: 'Chatas and asham are eaten only by male kohanim in the Azarah.', src: 'MK 10:3' },
    { id: 'q2_kk_list', lvl: 2, q: 'Which are kodshei kodashim?', opts: ['Olah, chatas, asham, the two Shavuos lambs', 'Shelamim, bechor, maaser, pesach', 'Olah and shelamim', 'Chatas and pesach'], a: 0, why: 'Olos, chataos, ashamos and the two shelamim lambs of Shavuos.', src: 'MK 1:17' },
    { id: 'q2_kalim_list', lvl: 2, q: 'Which are kodashim kalim?', opts: ['Shelamim of an individual, bechor, maaser, pesach', 'Olah, chatas, asham', 'Only chatas and asham', 'Only bechor, maaser, pesach'], a: 0, why: 'An individual\'s shelamim, the bechor, the maaser and the pesach are the only kodashim kalim.', src: 'MK 1:17' },
    { id: 'q2_north', lvl: 2, q: 'Where must kodshei kodashim be slaughtered?', opts: ['North of the mizbeach', 'Anywhere in the Azarah', 'At the entrance of the Heichal', 'East of the mizbeach'], a: 0, why: '"He shall slaughter it on the north side of the altar."', src: 'MK 5:2' },
    { id: 'q2_kalim_where', lvl: 2, q: 'Where may kodashim kalim be slaughtered?', opts: ['Anywhere in the Azarah', 'Only north of the mizbeach', 'Anywhere in Yerushalayim', 'Only on the mizbeach ramp'], a: 0, why: 'Kodashim kalim are slaughtered anywhere in the Azarah.', src: 'MK 5:2' },
    { id: 'q2_eimurin', lvl: 2, q: 'What are the eimurin?', opts: ['The fats and organs burned on the mizbeach', 'The breast and thigh given to the kohanim', 'The hide and the horns', 'The wine poured on the mizbeach'], a: 0, why: 'The fat on the innards, the kidneys with their fat, the flank fat and the lobe of the liver.', src: 'MK 1:18' },
    { id: 'q2_alyah', lvl: 2, q: 'Which species adds the alyah (fat tail) to its eimurin?', opts: ['Sheep', 'Goats', 'Cattle', 'All three'], a: 0, why: 'Only sheep have the alyah; it is burned whole with the eimurin.', src: 'MK 1:18' },
    { id: 'q2_tzibur', lvl: 2, q: 'Which kinds of korban may the community bring?', opts: ['Olah and chatas, plus two Shavuos lambs', 'Olah, chatas and asham, but never shelamim', 'Olah and shelamim', 'All four kinds'], a: 0, why: 'The community never brings an asham or a bird; its only shelamim are the two Shavuos lambs.', src: 'MK 1:4' },
    { id: 'q2_tzibur_bird', lvl: 2, q: 'May the community bring a bird offering?', opts: ['Never', 'Yes, as an olah', 'Yes, as a chatas', 'Only on Yom Kippur'], a: 0, why: '"The community never brings an asham, nor a bird."', src: 'MK 1:4' },
    { id: 'q2_shavuos', lvl: 2, q: 'The two Shavuos lambs are the community\'s only...', opts: ['Shelamim', 'Olah', 'Chatas', 'Asham'], a: 0, why: 'The only communal shelamim: the two lambs that come with the loaves on Shavuos, and they are kodshei kodashim.', src: 'MK 1:4' },
    { id: 'q2_bechor_kedushah', lvl: 2, q: 'A bechor is...', opts: ['Kodashim kalim', 'Kodshei kodashim', 'Not a korban at all', 'A kind of asham'], a: 0, why: 'Bechor, maaser and pesach are kodashim kalim.', src: 'MK 1:17' },
  ];

  // ------------------------------------------------------------------
  // Glossary: the first time a term appears in a question, option or
  // explanation it is shown with a plain-English gloss.
  // ------------------------------------------------------------------
  // The lesson that answers each question. The tests ask only about lessons the
  // player has heard, and a miss points back to the teacher.
  const LESSON_QUESTIONS = {
    five_species: ['q1_species_count', 'q1_mammals', 'q1_birds'],
    calendar: ['q1_min_age', 'q1_lechatchilah', 'q1_zaken'],
    ages: ['q1_exceptions30', 'q1_hours_birthday'],
    names_sheep: ['q1_keves', 'q1_ayil_from', 'q1_pilgas', 'q1_name_ram', 'q1_name_kivsah'],
    names_goats: ['q1_goat_second', 'q1_name_gedi'],
    names_cattle: ['q1_max_cattle', 'q1_max_tzon', 'q1_egel', 'q1_name_cow'],
    birds: ['q1_tor_age', 'q1_yonah_age', 'q1_tzihuv', 'q1_bird_mum'],
    mum: ['q1_mum'],
    four_kinds: ['q2_four', 'q2_three_more'],
    olah_rules: ['q2_olah_eaten', 'q2_olah_hide', 'q2_olah_sex', 'q2_olah_bird'],
    chatat_rules: ['q2_chatat_what', 'q2_chatat_sex', 'q2_chatat_exc', 'q2_nasi', 'q2_chatat_time', 'q2_chatat_who'],
    asham_rules: ['q2_asham_species', 'q2_asham_age'],
    shelamim_rules: ['q2_shelamim_species', 'q2_shelamim_bird', 'q2_shelamim_who', 'q2_shelamim_where', 'q2_shelamim_time', 'q2_todah_time'],
    kedushah: ['q2_kk_list', 'q2_kalim_list', 'q2_north', 'q2_kalim_where', 'q2_bechor_kedushah'],
    eimurin: ['q2_eimurin', 'q2_alyah'],
    tzibur: ['q2_tzibur', 'q2_tzibur_bird', 'q2_shavuos'],
    rank: ['q3_king', 'q3_flock', 'q3_swap'],
    means: ['q3_oath', 'q3_pair', 'q3_flour', 'q3_compare'],
    birth: ['q3_birth', 'q3_poor'],
  };
  for (const [lesson, ids] of Object.entries(LESSON_QUESTIONS)) for (const id of ids) QUESTIONS.find(q => q.id === id).lesson = lesson;

  const GLOSS = [
    ['kodshei kodashim', 'most holy offerings'], ['kodashim kalim', 'offerings of lesser holiness'],
    ['kohen mashiach', 'anointed High Priest'], ['kohen gadol', 'High Priest'], ['se\'iras izim', 'female goat'], ['se\'ir izim', 'male goat'],
    ['mizbeach', 'altar'], ['chataos', 'sin-offerings'], ['chatas', 'sin-offering'], ['olos', 'burnt-offerings'], ['olah', 'burnt-offering'],
    ['ashamos', 'guilt-offerings'], ['asham', 'guilt-offering'], ['shelamim', 'peace-offering'], ['todah', 'thanksgiving offering'],
    ['Azarah', 'Temple courtyard'], ['tzihuv', 'the neck feathers turning golden'], ['zaken', 'too old'], ['lechatchilah', 'ideally'],
    ['mum', 'blemish'], ['eimurin', 'the parts burned on the altar'], ['alyah', 'fat tail'], ['tahor', 'ritually pure'], ['nasi', 'ruler'],
    ['kares', 'spiritual cutting-off'], ['shechitah', 'slaughter'], ['zerikah', 'sprinkling the blood'], ['bechor', 'firstborn animal'],
    ['maaser beheimah', 'animal tithe'], ['maaser', 'animal tithe'], ['pesach', 'Passover offering'], ['pilgas', 'in-between sheep'],
    ['kohanim', 'priests'], ['kohen', 'priest'], ['Yerushalayim', 'Jerusalem'], ['Mikdash', 'Temple'], ['musaf', 'additional festival offering'],
    ['Shavuos', 'the festival of Shavuos'], ['nesachim', 'wine libations'], ['Heichal', 'the Sanctuary building'], ['chazeh', 'breast'], ['shok', 'thigh'],
  ];
  function gloss(text) {
    if (!text) return text;
    let out = text;
    for (const [term, g] of GLOSS) {
      const re = new RegExp('(^|[^A-Za-z\'])(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])(?!\\s*\\()', 'i');
      const m = re.exec(out);
      if (m) out = out.slice(0, m.index) + m[1] + m[2] + ' (' + g + ')' + out.slice(m.index + m[0].length);
    }
    return out;
  }

  // When each animal is actually brought (examples from the Torah and the Rambam).
  const USES = {
    egel: ['There is only a single instance where the Torah required a male calf to be sacrificed: on the eighth day of the Mishkan\'s inauguration: "take yourself a calf for a chatas..." (Vayikra 9:2).', 'Otherwise a calf is still fit for plenty of sacrifices: a voluntary olah, a shelamim or todah, and a bechor or ma\'aser.'],
    eglah: ['The Torah never names a first-year female calf for any particular korban. She may be brought as a shelamim or todah, which can be cattle of either sex and any age.', 'The eglah arufah (the heifer of an unsolved murder), however, is not considered an altar offering at all.'],
    par: ['The chatas of the kohen mashiach and the community\'s par he\'elem davar MUST be bull offerings.', 'This is also true of the kohen gadol\'s chatas on Yom Kippur, and of some number of the olos for every holiday (but the number of bulls depends on the holiday).'],
    parah: ['The Torah never names a grown cow for any particular korban. She may be used as a shelamim (but not an olah, which must always be a male).', 'The parah adumah (red heifer) is not an altar offering; it is burned outside to make purifying water.'],
    keves: ['The daily tamid: two lambs every day, morning and afternoon.', 'The korban pesach (a lamb or a kid).', 'The olah of a wealthy yoledes; the asham of a nazir and of a metzora.'],
    kivsah: ['The Torah asks for a kivsah bas shnasah, for example, as the chatas of a nazir, and of a metzora who can afford it.', 'The chatas of an ordinary person who sinned unintentionally (or a female kid).'],
    ayil: ['Most ashamos: for me\'ilah, for a false oath about money, the asham talui.', 'Many olos that are required to be brought by the community are rams: the musaf of Rosh Chodesh and of the festivals includes a ram.'],
    rachel: ['The Torah never names a grown ewe for any particular korban. She may be used as a shelamim, which takes sheep of either sex and any age.'],
    gedi: ['The chatas of the nasi: a se\'ir izim, a male goat in its first year.', 'The community\'s musaf includes a goat on Rosh Chodesh and every festival. On Yom Kippur, two goats are brought together "for Hashem and for Azazel." On Shavuos, an additional goat comes with the two loaves.', 'A male goat is brought as a chatas by each tribe when the beis din mistakenly ruled that idolatry was permitted (the se\'irei avodah zarah).', 'The korban pesach may be a kid instead of a lamb: "from the sheep or from the goats" (Shemos 12:5).'],
    gediyah: ['The chatas of an ordinary person who sinned unintentionally: "a she-goat in her first year" (or a female lamb).'],
    sair: ['A voluntary olah, or a shelamim or todah. The goat chataos of the Torah are called se\'ir izim, which the Rambam defines as a goat in its first year (see gedi).'],
    ez: ['The Torah never names a grown she-goat for any particular korban. She may be a shelamim.'],
    tor: ['The olah and chatas of a poor yoledes, of a zav or zavah, and of a poor metzora. A yoledes always brings at least one bird as a chatas.', 'The middle-income sinner\'s olah ve\'yored; a convert\'s olah.'],
    ben_yonah: ['The same bird offerings as the turtledove: whoever may bring a bird chooses either kind.'],
    pilgas: ['It cannot be brought where the Torah asks for a keves or for an ayil.'],
  };
  const NEVER = ['eglah', 'parah', 'rachel', 'ez'];   // never named for a particular korban
  for (const k of Object.keys(ANIMALS)) { ANIMALS[k].uses = USES[k] || []; ANIMALS[k].never = NEVER.includes(k); }
  // Korbanos pages open once the matching lesson has been heard (Level 2)
  KORBANOS.olah.unlock = 'olah_rules'; KORBANOS.chatat.unlock = 'chatat_rules'; KORBANOS.asham.unlock = 'asham_rules'; KORBANOS.shelamim.unlock = 'shelamim_rules';
  KORBANOS.pesach.unlock = 'four_kinds'; KORBANOS.bechor.unlock = 'four_kinds'; KORBANOS.maaser.unlock = 'four_kinds';

  return { SOURCES, PASTURE_ONLY, ANIMALS, ANIMAL_ORDER, SPECIES, KORBANOS, KORBAN_ORDER, SEALS, LESSONS, QUESTIONS, gloss, GLOSS };
})();
