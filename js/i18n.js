let LANG=document.documentElement.lang==='cs'?'cs':'en';
const csPl=(n,a,b,c)=>{n=Math.abs(+n);return n===1?a:n>=2&&n<=4?b:c};
const CS_NOUN={characters:['znak','znaky','znaků'],words:['slovo','slova','slov'],'characters and words':['znak a slovo','znaky a slova','znaků a slov'],sentences:['věta','věty','vět'],'twin groups':['skupina dvojčat','skupiny dvojčat','skupin dvojčat'],cards:['kartička','kartičky','kartiček']};
const csN=(n,k)=>n+' '+csPl(n,...CS_NOUN[k]);
const csLessons=t=>t.replace(/\bIntro\b/g,'Úvod').replace(/\bLesson (\d+)/g,'Lekce $1');
const CS_P=[
 [/^(\d+) days?$/,(m,n)=>`${n} ${csPl(+n,'den','dny','dní')}`],
 [/^(\d+) mo$/,(m,n)=>`${n} měs.`],
 [/^([\d.]+) yr$/,(m,n)=>`${n.replace('.',',')} r.`],
 [/^About (\d+) cards will be due by tomorrow\.$/,(m,n)=>`Do zítřka bude k opakování asi ${n} ${csPl(+n,'kartička','kartičky','kartiček')}.`],
 [/^(\d+) more cards are waiting today\.$/,(m,n)=>`Dnes na tebe čeká ještě ${n} ${csPl(+n,'kartička','kartičky','kartiček')}.`],
 [/^Cards reviewed today: (\d+)\. About (\d+) will be due by tomorrow\.$/,(m,a,b)=>`Dnes zopakováno: ${a}. Do zítřka bude k opakování asi ${b}.`],
 [/^Go over the (\d+) again$/,(m,n)=>`Projít ${n} znovu`],
 [/^(\d+) cards to review today$/,(m,n)=>`Dnes tě čeká ${n} ${csPl(+n,'kartička','kartičky','kartiček')}`],
 [/^Chapter (\d+)$/,(m,n)=>`Kapitola ${n}`],
 [/^Practice test (\d+)$/,(m,n)=>`Cvičný test ${n}`],
 [/^Best: (\d+) \/ 40$/,(m,n)=>`Nejlépe: ${n} / 40`],
 [/^(Listening|Reading) · Part (\d)$/,(m,s,n)=>`${s==='Listening'?'Poslech':'Čtení'} · ${n}. část`],
 [/^(Listening|Reading) (\d+) \/ 20$/,(m,s,n)=>`${s==='Listening'?'Poslech':'Čtení'} ${n} / 20`],
 [/^(Listening|Reading) (\d)$/,(m,s,n)=>`${s==='Listening'?'Poslech':'Čtení'} ${n}`],
 [/^(\d+) · (Listening|Reading) (\d)$/,(m,i,s,n)=>`${i} · ${s==='Listening'?'Poslech':'Čtení'} ${n}`],
 [/^To look at again \((\d+)\)$/,(m,n)=>`K zopakování (${n})`],
 [/^Continue: Lesson (\d+)$/,(m,n)=>`Pokračuj: Lekce ${n}`],
 [/^(\d+)% done$/,(m,n)=>`Splněno ${n} %`],
 [/^(\d+) \/ (\d+) seals$/,(m,a,b)=>`${a} / ${b} ${csPl(+b,'pečeť','pečetě','pečetí')}`],
 [/^(\d+) of (\d+) seals$/,(m,a,b)=>`${a} z ${b} pečetí`],
 [/^Stamped · (\d+)%$/,(m,n)=>`Orazítkováno · ${n} %`],
 [/^Seal stamped · (\d+)%$/,(m,n)=>`Pečeť orazítkována · ${n} %`],
 [/^(\d+) known$/,(m,n)=>`umíš ${n}`],
 [/^(\d+) (character|characters)$/,(m,n)=>`${n} ${csPl(+n,'znak','znaky','znaků')}`],
 [/^(\d+) radicals · (\d+) characters$/,(m,a,b)=>`${a} ${csPl(+a,'radikál','radikály','radikálů')} · ${csN(+b,'characters')}`],
 [/^(\d+) characters? in this course$/,(m,n)=>`${n} ${csPl(+n,'znak','znaky','znaků')} v tomto kurzu`],
 [/^Radical (\d+) · (\d+) strokes?$/,(m,n,s)=>`Radikál č. ${n} · ${s} ${csPl(+s,'tah','tahy','tahů')}`],
 [/^› (\d+) more characters?$/,(m,n)=>`› ${csPl(+n,'další','další','dalších')} ${n} ${csPl(+n,'znak','znaky','znaků')}`],
 [/^Show the later lessons too \((\d+)\)$/,(m,n)=>`Ukázat i pozdější lekce (${n})`],
 [/^More sentences \((\d+)\)$/,(m,n)=>`${csPl(+n,'Další věta','Další věty','Dalších vět')} (${n})`],
 [/^(\d+) words · (\d+) characters$/,(m,a,b)=>`${csN(+a,'words')} · ${csN(+b,'characters')}`],
 [/^from (\d+) %$/,(m,n)=>`od ${n} %`],
 [/^Continue: (.+)$/,(m,s)=>`Pokračuj: ${CS[s]||s}`],
 [/^Final test · (Lesson \d+|Intro)$/,(m,n)=>`Finální test · ${csLessons(n)}`],
 [/^Final test (\d+)%$/,(m,n)=>`Finální test ${n} %`],
 [/^You need (\d+)% to stamp the seal\.$/,(m,n)=>`K orazítkování pečeti potřebuješ ${n} %.`],
 [/^(\d+) of (\d+) correct\.$/,(m,a,b)=>`Správně ${a} z ${b}.`],
 [/^(‹ )?(Lesson \d+|Intro) · (.+)$/,(m,a,n,t)=>`${a||''}${csLessons(n)} · ${CS[t]||T(t)||t}`],
 [/^‹ (Lesson \d+|Intro)$/,(m,n)=>`‹ ${csLessons(n)}`],
 [/^Next: (Lesson \d+|Intro) ›$/,(m,n)=>`Další: ${csLessons(n)} ›`],
 [/^(\d+) topics · Seminar (\d+)$/,(m,a,b)=>`${a} ${csPl(+a,'téma','témata','témat')} · Seminář ${b}`],
 [/^✎ Practise seminar (\d+) · (\d+) sentences$/,(m,a,b)=>`✎ Procvičit seminář ${a} · ${b} vět`],
 [/^Seminar (\d+)$/,(m,a)=>`Seminář ${a}`],
 [/^Chinese Grammar I · Seminar (\d+)$/,(m,a)=>`Gramatika čínštiny I · Seminář ${a}`],
 [/^(\d+) players so far\. Everyone who creates an account appears here\.$/,(m,n)=>`Zatím ${n} ${csPl(+n,'hráč','hráči','hráčů')}. Každý, kdo si založí účet, se tu objeví.`],
 [/^All (\d+) players$/,(m,n)=>`Všichni hráči: ${n}`],
 [/^(\d+) lessons$/,(m,n)=>`${n} ${csPl(+n,'lekce','lekce','lekcí')}`],
 [/^· (\d+) (item|items) from all lessons$/,(m,n)=>`· ${n} ${csPl(+n,'položka','položky','položek')} ze všech lekcí`],
 [/^(\d+) in a row!$/,(m,n)=>`${n} v řadě!`],
 [/^Remove (.+)$/,(m,c)=>`Odebrat ${c}`],
 [/^Place (\d+) of (\d+)$/,(m,a,b)=>`${a}. místo z ${b}`],
 [/^(\d+) more (known|cards|days) to overtake (.+)\.$/,(m,n,u,who)=>`Na další místo (${who}) ti chybí ${n} ${u==='known'?csPl(n,'položka','položky','položek'):u==='cards'?csPl(n,'kartička','kartičky','kartiček'):csPl(n,'den','dny','dní')}.`],
 [/^Your first session: (\d+) new (characters|words), about (\d+) minutes\. Each one is introduced first, then you are tested on it\.$/,(m,n,k,t)=>`Tvoje první sezení: ${n} ${k==='words'?csPl(n,'nové slovo','nová slova','nových slov'):csPl(n,'nový znak','nové znaky','nových znaků')}, asi ${t} ${csPl(t,"minutu","minuty","minut")}. Každý ti nejdřív představím a pak tě z něj vyzkouším.`],
 [/^Next round · (\d+) left$/,(m,n)=>`Další kolo · zbývá ${n}`],
 [/^(\d+) left$/,(m,n)=>`zbývá ${n}`],
 [/^Stroke (\d+) of (\d+)$/,(m,a,b)=>`Tah ${a} z ${b}`],
 [/^Stroke (\d+) of (\d+) · mistakes (\d+)$/,(m,a,b,c)=>`Tah ${a} z ${b} · chyby ${c}`],
 [/^(\d+) strokes · mistakes (\d+)$/,(m,a,c)=>`${a} ${csPl(a,'tah','tahy','tahů')} · chyby ${c}`],
 [/^(\d+) strokes$/,(m,a)=>`${a} ${csPl(a,'tah','tahy','tahů')}`],
 [/^Character (\d+) of (\d+)$/,(m,a,b)=>`Znak ${a} z ${b}`],
 [/^Done · mistakes (\d+)$/,(m,c)=>`Hotovo · chyby ${c}`],
 [/^Done · (\d+) mistakes\. You can start over if you want\.$/,(m,c)=>`Hotovo · chyby: ${c}. Můžeš začít znovu.`],
 [/^Done · (\d+) mistakes\. Start over to write it again\.$/,(m,c)=>`Hotovo · chyby: ${c}. Začni znovu a napiš to ještě jednou.`],
 [/^Round (\d+) · (\d+) \/ (\d+)$/,(m,r,a,b)=>`Kolo ${r} · ${a} / ${b}`],
 [/^(\d+) due · (\d+) new (characters|words)$/,(m,a,b,k)=>`${a} k opakování · ${b} ${k==='words'?csPl(b,'nové slovo','nová slova','nových slov'):csPl(b,'nový znak','nové znaky','nových znaků')}`],
 [/^(\d+) in these lessons$/,(m,n)=>`${n} v těchto lekcích`],
 [/^(\d+) of (\d+) known$/,(m,a,b)=>`${a} z ${b} umíš`],
 [/^(\d+) (characters and words|characters|words|sentences|twin groups|cards)$/,(m,n,k)=>csN(n,k)],
 [/^(\d+) characters, (\d+) words and (\d+) sentences from the selected lessons\.$/,(m,a,b,c)=>`${csN(a,'characters')}, ${csN(b,'words')} a ${csN(c,'sentences')} z vybraných lekcí.`],
 [/^Extra words \((\d+)\)$/,(m,n)=>`Slovíčka navíc z lekcí (${n})`],
 [/^(\d+) points?$/,(m,n)=>`${n} ${csPl(n,'bod','body','bodů')}`],
 [/^(\d+) day streak(, studied today)?$/,(m,n,t)=>`${n} ${csPl(n,'den','dny','dní')} v řadě${t?', dnes splněno':''}`],
 [/^Question (\d+)$/,(m,n)=>`Otázka ${n}`],
 [/^(Intro|Lesson \d+)(, (Intro|Lesson \d+))*$/,m=>csLessons(m)],
 [/^Tone (\d)$/,(m,n)=>`${n}. tón`],
 [/^Tone (\d), (.+)$/,(m,n,r)=>`${n}. tón, ${T(r)??r}`],
 [/^Neutral tone, (.+)$/,(m,r)=>`Neutrální tón, ${T(r)??r}`],
 [/^Start (.+?) · (\d+) (characters and words|characters|words|twin groups|sentences)$/,(m,a,n,k)=>`Spustit: ${T(a)??a} · ${csN(n,k)}`],
 [/^See the (\d+) (characters and words|characters|words|sentences)$/,(m,n,k)=>`Zobrazit ${csN(n,k)}`],
 [/^✗ Still learning: (\d+)$/,(m,n)=>`✗ Neumím: ${n}`],
 [/^✓ Know: (\d+)$/,(m,n)=>`✓ Umím: ${n}`],
 [/^New cards come from (.+) · (characters|words)$/,(m,l,k)=>`Nové kartičky z: ${l==='no lessons'?'žádné lekce':csLessons(l)} · ${k==='words'?'slova':'znaky'}`],
 [/^Practise Lesson (\w+) sentences$/,(m,l)=>`Procvičit věty z lekce ${l}`],
 [/^Textbook p\. (\d+)$/,(m,n)=>`Učebnice s. ${n}`],
 [/^Study the (\d+) again$/,(m,n)=>`Projít ${n} znovu`],
 [/^Practise the (\d+) mistakes$/,(m,n)=>`Procvičit ${n} ${+n===1?'chybu':+n<5?'chyby':'chyb'}`],
 [/^Still learning: (\d+)\. Go through them again until they are all in the Know pile\.$/,(m,n)=>`Neumíš: ${n}. Projdi je znovu, dokud nebudou všechny v hromádce Umím.`],
 [/^Practise my (\d+) mistakes?$/,(m,n)=>`Procvičit ${n} ${csPl(n,'chybu','chyby','chyb')}`],
 [/^(\d+) h ago$/,(m,n)=>`před ${n} h`],[/^(\d+) d ago$/,(m,n)=>`před ${n} d`],
 [/^(.+) \(you\)$/,(m,n)=>`${n} (ty)`],
 [/^Your best is (.+)\.$/,(m,n)=>`Tvůj rekord je ${n}.`],
 [/^Reviewed today: (\d+) · all time: (\d+)$/,(m,a,b)=>`Dnes zopakováno: ${a} · celkem: ${b}`],
 [/^cards reviewed today: (\d+)\. Streak: (\d+) days?\.$/,(m,a,b)=>`Dnes zopakovaných kartiček: ${a}. Série: ${b} ${csPl(b,'den','dny','dní')}.`],
 [/^in (\d+) tones\. Which character did you hear\?$/,(m,n)=>`ve ${n} tónech. Který znak jsi slyšel(a)?`],
 [/^You picked (.+)\. Play it again and listen for the (.+) shape\.$/,(m,a,b)=>`Vybral(a) jsi ${a.replace(/tone (\d)/g,'$1. tón')}. Přehraj si to znovu a poslouchej ${T(b)??b} průběh.`],
 [/^Why it means “$/,()=>'Proč to znamená „'],
 [/^You typed “(.+)”\. Accepted answers: (.+)$/,(m,a,b)=>`Napsal(a) jsi „${a}“. Uznávám: ${b}`],
 [/^Traditional (\S+)$/,(m,c)=>`Tradiční ${c}`],[/^Simplified (\S+)$/,(m,c)=>`Zjednodušené ${c}`],
 [/^(\d+)\+? results?$/,(m,n)=>`${m.replace(/ results?$/,'')} ${csPl(n,'výsledek','výsledky','výsledků')}`],
 [/^You have done (\d+) reviews(?: and know (\d+) items)?(?:, with a (\d+)-day streak)?\. For now it is all only in this browser\.$/,(m,n,k,st)=>`Máš za sebou ${n} opakování${k?`, umíš ${k} ${csPl(k,'položku','položky','položek')}`:''}${st?` a držíš sérii ${st} ${csPl(st,'den','dny','dní')}`:''}. Zatím je to všechno jen v tomhle prohlížeči.`],
 [/^You have a (\d+)-day streak\. You see it and keep it only with an account, on your phone and computer too\.$/,(m,n)=>`Máš sérii ${n} ${csPl(n,'den','dny','dní')} v řadě. Uvidíš ji a nepřijdeš o ni, jen když si založíš účet, a pak ji máš i na telefonu a počítači.`],
 [/^(\d+) characters · (\d+) words · (\d+) lessons$/,(m,a,b,c)=>`${csN(a,'characters')} · ${csN(b,'words')} · ${c} ${csPl(c,'lekce','lekce','lekcí')}`],
 [/^(\d+) of (\d+) known$/,(m,a,b)=>`umíš ${a} z ${b}`]
];
/* Czech for the pinyin dictation trainer */
Object.assign(CS,{"Chinese Phonetics – test":"Fonetika čínštiny – test","Test prep: initials, finals, tones, words":"Příprava na test: iniciály, finály, tóny, slova",
 "Initials":"Iniciály","Finals and tone":"Finály a tón","Whole words":"Celá slova","Tell apart":"Rozlišování","Practice test":"Zkušební test",
 "Hear a syllable, type its initial. Test items 1–25.":"Uslyšíš slabiku a napíšeš její iniciálu. V testu položky 1–25.",
 "The initial is shown, type the final with its tone. Items 26–50.":"Iniciálu vidíš, napiš finálu s tónem. Položky 26–50.",
 "Pick the tone of each syllable of a word. Items 51–75.":"Urči tón každé slabiky slova. Položky 51–75.",
 "Type the whole word with its tones. Items 76–100.":"Napiš celé slovo i s tóny. Položky 76–100.",
 "Two syllables that differ in one sound. Which one did you hear?":"Dvě slabiky, které se liší jednou hláskou. Kterou jsi slyšel(a)?",
 "100 items like the real test. No feedback until the answer sheet at the end.":"100 položek jako ve skutečném testu. Výsledky uvidíš až v opraveném archu na konci.",
 "Get ready for the phonetics test: 100 dictated items, 80% to pass. You hear a syllable or a word, you write it in pinyin.":"Příprava na test z fonetiky: 100 diktovaných položek, k úspěchu potřebuješ 80 %. Uslyšíš slabiku nebo slovo a zapíšeš ho v pinyinu.",
 "Not tried yet":"Zatím nezkoušeno","Focus on weak spots":"Zaměřit se na slabá místa","Everything evenly":"Všechno stejně",
 "Weak spots: hard initials (z zh c ch s sh j q x r), hard finals (ong eng ang an en in ing ian uan un ue …) and your own mistakes come up more often. The practice test is always mixed evenly.":"Slabá místa: těžké iniciály (z zh c ch s sh j q x r), těžké finály (ong eng ang an en in ing ian uan un ue …) a tvoje vlastní chyby přijdou na řadu častěji. Zkušební test je vždy namíchaný rovnoměrně.",
 "Voice and speed":"Hlas a rychlost","Your weak spots":"Tvoje slabá místa",
 "Nothing yet. Your most frequent mix-ups show up here, for example ong → eng.":"Zatím nic. Tady se ukáže, co si nejčastěji pleteš, třeba ong → eng.",
 "Practice tests:":"Zkušební testy:","Reset dictation stats…":"Smazat statistiky diktátu…","Delete the dictation stats?":"Smazat statistiky diktátu?",
 "Start":"Začít","Slower":"Pomaleji","Start the test":"Začít test","100 items":"100 položek",
 "No Chinese voice on this device, so you won't hear anything.":"Na tomhle zařízení chybí čínský hlas, takže nic neuslyšíš.",
 "Mac: System Settings → Accessibility → Spoken Content → System voice → Manage voices → Chinese. Download a voice, then reload this page.":"Mac: Nastavení systému → Zpřístupnění → Mluvený obsah → Systémový hlas → Spravovat hlasy → čínština. Stáhni hlas a pak stránku obnov.",
 "Windows: Settings → Time & language → Speech → Add voices → Chinese (Simplified, China).":"Windows: Nastavení → Čas a jazyk → Řeč → Přidat hlasy → čínština (zjednodušená, Čína).",
 "iPhone and Android phones usually have one already.":"iPhone a telefony s Androidem ho obvykle už mají.",
 "Chinese voice":"Čínský hlas","Play a sample":"Přehrát ukázku","Speed":"Rychlost",
 "The voice is your device's speech synthesis, not a native speaker. It is good practice, but now and then it may read a tone oddly.":"Hlas je syntéza řeči tvého zařízení, ne rodilý mluvčí. Na procvičení dobrý, ale občas může nějaký tón přečíst divně.",
 "Could not load the syllables. Check your connection and try again.":"Slabiky se nepodařilo načíst. Zkontroluj připojení a zkus to znovu.",
 "Play again":"Přehrát znovu","again":"znovu","I don't know":"Nevím","Missing initial":"Chybějící iniciála",
 "Initial, e.g. zh":"Iniciála, např. zh","Final and tone, e.g. ong1 or ōng":"Finála a tón, např. ong1 nebo ōng","Whole word, e.g. yin1yue4 or yīnyuè":"Celé slovo, např. yin1yue4 nebo yīnyuè",
 "Your answer":"Tvoje odpověď","Your answer:":"Tvoje odpověď:","(nothing)":"(nic)","This syllable has no initial.":"Tahle slabika nemá iniciálu.",
 "Enter checks, Shift+Enter plays again.":"Enter zkontroluje, Shift+Enter přehraje znovu.",
 "Enter checks, Shift+Enter plays again. Type ü as v.":"Enter zkontroluje, Shift+Enter přehraje znovu. ü piš jako v.",
 "Tap a tone for each syllable, or press 1–4. Shift+Enter plays again.":"Vyber tón pro každou slabiku, nebo mačkej 1–4. Shift+Enter přehraje znovu.",
 "Which one did you hear? Press 1 or 2. Shift+Enter plays again.":"Kterou jsi slyšel(a)? Zmáčkni 1 nebo 2. Shift+Enter přehraje znovu.",
 "Tap a tone for each syllable, or press 1–4. Enter goes on, Shift+Enter plays again.":"Vyber tón pro každou slabiku, nebo mačkej 1–4. Enter pokračuje, Shift+Enter přehraje znovu.",
 "Enter goes on, Shift+Enter plays again.":"Enter pokračuje, Shift+Enter přehraje znovu.",
 "✓ Correct":"✓ Správně","✗ Not quite":"✗ Tohle ne",
 "Counted as right. After j, q, x and y, ü is written u:":"Uznáno. Po j, q, x a y se ü píše jako u:",
 "This one comes back in a moment.":"Tahle se za chvíli vrátí.","Every answer right.":"Všechno správně.",
 "Wrong answers came back until the round was over.":"Chybné odpovědi se vracely až do konce kola.",
 "Mix-ups this round:":"Co se ti v tomhle kole pletlo:","To listen to again:":"Poslechni si znovu:","Next round":"Další kolo",
 "‹ End":"‹ Ukončit","Finish the test":"Dokončit test","Leave the test? Your answers will be lost.":"Opustit test? Odpovědi se ztratí.",
 "Passed":"Splněno","Not passed yet":"Zatím nesplněno","You need 80% to pass.":"K úspěchu potřebuješ 80 %.",
 "Mistakes in each part (out of 25)":"Chyby v jednotlivých částech (z 25)","Corrected answer sheet":"Opravený arch","New test":"Nový test","wrong":"špatně","Focus":"Zaměření"});
CS_P.push(
 [/^(\d+)% right · (\d+) answers$/,(m,a,n)=>`${a} % správně · ${n} ${csPl(n,'odpověď','odpovědi','odpovědí')}`],
 [/^Last: (\d+)%$/,(m,a)=>`Naposledy: ${a} %`],
 [/^Tone (\d) → (\d)$/,(m,a,b)=>`${a}. tón → ${b}.`]);
/* Your path, step by step (js/units.js) */
Object.assign(CS,{"Lesson review":"Opakování lekce","Here":"Tady jsi",
 "Finish the lesson before it to open this one.":"Lekce se odemkne, až dokončíš tu předchozí.",
 "Everything from this lesson, mixed: words, characters, tones, sentences and grammar.":"Všechno z téhle lekce namíchané dohromady: slova, znaky, tóny, věty a gramatika.",
 "Finish the units before it first.":"Nejdřív dokonči podbody před ním.","Take the Final test":"Udělat Finální test","Play it again":"Zahrát znovu",
 "Choose the meaning":"Vyber význam","Choose the Chinese":"Vyber čínsky","Listen and choose":"Poslechni si a vyber","Type the pinyin":"Napiš pinyin",
 "Match the pairs":"Spoj dvojice","Listen and build the sentence":"Poslechni si a slož větu","Write it from memory":"Napiš ho zpaměti","Trace the character":"Obtáhni znak",
 "Can't write now":"Teď psát nemůžu","New grammar":"Nová gramatika","Excellent!":"Výborně!","Not quite. It will come back.":"Ne úplně. Ještě se k tomu vrátíme.",
 "Pieces in red are in the wrong place. Fix the order and check again.":"Červené dílky jsou na špatném místě. Oprav pořadí a zkontroluj znovu.",
 "Gold!":"Zlatá!","Level up!":"Úroveň výš!","Unit complete!":"Podbod hotový!","right the first time":"správně napoprvé","Final test ›":"Finální test ›","‹ Your path":"‹ Tvoje cesta",
 "Gold · level 3 of 3":"Zlatá · úroveň 3 ze 3",
 "Everything from this lesson":"Všechno z lekce","Leave this unit? It is not finished yet, so it stays open on your path.":"Opustit podbod? Ještě není dokončený, takže na cestě zůstane otevřený.","Mistakes practised":"Chyby procvičené","Build ›":"Stavět ›","Test ›":"Test ›","Previous lesson":"Předchozí lekce","Next lesson":"Další lekce",
 "Your path, step by step":"Tvoje cesta krok za krokem",
 "Every lesson on Your path is now split into short units of about 5 new words, with mixed exercises, like in a language game.":"Každá lekce na Tvé cestě je teď rozdělená na krátké podbody po zhruba 5 nových slovech s namíchanými úlohami, jako ve hře na jazyky.",
 "Home › Your path":"Domů › Tvoje cesta",
 "One unit takes 3 to 5 minutes: meet the new words, then choose, listen, type the pinyin, fill in the tones, match pairs, build sentences and write characters. Mistakes come back at the end.":"Jeden podbod zabere 3 až 5 minut: seznámíš se s novými slovy, pak vybíráš, posloucháš, píšeš pinyin, doplňuješ tóny, spojuješ dvojice, skládáš věty a píšeš znaky. Chyby se vrátí na konci.",
 "Units open one after another. Grammar units come between the words, then a lesson review and the Final test, which stamps the seal as before.":"Podbody se odemykají jeden po druhém. Mezi slovy jsou podbody s gramatikou, na konci opakování lekce a Finální test, který jako dřív orazítkuje pečeť.",
 "Play a finished unit again at level 2 and 3 (gold): fewer hints, more typing and writing from memory.":"Hotový podbod můžeš zahrát znovu na úrovni 2 a 3 (zlatá): méně nápověd, víc psaní pinyinu a znaků zpaměti.",
 "Know a lesson already? Pass its Final test to skip straight to it. What you have learnt so far counts: units with words you know are done.":"Lekci už umíš? Splň její Finální test a přeskočíš rovnou k ní. Co už umíš, se počítá: podbody se slovy, která znáš, jsou hotové.",
 "Each lesson has its own old Chinese ink landscape from The Metropolitan Museum of Art (public domain), shown whole while you scroll.":"Každá lekce má svou starou čínskou tušovou malbu z Metropolitního muzea v New Yorku (volné dílo), celou a viditelnou i při posouvání.","New words are taught two at a time, a mistake comes back a few exercises later, and after a unit you can practise its mistakes.":"Nová slova se učí po dvou, chyba se vrátí o pár úloh později a po podbodu si můžeš procvičit své chyby."});
CS_P.push(
 [/^Words (\d+)$/,(m,n)=>`Slova ${n}`],
 [/^(\d+)% stamps the seal$/,(m,n)=>`${n} % orazítkuje pečeť`],
 [/^(\d+) \/ (\d+) floors$/,(m,a,b)=>`${a} / ${b} ${csPl(+b,'patro','patra','pater')}`],
 [/^Build floor (\d+): (.+)$/,(m,n,u)=>`Stavět ${n}. patro: ${T(u)||u}`],
 [/^Grammar (\d+)$/,(m,n)=>`Gramatika ${n}`],
 [/^(\d+) \/ (\d+) units$/,(m,a,b)=>`${a} / ${b} ${csPl(+b,'podbod','podbody','podbodů')}`],
 [/^Know it already\? Take the Final test of (.+)$/,(m,l)=>`Už to umíš? Přeskoč sem Finálním testem (${csLessons(l)})`],
 [/^(\d+) questions on the words and characters of the lesson\. (\d+)% stamps the seal\.$/,(m,n,p)=>`${n} otázek na slova a znaky lekce. ${p} % orazítkuje pečeť.`],
 [/^Level (\d) of 3$/,(m,n)=>`Úroveň ${n} ze 3`],
 [/^Practise at level (\d)$/,(m,n)=>`Procvičit na úrovni ${n}`],
 [/^about (\d+) min$/,(m,n)=>`asi ${n} min`],
 [/^Every unit of (.+) is done\. Take the Final test to stamp the seal\.$/,(m,l)=>`${csLessons(l)}: všechny podbody hotové. Udělej Finální test a orazítkuj pečeť.`],
 [/^You typed “(.*)”\.$/,(m,v)=>`Napsal(a) jsi „${v}“.`],
 [/^Accepted: (.+)$/,(m,v)=>`Správně je: ${v}`],
 [/^(\d+) \/ (\d+) read$/,(m,a,b)=>`${a} / ${b} přečteno`],
 [/^(\d+) \/ (\d+) right the first time$/,(m,a,b)=>`${a} / ${b} správně napoprvé`],
 [/^You'll find the original text in the textbook IC 1\/1, Lesson (\d+)\.$/,(m,n)=>`Původní text najdeš v učebnici IC 1/1, lekce ${n}.`]);
/* Privacy, Report a problem and the iPhone Home Screen hint (js/help.js) */
Object.assign(CS,{"Privacy":"Soukromí","Report a problem":"Nahlásit chybu","Report a problem on this screen":"Nahlásit chybu na téhle obrazovce",
 "What is stored and who can see it:":"Co se ukládá a kdo to vidí:","Home":"Domů",
 "Add it to your Home Screen":"Přidej si ji na plochu",
 "‹ Back to":"‹ Zpět na", "Stamped!":"Orazítkováno!","Stamped · level 3 of 3":"Orazítkováno · úroveň 3 ze 3","Play it at all three levels to get its stamp.":"Zahraj ho na všech třech úrovních a dostaneš razítko.",
 "Install the app":"Nainstaluj si aplikaci","Install":"Nainstalovat","Add to Home Screen":"Přidat na plochu","The app is on your Home Screen ✓":"Aplikace je na ploše ✓",
 "It gets its own icon and opens full screen, like any other app. Reminders also come more reliably.":"Dostane vlastní ikonu a otevře se přes celou obrazovku jako každá jiná aplikace. Připomínky pak chodí spolehlivěji.",
 "Install the app: it gets its own icon, opens full screen and reminders come more reliably.":"Nainstaluj si aplikaci: dostane vlastní ikonu, otevře se přes celou obrazovku a připomínky chodí spolehlivěji.",
 "In Safari, tap Share (the square with an arrow), then Add to Home Screen.":"V Safari klepni na Sdílet (čtvereček se šipkou) a pak na Přidat na plochu.",
 "Open this page in Safari, tap Share (the square with an arrow), then Add to Home Screen.":"Otevři tuhle stránku v Safari, klepni na Sdílet (čtvereček se šipkou) a pak na Přidat na plochu.",
 "In Chrome, open the menu ⋮ and tap Add to Home screen (or Install app). In Samsung Internet: menu ☰ → Add page to → Home screen. In Firefox: menu ⋮ → Install.":"V Chromu otevři menu ⋮ a klepni na Přidat na plochu (nebo Nainstalovat aplikaci). V Samsung Internetu: menu ☰ → Přidat stránku na → Domovská obrazovka. Ve Firefoxu: menu ⋮ → Nainstalovat.",
 "In Chrome or Edge, click the install icon at the right end of the address bar, or open the menu and choose Install. In Safari on a Mac: File → Add to Dock.":"V Chromu nebo Edgi klikni na ikonu instalace vpravo v adresním řádku, nebo otevři menu a vyber Nainstalovat. V Safari na Macu: Soubor → Přidat do Docku.",
 "In Safari, tap Share (the square with an arrow), then Add to Home Screen. The app then opens like any other, full screen.":"V Safari klepni na Sdílet (čtvereček se šipkou) a pak na Přidat na plochu. Aplikace se pak otevírá jako každá jiná, přes celou obrazovku."});
function T(s){
  if(Object.prototype.hasOwnProperty.call(CS,s))return CS[s];
  for(const [re,f] of CS_P){const m=s.match(re);if(m)return f(...m)}
  if(s.startsWith('· ')){const t=T(s.slice(2));return t==null?null:'· '+t}
  if(s.includes(' · ')){const parts=s.split(' · ');let ch=false;const out=parts.map(x=>{const t=x?T(x):null;if(t!=null){ch=true;return t}return x});if(ch)return out.join(' · ')}
  return null;
}
/* a word that needs another Czech word in one place (Clear on the drawing tools is Smazat, not Zrušit): CS['<context>|<text>'],
   for text inside an element with data-i18n-ctx="<context>" */
function trWS(s,ctx){const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/);if(!m[2]||!/[A-Za-z]/.test(m[2]))return s;
  const t=ctx&&Object.prototype.hasOwnProperty.call(CS,ctx+'|'+m[2])?CS[ctx+'|'+m[2]]:T(m[2]);return t==null?s:m[1]+t+m[3]}
const trCtx=p=>{const c=p.closest('[data-i18n-ctx]');return c?c.dataset.i18nCtx:''};
const I18N_SKIP='script,style,textarea,.han,.py,.meaning,.examzh,[data-lang],[data-noi18n]';
/* Czech for "Can't listen now" (js/speech.js) */
Object.assign(CS,{"Can't listen now":"Teď nemůžu poslouchat","Listening exercises off for 15 min":"Poslechová cvičení vypnutá na 15\u00a0min","Turn on":"Zapnout",
 "Listening exercises are off. Turn them on":"Poslechová cvičení jsou vypnutá. Zapnout","Listening exercises are off":"Poslechová cvičení jsou vypnutá",
 "Listening is switched off":"Poslech je vypnutý","No listening for now":"Teď bez poslechu","Turn on listening":"Zapnout poslech",
 "You switched the listening exercises off in Settings › Sound. This exercise is all about listening.":"Poslechová cvičení máš vypnutá v Nastavení › Zvuk. Tohle cvičení je celé o poslechu.",
 "This exercise is all about listening, so the round ends here. Nothing counts as a mistake. Come back when you can listen.":"Tohle cvičení je celé o poslechu, takže kolo tady končí. Nic se nepočítá jako chyba. Vrať se, až budeš moct poslouchat.",
 "Build sentences instead":"Radši skládat věty","Listening exercises":"Poslechová cvičení",
 "Lessons and practice leave out the exercises that need sound, for example on the way to school. The tests keep them.":"Lekce a procvičování vynechají cvičení, která potřebují zvuk, třeba cestou do školy. Testy je nechávají.",
 "Exercises where you listen and choose, build a sentence from listening or take a dictation. Switch them off if you often study where you cannot listen.":"Cvičení, kde posloucháš a vybíráš, skládáš větu podle poslechu nebo píšeš diktát. Vypni je, pokud se často učíš tam, kde nemůžeš poslouchat.",
 "Can't listen now? Skip it":"Nemůžeš teď poslouchat? Přeskoč to",
 "In a lesson, every exercise that needs sound has a small Can't listen now link under the answers.":"V lekci má každé cvičení, které potřebuje zvuk, pod odpověďmi malý odkaz Teď nemůžu poslouchat.",
 "A tap skips it without a mistake: the same word comes as a reading exercise instead, so the unit keeps its length.":"Klepnutím ho přeskočíš bez chyby: stejné slovo přijde jako cvičení na čtení, takže podbod zůstane stejně dlouhý.",
 "Listening exercises then stay off for 15 minutes. The crossed-out speaker at the top turns them back on.":"Poslechová cvičení pak zůstanou 15 minut vypnutá. Přeškrtnutý reproduktor nahoře je zase zapne.",
 "Studying on the bus every day? Switch them off for good in Settings › Sound. The Final test and the practice tests always keep the listening.":"Učíš se každý den v autobuse? Vypni je natrvalo v Nastavení › Zvuk. Finální test a cvičné testy si poslech nechávají vždycky.",
 "A lesson, Learn, or the listening trainers":"Lekce, Učení nebo poslechová cvičení"});
/* Czech for Chinese Grammar I – tests (js/grammar.js, gtests) */
Object.assign(CS,{"End-of-term test":"Závěrečný test","Final":"Závěrečný","‹ End-of-term test":"‹ Závěrečný test",
 "The practice tests with their official solutions, and new sentences":"Cvičné testy s oficiálním řešením a nové věty",
 "The practice tests of the course Gramatika čínštiny I with their official solutions, and new sentences on the same grammar. The note under a sentence gives other right answers, and says which words are from outside the textbook.":"Cvičné testy z předmětu Gramatika čínštiny I s oficiálním řešením a nové věty na stejnou gramatiku. Poznámka pod větou uvádí další správné odpovědi a která slova nejsou z učebnice.",
 "Chinese Grammar I – tests: the official solutions":"Gramatika čínštiny 1 – testy: oficiální řešení",
 "The answers now follow the official solutions of all the practice tests, and the end-of-term test of 10 December is there too.":"Odpovědi teď odpovídají oficiálnímu řešení všech cvičných testů a přibyl i závěrečný test z 10. prosince.",
 "Home › Courses › Chinese Grammar I – tests › End-of-term test":"Domů › Předměty › Gramatika čínštiny 1 – testy › Závěrečný test",
 "Other right answers from the solutions are in the note under a sentence.":"Další správné odpovědi z řešení jsou v poznámce pod větou.",
 "The dates of Tests 6–9 are the real ones now, and Test 6 has two more sentences.":"Testy 6–9 mají správná data a Test 6 má o dvě věty víc.",
 "The end-of-term test: 26 sentences from the test and 12 new ones.":"Závěrečný test: 26 vět z testu a 12 nových."});
Object.assign(CS,{"Chinese Grammar I – tests":"Gramatika čínštiny 1 – testy","The weekly practice tests and the midterm, with new sentences":"Týdenní cvičné testy a midterm, k tomu nové věty",
 "Review test":"Opakovací test","From the test":"Z testu","New sentences":"Nové věty","Midterm":"Midterm",
 "The weekly practice tests of the course Gramatika čínštiny I, with new sentences on the same grammar. A few words are from outside the textbook; the note under a sentence says which.":"Týdenní cvičné testy z předmětu Gramatika čínštiny I a k nim nové věty na stejnou gramatiku. Pár slov není z učebnice; která, to říká poznámka pod větou.",
 "The weekly grammar tests of the course, the midterm included, to practise one test at a time.":"Týdenní testy z gramatiky včetně midtermu, na procvičení po jednom testu.",
 "Home › Courses › Chinese Grammar I – tests":"Domů › Předměty › Gramatika čínštiny 1 – testy",
 "Each test has its own sentences and new ones on the same grammar. Practise all of them, or only one group.":"Každý test má své věty a k nim nové na stejnou gramatiku. Procvičuj všechny, nebo jen jednu skupinu.",
 "Build the sentence, translate it into Chinese or build it from listening. A note under the answer points out the tricky part.":"Slož větu, přelož ji do čínštiny nebo ji slož podle poslechu. Poznámka pod odpovědí upozorní na záludné místo."});
/* Czech for the course screen's Show switches and for drawing a whole sentence (Translate into Chinese · Draw) */
Object.assign(CS,{"Show:":"Zobrazit:","show|Chinese":"Čínsky","show|Pinyin":"Pinyin","Tap to reveal":"Klepni pro odkrytí",
 "Stroke":"Tah","draw|Clear":"Smazat","Char":"Znak","Outline":"Obrys","Outline hint, half a point":"Nápověda obrys, za půl bodu",
"Next stroke:":"Další tah:","Empty":"Prázdné","Draw a character, then tap it here to put it into the red box.":"Nakresli znak a klepnutím na něj tady ho vložíš do červeného rámečku.",
 "Every box is filled. Check, or tap a box to redraw it.":"Všechny rámečky jsou plné. Zkontroluj, nebo klepni na rámeček a nakresli ho znovu.",
 "dot":"tečka","with a turn":"se zalomením","rising to the right":"zvedá se doprava","horizontal, left to right":"vodorovně, zleva doprava",
 "falling to the right":"šikmo doprava dolů","vertical, top to bottom":"svisle, shora dolů","falling to the left":"šikmo doleva dolů",
 "More":"Další možnosti","Hint: the words":"Nápověda: slova",
 "Trace each stroke in order. A hint appears after two misses.":"Obtáhni každý tah ve správném pořadí. Po dvou chybách se ukáže nápověda.",
 "How well did you remember it? Under each button: when the card comes back.":"Jak dobře sis vzpomněl(a)? Pod každým tlačítkem je, kdy se kartička vrátí.",
 "the right one is":"správně je","↻ Replay":"↻ Přehrát znovu",
 "Draw a whole sentence":"Kreslení celých vět","Translate into Chinese › Draw has a box for every character of the sentence.":"Překlad do čínštiny › Kreslit má rámeček pro každý znak věty.",
 "Sentences › Translate into Chinese › Draw":"Věty › Překlad do čínštiny › Kreslit",
 "Draw a character and tap the right one among the suggestions; it goes into the red box.":"Nakresli znak a mezi návrhy klepni na ten správný; vloží se do červeného rámečku.",
 "Outline shows the character faintly, how many strokes it has and where the next stroke starts. It costs half a point.":"Obrys ukáže znak slabě v pozadí, kolik má tahů a kde začíná další tah. Stojí půl bodu.",
 "The result shows your handwriting over the right characters and replays the first wrong one stroke by stroke.":"Výsledek ukáže tvoje písmo nad správnými znaky a první chybný znak přehraje tah po tahu.",
 "Chinese Grammar I – tests: the Czech sentence comes first, and two switches hide the Chinese or the pinyin so you can test yourself.":"Gramatika čínštiny 1 – testy: česká věta je první a dva přepínače skryjí čínštinu nebo pinyin, aby ses mohl(a) vyzkoušet."});
CS_P.push([/^(\d+) \/ (\d+) lessons sealed$/,(m,a,b)=>`${a} / ${b} lekcí s pečetí`]);
CS_P.push([/^(\d+) of (\d+) characters right$/,(m,a,n)=>`${a} z ${n} znaků správně`],
 [/^(\d+)\/(\d+) strokes$/,(m,a,n)=>`${a}/${n} ${+n===1?'tah':+n<5?'tahy':'tahů'}`],
 [/^↻ (.+) goes into your character writing review\.$/,(m,c)=>`↻ ${c} se přidá do opakování psaní znaků.`]);
CS_P.push([/^Paused until (.+)\. Tap On to have them back now\.$/,(m,t)=>`Vypnutá do ${t}. Klepnutím na Zapnuto je máš zpátky hned.`]);
const ORIG=new WeakMap(),ORIGA=new WeakMap();
function trText(n){const p=n.parentElement;if(!p||p.closest(I18N_SKIP))return;const cur=n.nodeValue;let en=ORIG.get(n);
  const ctx=trCtx(p);if(en===undefined||(cur!==en&&cur!==trWS(en,ctx))){en=cur;ORIG.set(n,en)}
  const want=LANG==='cs'?trWS(en,ctx):en;if(cur!==want)n.nodeValue=want}
function trAttrs(el){if(el.closest('[data-lang],[data-noi18n]'))return;let o=ORIGA.get(el);
  for(const a of ['placeholder','aria-label','title']){const v=el.getAttribute(a);if(v==null)continue;if(!o){o={};ORIGA.set(el,o)}let en=o[a];
    if(en===undefined||(v!==en&&v!==trWS(en))){en=v;o[a]=en}const want=LANG==='cs'?trWS(en):en;if(v!==want)el.setAttribute(a,want)}}
const ZH_SEL='.han,.han-in,.ruby,.examzh,.zh',PY_SEL='.py,.pyl',EN_SEL='.meaning,.ge .en,.gp>p,.ghow li,.gtip,.gen,.story,.ex p';
function markZh(root){const z=document.body.classList.contains('trad')?'zh-Hant':'zh-Hans';
  if(root.matches(ZH_SEL))root.lang=z;else if(root.matches(PY_SEL))root.lang='zh-Latn-pinyin';
  root.querySelectorAll(ZH_SEL).forEach(e=>{if(e.lang!==z)e.lang=z});root.querySelectorAll(EN_SEL).forEach(e=>{if(!e.lang)e.lang='en'});root.querySelectorAll(PY_SEL).forEach(e=>{e.lang='zh-Latn-pinyin'})}
function trTree(root){if(root.nodeType===3){trText(root);return}if(root.nodeType!==1||root.closest('script,style'))return;markZh(root);
  if(root.matches('[placeholder],[aria-label],[title]'))trAttrs(root);
  root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(trAttrs);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())trText(n)}
function setLang(l){LANG=l==='cs'?'cs':'en';store.set('ic-lang',LANG);document.documentElement.lang=LANG;trTree(document.body);
  document.querySelectorAll('[data-lang-set]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.langSet===LANG)));
  document.querySelectorAll('.langdd .cur').forEach(e=>e.textContent=LANG==='cs'?'CZ':'EN');langMenu(false)}
function langMenu(open,dd){document.querySelectorAll('.langdd').forEach(d=>{const o=open&&d===dd,m=d.querySelector('.langmenu'),was=!m.hidden;m.hidden=!o;d.querySelector('.langbtn').setAttribute('aria-expanded',String(o));if(o&&!was)(m.querySelector('[aria-pressed="true"]')||m.querySelector('button')).focus();else if(!o&&was&&m.contains(document.activeElement))d.querySelector('.langbtn').focus()})}
document.addEventListener('click',e=>{const b=e.target.closest('.langbtn');if(b){const dd=b.closest('.langdd');langMenu(dd.querySelector('.langmenu').hidden,dd);return}if(!e.target.closest('.langmenu'))langMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')langMenu(false)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lang-set]');if(b){e.stopPropagation();setLang(b.dataset.langSet)}},true);
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')trText(m.target);else if(m.type==='attributes')trAttrs(m.target);else m.addedNodes.forEach(trTree)}})
  .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']});
setLang(LANG);
