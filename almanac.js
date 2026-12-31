/* Dagens blad (Today's page). A tear-off calendar from the Institute: the date, the week, whose name day it is, what sort of day it is,
   one piece of advice, one Swedish word and three small duties. When the duties are done the page is stamped LAGOM, and that is enough for today.
   Also the Name Day Office, which finds or issues a name day for every first name in the world.
   Shared by the website and the app. Needs days.js. Use: SPAlmanac.mount(element, {sv, onRound, onPet})
   Under the page: the visitor's sunflower, one seed for every page torn off (search for 'The sunflower').
   Kept on the device only: 'sp-alm' {t: last page torn off, n: pages torn off, s: last day stamped} and 'sp-name' (a first name, if somebody typed one). */
(function () {
  const KEY = 'sp-alm', NK = 'sp-name';
  // [short, in English, in Swedish]
  const ADVICE = [
    ['Bär din låda.', 'Wear your box.', 'Bär din låda.'],
    ['Det är tyst där inne.', 'It is quiet in there. Enjoy it.', 'Det är tyst där inne. Njut av det.'],
    ['Ingen frågar dig om vägen.', 'Nobody asks you for directions when you wear a box.', 'Ingen frågar dig om vägen när du bär låda.'],
    ['Det regnar inte på tankarna.', 'The rain stays off your thoughts.', 'Det regnar inte på tankarna.'],
    ['Vänd dig inte om.', 'Do not turn around.', 'Vänd dig inte om.'],
    ['De flesta återhämtade sig.', 'Most of them recovered.', 'De flesta återhämtade sig.'],
    ['Sjung på ditt eget sätt.', 'Sing your own way, with no shame.', 'Sjung på ditt eget sätt, utan skam.'],
    ['En låda är ingen hatt.', 'A box is not a hat. Please do not call it a hat.', 'En låda är ingen hatt. Kalla den inte hatt, tack.'],
    ['Titta tillbaka, lugnt.', 'If a rooster looks at you, look back. Calmly.', 'Om en tupp tittar på dig, titta tillbaka. Lugnt.'],
    ['Kliv åt sidan.', 'If you hear a piano falling, step aside, as the rooster does.', 'Om du hör ett piano falla, kliv åt sidan, som tuppen gör.'],
    ['Förklara ingenting.', 'Never explain yourself. It has worked for the rooster.', 'Förklara dig aldrig. Det har fungerat för tuppen.'],
    ['Titta bakom soffan.', 'Check behind the couch. That is where it usually is.', 'Titta bakom soffan. Det är oftast där den är.'],
    ['Ett ägg är ingen lampa.', 'If you find a chrome egg, do not use it as a lamp.', 'Om du hittar ett kromägg, använd det inte som lampa.'],
    ['Den vet var du bor.', 'It knows where you live. That is fine.', 'Den vet var du bor. Det är i sin ordning.'],
    ['Vik längs den prickade linjen.', 'Fold along the dotted line. There is no dotted line. Fold anyway.', 'Vik längs den prickade linjen. Det finns ingen prickad linje. Vik ändå.'],
    ['Le mot en främlings huvud.', 'Today, smile at a stranger\u2019s head.', 'Le i dag mot en främlings huvud.'],
    ['Silver Penis-dagen firas överallt.', 'Silver Penis Day is observed worldwide. Act accordingly.', 'Silver Penis-dagen firas i hela världen. Bete dig därefter.'],
    ['Lådan går överst.', 'The box goes on top. Keep your face uncovered and breathe normally.', 'Lådan sitter överst. Låt ansiktet vara fritt och andas som vanligt.'],
    ['Håll lådan torr.', 'Keep your box dry. Keep your rooster closer.', 'Håll lådan torr. Håll tuppen nära.'],
    ['Vi ber om ursäkt.', 'We are very sorry. For what, the Institute has not said.', 'Vi ber så mycket om ursäkt. Institutet har inte sagt för vad.'],
    ['Gå en omväg.', 'Take the long way round. The rooster always does.', 'Gå en omväg. Det gör tuppen alltid.'],
    ['Drick lite vatten.', 'Drink some water. Give the rooster some too.', 'Drick lite vatten. Ge tuppen lite också.'],
    ['Säg hej i trapphuset.', 'Say hello to a neighbour today. It will be over quickly.', 'Säg hej till en granne i dag. Det går fort över.'],
    ['Öppna brevet.', 'Open the letter. It is rarely as bad as the envelope.', 'Öppna brevet. Det är sällan så illa som kuvertet.'],
    ['Ta en paus.', 'Take a break. The box can wait. It is very good at it.', 'Ta en paus. Lådan kan vänta. Den är bra på det.'],
    ['Ta den sista biten.', 'Take the last piece. Everybody has been waiting for somebody to do it.', 'Ta den sista biten. Alla har väntat på att någon ska göra det.'],
    ['Ring någon.', 'Ring somebody today. Let it ring at least twice.', 'Ring någon i dag. Låt minst två signaler gå fram.'],
    ['Det finns inget dåligt väder.', 'There is no bad weather. There is only the wrong box.', 'Det finns inget dåligt väder, bara fel låda.'],
    ['Nummerlappen har ingen brådska.', 'The queue ticket does not go faster if you look at it. Look anyway.', 'Kön går inte fortare för att du tittar på nummerlappen. Titta ändå.'],
    ['Borta bra, men låda bäst.', 'Away is good, but a box is best. It is an old saying, nearly.', 'Borta bra, men låda bäst.'],
    ['Lägg dig i tid.', 'Go to bed on time. The rooster will deal with the morning.', 'Lägg dig i tid. Tuppen tar hand om morgonen.'],
    ['Lita på din låda.', 'Trust your box. It has never said a bad word about you.', 'Lita på din låda. Den har aldrig sagt ett ont ord om dig.'],
    ['Det kunde ha varit en låda.', 'That meeting could have been a box.', 'Det där mötet kunde ha varit en låda.'],
    ['Fråga hur någon mår.', 'Ask somebody how they are. Then stay for the answer.', 'Fråga någon hur det är. Stanna sedan kvar och lyssna på svaret.'],
    ['Alla tuppar är inte dina.', 'Not every rooster is your responsibility.', 'Alla tuppar är inte ditt ansvar.'],
    ['Ta ett varv runt kvarteret.', 'You are five minutes early. Walk once round the block, as Swedes do.', 'Du är fem minuter för tidig. Ta ett varv runt kvarteret, som man gör.'],
    ['Stäng några flikar.', 'Close a few tabs. You were never going to read them.', 'Stäng några flikar. Du skulle ändå aldrig ha läst dem.'],
    ['Du får byta låda.', 'You are allowed to change your box. Nobody needs a reason.', 'Du får byta låda. Ingen behöver någon anledning.'],
    ['Alla huvuden passar.', 'Every head fits. That is the whole idea of a box.', 'Alla huvuden passar. Det är det som är hela poängen med en låda.'],
    ['Det finns en morgondag.', 'There is also tomorrow. The rooster has checked.', 'Det finns en morgondag också. Tuppen har kontrollerat.'],
    ['Kontrollera stövlarna.', 'Check your boots before you put them on. The rooster has been up since four.', 'Kontrollera stövlarna innan du tar på dig dem. Tuppen har varit uppe sedan fyra.'],
    ['Vattna blomman.', 'Water the plant. It has seen everything and said nothing.', 'Vattna blomman. Den har sett allt och inte sagt något.'],
    ['Läs bruksanvisningen.', 'Read the instructions. Then look for the screw that was left over.', 'Läs bruksanvisningen. Leta sedan efter skruven som blev över.'],
    ['Släpp in någon i hissen.', 'Let somebody else into the lift. Look at the floor numbers together.', 'Släpp in någon i hissen. Titta på våningssiffrorna tillsammans.'],
    ['Säg tack en gång till.', 'Say thank you once more than you need to. Nobody in Sweden will notice.', 'Säg tack en gång mer än du behöver. Ingen i Sverige märker något.'],
    ['Byt sida på soffan.', 'Sit at the other end of the sofa tonight. It is nearly a holiday.', 'Sitt i andra änden av soffan i kväll. Det är nästan som att resa bort.'],
    ['Be om receptet.', 'Ask for the recipe. Somebody has waited years for that.', 'Be om receptet. Någon har väntat på det i åratal.'],
    ['Gå ut med soporna.', 'Take the bins out. Look up while you are there.', 'Gå ut med soporna. Titta upp när du ändå är ute.'],
    ['Titta på molnen.', 'Look at the clouds. One of them is a piano. Move a little to the left.', 'Titta på molnen. Ett av dem är ett piano. Flytta dig lite åt vänster.'],
    ['Lägg tillbaka den i lådan.', 'Put it back in the drawer you found it in. Somebody will be very moved.', 'Lägg tillbaka den i samma låda. Någon kommer att bli rörd.'],
    ['Skriv en lapp.', 'Write somebody a note, on paper. They will think that something has happened. It has.', 'Skriv en lapp till någon, på papper. De kommer att tro att något har hänt. Det har det.'],
    ['Svara inte direkt.', 'Wait ten minutes before you answer that message. The rooster waits forty years.', 'Vänta tio minuter innan du svarar på meddelandet. Tuppen väntar fyrtio år.'],
    ['Vinka till bussen.', 'Wave to the bus driver. It is a small thing, and the bus is large.', 'Vinka till busschauffören. Det är en liten sak, och bussen är stor.'],
    ['Ät något grönt.', 'Eat something green today. Foil does not count.', 'Ät något grönt i dag. Folie räknas inte.'],
    ['Sträck på dig.', 'Stand up straight. It makes the box look taller.', 'Sträck på dig. Lådan ser längre ut då.'],
    ['Låt telefonen ligga.', 'Leave the phone in another room for an hour. It will not hatch.', 'Låt telefonen ligga i ett annat rum en timme. Den kläcks inte.'],
    ['Le mot spegeln.', 'Smile at the mirror. It has also had a long day.', 'Le mot spegeln. Den har också haft en lång dag.'],
    ['Håll upp dörren.', 'Hold the door for somebody who is a little too far away. Watch them begin to run.', 'Håll upp dörren för någon som är lite för långt bort. Se hur de börjar springa.'],
    ['Klaga på vädret.', 'Complain about the weather to a stranger. This is how Swedes make friends.', 'Klaga på vädret med en främling. Det är så man får vänner.'],
    ['Räkna till tre.', 'Count to three before you say it. Then say something else.', 'Räkna till tre innan du säger det. Säg sedan något annat.'],
    ['Sortera en liten sak.', 'Sort one small thing. Not the whole cupboard. We have seen how that ends.', 'Sortera en liten sak. Inte hela skåpet. Vi har sett hur det slutar.'],
    ['Köp två bullar.', 'Buy two buns. Say that one is for somebody else. It may even be true.', 'Köp två bullar. Säg att den ena är till någon annan. Det kan till och med vara sant.'],
    ['Nynna i trappan.', 'Hum on the stairs. The stairs have been hoping for it.', 'Nynna i trappan. Trappan har hoppats på det.'],
    ['Kylskåpet är som förut.', 'Do not open the fridge again to see if anything has changed. Nothing has changed.', 'Öppna inte kylskåpet igen för att se om något har hänt. Inget har hänt.'],
    ['Säg att du inte vet.', 'Admit that you do not know. The Institute does so in writing.', 'Erkänn att du inte vet. Institutet gör det skriftligt.'],
    ['Kläm inte på avokadon.', 'Do not squeeze the avocado. You would not like it either.', 'Kläm inte på avokadon. Du skulle inte heller tycka om det.'],
    ['Lyssna på kylskåpet.', 'Listen to the fridge tonight. It is humming one of ours.', 'Lyssna på kylskåpet i natt. Det nynnar på en av våra.'],
    ['Vik tvätten i dag.', 'Fold the washing today. The chair would like to be a chair again.', 'Vik tvätten i dag. Stolen vill gärna bli en stol igen.'],
    ['Ta av dig skorna.', 'Take your shoes off indoors. Leave the box on.', 'Ta av dig skorna inomhus. Låt lådan sitta på.'],
    ['Ring tandläkaren.', 'Call the dentist. The rooster sends his regards. He has no teeth and no regrets.', 'Ring tandläkaren. Hälsa från tuppen. Han har inga tänder och ångrar ingenting.'],
    ['Applådera någon.', 'Applaud somebody today. Quietly, if you are in a library.', 'Applådera någon i dag. Tyst, om det är på ett bibliotek.'],
    ['Låt den andra gå först.', 'Let the other person go first. You will both be standing there for a while.', 'Låt den andra gå först. Ni blir stående en stund.'],
    ['Bjud på det sista tuggummit.', 'Give away your last piece of chewing gum. This is how alliances are made.', 'Bjud på ditt sista tuggummi. Det är så allianser bildas.'],
    ['Fira något litet.', 'Celebrate something small. The King has celebrated less.', 'Fira något litet. Kungen har firat mindre.'],
    ['Stressa inte ketchupen.', 'Do not hurry the ketchup. First nothing comes. Then everything comes.', 'Stressa inte ketchupen. Först kommer ingenting. Sedan kommer allt.'],
    ['Överraska dig själv.', 'Put a banknote in your winter coat. In a year you will be delighted.', 'Stoppa en sedel i vinterjackan. Om ett år blir du överlycklig.'],
    ['Tuppen är inget lösenord.', 'Do not use the rooster\u2019s name as a password. He already gets too many letters.', 'Använd inte tuppens namn som lösenord. Han får redan för många brev.'],
    ['Hälsa på en hund.', 'Say hello to a dog today. Then, if there is time, to the person.', 'Hälsa på en hund i dag. Sedan, om du hinner, på människan.'],
    ['Säg nej en gång.', 'Say no to one thing today. It is a whole sentence, and it fits in any box.', 'Säg nej till en sak i dag. Det är en hel mening, och den får plats i vilken låda som helst.'],
    ['Gå medan det är roligt.', 'Leave the party without saying goodbye. The rooster has done so since 1969.', 'Gå från festen utan att säga hej då. Så har tuppen gjort sedan 1969.'],
    ['Låna ut en bok.', 'Lend somebody a book. Say goodbye to it first.', 'Låna ut en bok. Ta farväl av den först.'],
    ['Sitt ner och ät.', 'Eat your lunch sitting down. The sink is not a table.', 'Sitt ner och ät lunch. Diskbänken är inget bord.'],
    ['Sov på saken.', 'Sleep on it. If that does not help, sleep on it again.', 'Sov på saken. Om det inte hjälper, sov på den igen.'],
    ['Ge någon rätt.', 'Tell somebody that they were right. Watch them look for the trap.', 'Säg till någon att de hade rätt. Se dem leta efter haken.'],
    ['Någon är vaken klockan 3.12.', 'Set your alarm for 3:12 once in your life. Somebody will be up.', 'Ställ klockan på 3.12 en gång i livet. Någon är vaken.']
  ];
  // [Swedish word, how to say it, what it means, the Institute's note, the Institute's note in Swedish, only on this day]
  const WORDS = [
    ['lagom', 'LAH-gom', 'not too much, not too little', 'The correct amount of everything. The Institute has measured.', 'Den rätta mängden av allt. Institutet har mätt.'],
    ['fika', 'FEE-ka', 'a coffee break with something sweet, and with people', 'Compulsory. The Institute stops at ten and at three.', 'Obligatoriskt. Institutet stannar klockan tio och klockan tre.'],
    ['tupplur', 'TUPP-loor', 'a short nap', 'It means a rooster nap. Twenty minutes, with one eye open.', 'Tjugo minuter, med ett öga öppet.'],
    ['låda', 'LOH-da', 'a box', 'Everything you need, with a lid.', 'Allt man behöver, med lock.'],
    ['huvud', 'HOO-vud', 'a head', 'Goes inside.', 'Ska in.'],
    ['mysigt', 'MEE-sikt', 'cosy', 'Warm, quiet and slightly dark. Much like a box.', 'Varmt, tyst och lite mörkt. Ungefär som i en låda.'],
    ['orka', 'OR-ka', 'to have the energy for something', 'Swedes ask themselves this on Mondays. The rooster has never asked.', 'Frågan ställs på måndagar. Tuppen har aldrig ställt den.'],
    ['jobbigt', 'YOB-bit', 'hard work, or simply a bit much', 'Used about snow, relatives and other people\u2019s roosters.', 'Används om snö, släkt och andras tuppar.'],
    ['lillördag', 'LILL-lur-dahg', 'Wednesday, literally little Saturday', 'Wednesday, but it is pretending.', 'Onsdag, men den låtsas.'],
    ['fredagsmys', 'FREH-das-mees', 'a cosy Friday evening on the sofa', 'Crisps, a blanket, and a film nobody chose.', 'Chips, filt och en film som ingen valde.'],
    ['smörgåsbord', 'SMUR-gos-boord', 'a table with a great many small dishes', 'You may go back as often as you like. You must take a clean plate.', 'Man får gå flera gånger. Man måste ta en ren tallrik.'],
    ['ombudsman', 'OM-buds-man', 'somebody who speaks up for others', 'English borrowed this word. It has not been returned.', 'Engelskan har lånat ordet. Det har inte lämnats tillbaka.'],
    ['gökotta', 'YUR-kot-ta', 'going out at dawn to hear the birds', 'The rooster believes it is about him.', 'Att gå ut i gryningen för att lyssna på göken. Tuppen tror att det handlar om honom.'],
    ['dygn', 'DUNG-n, with the lips in a kiss', 'a day and a night together', 'Swedish has one word for it. English has to count to twenty-four.', 'Engelskan har inget ord för det. Den måste räkna till tjugofyra.'],
    ['farfar', 'FAR-far', 'father\u2019s father', 'Swedish says father twice, to be on the safe side.', 'Fars far. Svenskan säger far två gånger, för säkerhets skull.'],
    ['knäckebröd', 'k-NECK-eh-brurd', 'crispbread', 'Bread that can be heard.', 'Bröd som hörs.'],
    ['allemansrätten', 'AL-leh-mans-ret-ten', 'everybody\u2019s right to walk in nature', 'Do not disturb, do not destroy. The box may come along.', 'Inte störa, inte förstöra. Lådan får följa med.'],
    ['hemester', 'heh-MESS-ter', 'a holiday spent at home', 'You go nowhere, on purpose.', 'Man åker ingenstans, med flit.'],
    ['vabba', 'VAB-ba', 'to stay at home with a sick child', 'In Sweden, February is also called Vabruary. Nobody is laughing.', 'Februari kallas även vabruari. Ingen skrattar.'],
    ['resfeber', 'REHS-feh-ber', 'nerves before a journey', 'The passport has been checked. It will be checked again.', 'Passet är kontrollerat. Det kommer att kontrolleras igen.'],
    ['badkruka', 'BAHD-kroo-ka', 'somebody who will not get into the water', 'The rooster says he would rust. He would not.', 'En som inte vill i vattnet. Tuppen säger att han rostar. Det gör han inte.'],
    ['tidsoptimist', 'TEEDS-op-ti-mist', 'a person who is always late', 'For cheerful reasons.', 'En som alltid är sen, av glada skäl.'],
    ['besserwisser', 'BESS-er-viss-er', 'a know-all', 'Somebody who says it was not 1967.', 'En som säger att det inte var 1967.'],
    ['påtår', 'POH-tohr', 'the second cup of coffee', 'The third is called tretår. After that nobody counts.', 'Den andra koppen kaffe. Den tredje heter tretår. Sedan räknar ingen.'],
    ['sambo', 'SAM-boh', 'a partner you live with', 'The rooster is not your sambo. Check anyway.', 'Tuppen är inte din sambo. Kontrollera ändå.'],
    ['kura skymning', 'KOO-ra SHUM-ning', 'to sit together at dusk without lighting a lamp', 'A chrome egg does not count as a lamp.', 'Att sitta tillsammans när det skymmer utan att tända. Ett kromägg räknas inte som lampa.'],
    ['snö', 'snur', 'snow', 'It comes as a surprise every year.', 'Kommer som en överraskning varje år.'],
    ['tvättstuga', 'TVET-stoo-ga', 'the laundry room a whole building shares', 'The notes on the wall are literature.', 'Lapparna på väggen är litteratur.'],
    ['kö', 'kur', 'a queue', 'Sacred.', 'Helig.'],
    ['nja', 'nyah', 'no and yes at the same time', 'Most Swedish decisions.', 'Nej och ja på samma gång. De flesta beslut.'],
    ['jaha', 'ya-HAH', 'I see', 'It can mean anything at all.', 'Kan betyda precis vad som helst.'],
    ['jo, på inandning', 'a short breath in', 'yes, in the north of Sweden', 'You breathe in, quickly. Nobody is choking.', 'Så säger man ja i Norrland: man drar in luft. Det är ingen fara.'],
    ['tack', 'tack', 'thank you, please, and yes please', 'Say it until somebody stops you.', 'Tack, tack. Tack själv. Så kan det hålla på.'],
    ['hej', 'hey', 'hello', 'Say it twice on the way out and it means goodbye.', 'Säg det två gånger på väg ut, så betyder det hej då.'],
    ['varsågod', 'VAR-sho-good', 'here you are', 'Said when handing somebody a box.', 'Sägs när man räcker över en låda.'],
    ['kanelbulle', 'ka-NEHL-bul-leh', 'a cinnamon bun', 'Round. Cannot be worn.', 'Rund. Går inte att ha på huvudet.'],
    ['älg', 'EL-y', 'a moose', 'Large, silent, standing in the road. The Institute respects it.', 'Stor, tyst och står på vägen. Institutet respekterar den.'],
    ['skog', 'skoog', 'a forest', 'It covers about two thirds of Sweden. Nobody is lost. They are walking.', 'Täcker ungefär två tredjedelar av Sverige. Ingen är vilse. Man går.'],
    ['stuga', 'STOO-ga', 'a cottage', 'A small red house where nothing works and everybody is happy.', 'Ett litet rött hus där ingenting fungerar och alla är glada.'],
    ['vårsol', 'VOHR-sool', 'spring sunshine', 'When it arrives, all of Sweden stops walking and turns its face up.', 'När den kommer stannar alla och vänder ansiktet uppåt.'],
    ['hygglig', 'HIG-lig', 'kind and decent', 'Kind, without making a thing of it. High praise.', 'Snäll, utan att göra en grej av det. Högt beröm.'],
    ['blåbär', 'BLOH-bair', 'a blueberry, and also a beginner', 'Everybody has been one.', 'Ett bär, och en nybörjare. Alla har varit en.'],
    ['piano', 'pi-AH-noo', 'a piano', 'Step aside.', 'Kliv åt sidan.'],
    ['kuckeliku', 'kuck-eh-li-KOO', 'cock-a-doodle-doo', 'What a rooster says in Swedish. At 3:12.', 'Vad tuppen säger. Klockan 3.12.'],
    ['ljuvlig', 'YOOV-lig', 'lovely', 'The L is silent. It is only there because it looks nice.', 'L:et hörs inte. Det står där för att det är fint.'],
    ['sjuksköterska', 'HWOOK-hwur-ter-ska', 'a nurse', 'The hardest word in Swedish. The Institute is proud of you for trying.', 'Den som kan säga det tre gånger i rad får låna en låda.'],
    ['pålägg', 'POH-leg', 'anything that goes on bread', 'Anything at all. Except the rooster.', 'Allt som kan ligga på en macka. Utom tuppen.'],
    ['fart', 'fahrt', 'speed', 'The road signs are innocent.', 'På engelska betyder det något helt annat. Skyltarna är oskyldiga.'],
    ['gemenskap', 'yeh-MEHN-skahp', 'belonging', 'Being together without having to say so.', 'Att höra ihop utan att behöva säga det.'],
    ['vän', 'ven', 'a friend', 'It takes about ten years. After that it is for life.', 'Tar ungefär tio år. Sedan är det för livet.'],
    ['krångla', 'KRONG-la', 'to be difficult', 'What printers do.', 'Det skrivare gör.'],
    ['duktig', 'DUK-tig', 'good at something', 'Said to children, and to yourself after the washing-up.', 'Sägs till barn, och till sig själv efter disken.'],
    ['ursäkta', 'OOR-sek-ta', 'excuse me', 'Said by the person who was bumped into.', 'Sägs av den som blev knuffad.'],
    ['halka', 'HAL-ka', 'ice on the pavement', 'Walk like a penguin. The rooster already does.', 'Gå som en pingvin. Tuppen gör redan det.'],
    ['mörker', 'MUR-ker', 'darkness', 'From November to February. Light a candle. Light seven.', 'Från november till februari. Tänd ett ljus. Tänd sju.'],
    ['sommar', 'SOM-mar', 'summer', 'Last year it was on a Tuesday.', 'I fjol var den på en tisdag.'],
    ['lingon', 'LING-on', 'lingonberries', 'They go with everything. That is not an opinion.', 'Går till allt. Det är ingen åsikt.'],
    ['ojdå', 'oy-DOH', 'oh dear', 'Used for a dropped spoon and for a falling piano.', 'Används om en tappad sked och om ett fallande piano.'],
    // Only on their own day
    ['mellandagsrea', 'MEL-lan-dahgs-reh-a', 'the sales between Christmas and New Year', 'Boxes are not included.', 'Lådorna ingår inte.', '12-27'],
    ['tupp', 'tup, as in put', 'a rooster', 'He knows what he is called. He does not come.', 'Han vet vad han heter. Han kommer inte.', '05-12'],
    ['midsommarstång', 'MID-som-mar-stong', 'the midsummer pole', 'People hop round it. It does not react.', 'Folk hoppar runt den. Den reagerar inte.', 'midsommar'],
    ['surströmming', 'SOOR-strum-ming', 'fermented herring', 'Opened outdoors. Everybody has a story.', 'Öppnas utomhus. Alla har en historia.', 'surstromming'],
    ['semla', 'SEM-la', 'a cream bun with a lid', 'The lid is not a hat. The rooster has tried.', 'Locket är ingen hatt. Tuppen har provat.', 'semla']
  ];
  const T = {
    en: {
      kick: 'Dagens blad (Today\u2019s page)', week: n => `Week ${n}`, tear: 'Tear off', over: d => `${d} is over.`, gone: ['That one is over.', 'It has been filed.', 'Nobody has asked for it back.', 'It went well, considering.', 'It did what it could.', 'You were there. It was noted.', 'It will not be repeated.'],
      nd: 'Name day', nobody: 'Nobody today. Anybody may borrow it.', flag: 'Flag day', adv: n => `Institute advice no. ${n}`, word: 'Swedish word of the day', listen: 'Listen',
      tom: 'Tomorrow', plain: d => `an ordinary ${d}. There are fewer of those than you think.`,
      duty: 'Today\u2019s duties', d: ['Tear off the page', 'Walk the round', 'Look after Tuppen'], ok: 'done', go: 'go',
      stamp: 'Exactly enough for today. See you tomorrow.',
      many: n => `You tore off ${n} pages at once. Nothing happened in the meantime. Probably.`, share: 'Share today\u2019s page', loc: 'en-AU',
      sf: 'Your sunflower', sfB: n => n === 1 ? 'One seed' : `${n} seeds`, sfN: n => n === 1 ? 'One seed, from the first page you tore off. Nobody remembers sowing it.' : 'One seed for every page you have torn off. If you are away the pages wait, and so do the seeds.',
      sfA: n => n === 1 ? 'A sunflower with one seed' : `A sunflower with ${n} seeds`, sfI: 'The Institute would prefer rows.', sfG: 'Straighten', sfR: n => n === 1 ? 'One seed. It was already in a row.' : n < 8 ? 'In line. The Institute thanks you.' : 'Eight rows. The Institute thanks you.',
      sfK: ['It went back. Rikko says that a flower should know where its corners are.', 'It went back. Sinret thought that both ways were right.', 'It went back. The box stood nearest, and has not commented.', 'It went back. Tuppen looked at it for a long time. No seed is missing.'],
      no: 'The Name Day Office', noQ: 'When is yours?', noIn: n => n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`,
      noTxt: 'In Sweden almost every day belongs to a couple of first names, and people with that name are given coffee. If you have a name, you have a day.',
      noLab: 'Your first name', noGo: 'Look it up', noFine: 'The name stays on this device. It is not sent anywhere.', forget: 'Forget my name', shareN: 'Share my name day',
      exact: (n, d) => `${n} has a name day on ${d}. It is in the Swedish almanac.`, spelling: (n, as, d) => `The almanac spells it ${as}. That is you. Your name day is ${d}.`,
      issued: (n, d) => `The Swedish almanac has not got to ${n} yet, so the Institute has issued you a day of your own: ${d}. It is valid from now on.`,
      empty: 'Type a name first. The rooster has one, so it can be done.', grats: n => `Happy name day, ${n}!`, gratsL: 'The Institute has put the coffee on. The rooster is wearing a tie. You cannot see it.',
      shN: (n, d) => `My name day in Sweden is ${d}. The Institute has confirmed it. When is yours?`
    },
    sv: {
      kick: 'Dagens blad', week: n => `Vecka ${n}`, tear: 'Riv av', over: d => `${d} är över.`, gone: ['Den är över.', 'Den är arkiverad.', 'Ingen har frågat efter den.', 'Det gick bra, efter omständigheterna.', 'Den gjorde vad den kunde.', 'Du var där. Det noterades.', 'Den går inte i repris.'],
      nd: 'Namnsdag', nobody: 'Ingen i dag. Vem som helst får låna den.', flag: 'Flaggdag', adv: n => `Institutets råd nr ${n}`, word: 'Dagens ord', listen: 'Lyssna',
      tom: 'I morgon', plain: d => `en helt vanlig ${d}. Det finns färre sådana än man tror.`,
      duty: 'Dagens sysslor', d: ['Riv av bladet', 'Gå rundan', 'Ta hand om Tuppen'], ok: 'klart', go: 'gå',
      stamp: 'Lagom för i dag. Vi ses i morgon.',
      many: n => `Du rev av ${n} blad på en gång. Det hände ingenting under tiden. Förmodligen.`, share: 'Dela dagens blad', loc: 'sv-SE',
      sf: 'Din solros', sfB: n => n === 1 ? 'Ett frö' : `${n} frön`, sfN: n => n === 1 ? 'Ett frö, från det första bladet du rev av. Ingen minns vem som sådde det.' : 'Ett frö för varje blad du har rivit av. Är du borta väntar bladen, och fröna med dem.',
      sfA: n => n === 1 ? 'En solros med ett frö' : `En solros med ${n} frön`, sfI: 'Institutet föredrar rader.', sfG: 'Rätta in', sfR: n => n === 1 ? 'Ett frö. Det stod redan på rad.' : n < 8 ? 'På rad. Institutet tackar.' : 'Åtta rader. Institutet tackar.',
      sfK: ['Den gick tillbaka. Rikko säger att en blomma bör veta var den har sina hörn.', 'Den gick tillbaka. Sinret tyckte att båda sätten var rätt.', 'Den gick tillbaka. Lådan stod närmast och har inte kommenterat saken.', 'Den gick tillbaka. Tuppen tittade länge på den. Inget frö saknas.'],
      no: 'Namnsdagskontoret', noQ: 'När är din?', noIn: n => n === 0 ? 'i dag' : n === 1 ? 'i morgon' : `om ${n} dagar`,
      noTxt: 'Har du ett namn så har du en namnsdag. Står du inte i almanackan utfärdar Institutet en.',
      noLab: 'Ditt förnamn', noGo: 'Slå upp', noFine: 'Namnet stannar på den här enheten. Det skickas ingenstans.', forget: 'Glöm mitt namn', shareN: 'Dela min namnsdag',
      exact: (n, d) => `${n} har namnsdag den ${d}. Det står i almanackan.`, spelling: (n, as, d) => `Almanackan stavar det ${as}. Det är du. Din namnsdag är den ${d}.`,
      issued: (n, d) => `Almanackan har inte hunnit fram till ${n} än. Institutet har därför utfärdat en egen dag åt dig: den ${d}. Den gäller från och med nu.`,
      empty: 'Skriv ett namn först. Tuppen har ett, så det går.', grats: n => `Grattis på namnsdagen, ${n}!`, gratsL: 'Institutet har satt på kaffe. Tuppen har slips. Den syns inte.',
      shN: (n, d) => `Min namnsdag är den ${d}. Institutet har bekräftat det. När är din?`
    }
  };
  const FLAG = '<svg class="alm-fl" viewBox="0 0 16 10" aria-hidden="true"><rect width="16" height="10" fill="#1f5fbf"/><rect x="5" width="2" height="10" fill="#ffd23f"/><rect y="4" width="16" height="2" fill="#ffd23f"/></svg>';
  const CSS = `
.alm{color:#1d1230;font-family:Jost,system-ui,sans-serif;max-width:520px;margin:0 auto}
.alm *{box-sizing:border-box}
.alm-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.alm-bk{position:relative;padding-top:20px}
.alm-bk::before{content:"";position:absolute;z-index:3;left:-4px;right:-4px;top:0;height:26px;border-radius:9px;background:linear-gradient(180deg,#fff,#aab0c2 38%,#f1f2f7 56%,#8b91a6);box-shadow:0 3px 8px #0008,inset 0 0 0 1px #fff8}
.alm-bk::after{content:"";position:absolute;z-index:4;left:0;right:0;top:8px;height:10px;background:radial-gradient(circle at 20% 50%,#2a1650 0 4.5px,#fff8 5px 5.5px,transparent 6px),radial-gradient(circle at 80% 50%,#2a1650 0 4.5px,#fff8 5px 5.5px,transparent 6px)}
.alm-pg,.alm-tear{background:#fbf3df;border-radius:6px 6px 14px 14px;padding:20px 18px 16px}
.alm-pg{position:relative;box-shadow:0 3px 0 #efe3c4,0 4px 0 #cdbd94,0 7px 0 #efe3c4,0 8px 0 #cdbd94,0 16px 30px #0008;outline:none}
.alm p{margin:0}
.alm [hidden]{display:none!important}
.alm-tp{display:flex;justify-content:space-between;gap:10px;font:italic 800 14px Montserrat,sans-serif;text-transform:uppercase;letter-spacing:.05em}
.alm-no{text-align:center;font:italic 900 clamp(92px,29vw,132px)/.86 Montserrat,sans-serif;letter-spacing:-.05em;padding:4px .08em 6px 0}
.alm-wd{text-align:center;font:italic 900 22px/1.1 Montserrat,sans-serif;text-transform:capitalize}
.alm-red .alm-no,.alm-red .alm-wd{color:#bf1230}
.alm-nd{text-align:center;margin:6px 0 0!important;font-size:16.5px;line-height:1.3}
.alm-nd b{font-weight:700}
.alm-fl{width:21px;height:13px;border-radius:2px;vertical-align:-1px;margin-right:6px}
.alm-sec{border-top:2px dotted #b9a87d;margin-top:12px;padding-top:11px}
.alm-k{font:italic 800 12.5px Montserrat,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#a3112b;margin:0 0 4px!important}
.alm-day{background:#1d1230;color:#fff;border-radius:12px;padding:11px 14px;margin-top:12px}
.alm-day b{display:block;font:italic 900 19px/1.15 Montserrat,sans-serif;color:#ffd23f;margin-bottom:3px}
.alm-day b small{font:500 15px Jost,sans-serif;color:#e8defc}
.alm-day.name{background:#8a0f4d}
.alm-adv{font:italic 900 19px/1.2 Montserrat,sans-serif;text-wrap:balance}
.alm-adv+p{margin-top:3px;font-size:16px;line-height:1.35}
.alm-w{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px}
.alm-w b{font:italic 900 23px/1.1 Montserrat,sans-serif}
.alm-w span{font-size:15px;color:#5a4a6b}
.alm-w button{all:unset;box-sizing:border-box;cursor:pointer;font:700 14px Jost,sans-serif;color:#6a1b9a;text-decoration:underline;text-underline-offset:3px;padding:6px 2px}
.alm-wn{font-size:16px;line-height:1.35}
.alm-wn i{font-style:normal;color:#5a4a6b}
.alm-tm{margin-top:9px!important;font-size:15px;line-height:1.35;color:#4b3c5c}
.alm-tm b{color:#1d1230}
.alm-du{position:relative}
.alm-du ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.alm-du li{display:flex;align-items:center;gap:10px;min-height:38px;font-size:16.5px}
.alm-du li i{flex:none;width:22px;height:22px;border:2px solid #1d1230;border-radius:5px;display:grid;place-items:center;font:italic 900 17px/1 Montserrat,sans-serif;color:#a3112b;background:#fff9ea}
.alm-du li button{all:unset;box-sizing:border-box;cursor:pointer;min-height:38px;display:inline-flex;align-items:center;font-weight:600;color:#6a1b9a;text-decoration:underline;text-underline-offset:3px}
.alm-du li.ok span{color:#5a4a6b}
.alm-st{position:absolute;right:2px;top:20px;rotate:-13deg;border:4px double #b3122c;border-radius:10px;padding:5px 12px 6px;color:#b3122c;font:italic 900 25px/1 Montserrat,sans-serif;letter-spacing:.06em;mix-blend-mode:multiply;pointer-events:none}
.alm-st.new{animation:alm-st .38s cubic-bezier(.2,1.6,.4,1) both}
.alm-en{margin-top:6px!important;font-weight:600;font-size:16px}
.alm-ft{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;font-size:14px;color:#5a4a6b}
.alm-fb{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;gap:7px;font:600 15.5px/1.2 Jost,sans-serif;color:#6a1b9a;text-decoration:underline;text-underline-offset:3px}
.alm-fb canvas{flex:none;width:44px;height:44px}
.alm-sf{text-align:center}
.alm-sf .alm-k{text-align:left}.alm-sf p{font-size:16px;line-height:1.35}.alm-sf .alm-sn{text-align:left}
.alm-sf canvas{display:block;width:min(100%,300px);aspect-ratio:1;margin:8px auto}
.alm-sf .alm-sm{min-height:2.7em;margin-bottom:8px;text-wrap:balance}
.alm-sf .alm-b[aria-disabled=true]{opacity:.45;cursor:default}
.alm-b{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;padding:9px 18px;border-radius:999px;background:#1d1230;color:#fff;font:italic 800 14.5px Montserrat,sans-serif;text-align:center}
.alm-b.l{background:transparent;color:#1d1230;box-shadow:inset 0 0 0 2px #1d1230}
.alm :focus-visible{outline:3px solid #b3122c;outline-offset:2px}
.alm-nm summary{cursor:pointer;min-height:40px;display:flex;flex-wrap:wrap;align-items:center;gap:2px 8px;font:italic 900 17px/1.2 Montserrat,sans-serif;list-style:none}
.alm-nm summary::-webkit-details-marker{display:none}
.alm-nm summary::after{content:"+";margin-left:auto;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#1d1230;color:#fff;font:700 18px/1 Jost,sans-serif}
.alm-nm[open] summary::after{content:"\\2212"}
.alm-nm summary span{font:500 15px Jost,sans-serif;color:#5a4a6b}
.alm-nm form{display:grid;gap:8px;margin:8px 0 6px}
.alm-nm label{font-weight:600;font-size:15px}
.alm-nm .f{display:flex;gap:8px}
.alm-nm input{flex:1;min-width:0;min-height:46px;padding:8px 14px;border-radius:12px;border:2px solid #1d1230;background:#fffdf6;color:#1d1230;font:17px Jost,system-ui,sans-serif}
.alm-nm p{font-size:15.5px;line-height:1.38}
.alm-nm .r{margin:8px 0;padding:11px 13px;border-radius:12px;background:#fffdf6;border:2px dashed #b3122c}
.alm-nm .r b{font:italic 900 20px/1.2 Montserrat,sans-serif;color:#b3122c;display:block}
.alm-nm .f2{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 6px}
.alm-nm .fine{font-size:13.5px;color:#5a4a6b}
.alm-bk.up .alm-pg{height:412px;overflow:hidden}
.alm-tear{all:unset;box-sizing:border-box;position:absolute;z-index:2;inset:20px 0 auto;height:412px;padding:20px 18px 16px;background:#fbf3df;border-radius:6px 6px 14px 14px;cursor:pointer;display:flex;flex-direction:column;box-shadow:0 10px 24px #0007;transform-origin:12% 0;color:#1d1230;overflow:hidden}
.alm-tear .alm-no{font-size:clamp(120px,38vw,168px);margin-top:8px}
.alm-tear .alm-wd{font-size:26px}
.alm-tear .alm-gl{font-size:17px;line-height:1.3;color:#6a5842;text-align:center;margin-top:8px}
.alm-tear .go{margin:auto auto 6px;display:inline-flex;align-items:center;min-height:52px;padding:10px 30px;border-radius:999px;background:linear-gradient(180deg,#dc1482,#c40f6c);color:#fff;font:italic 900 19px Montserrat,sans-serif;box-shadow:0 6px 0 #8a0f52}
.alm-tear .gone{position:absolute;left:50%;top:132px;translate:-50% -50%;rotate:-9deg;width:62%;height:10px;border-radius:9px;background:#b3122ccc}
.alm-tear::after{content:"";position:absolute;right:0;bottom:0;width:46px;height:46px;background:linear-gradient(135deg,#d9caa0 0 50%,transparent 50%);transform:rotate(180deg);border-radius:0 0 12px 0;filter:drop-shadow(0 0 4px #0004)}
.alm-tear .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.alm-tear:focus-visible{outline:4px solid #22e1ff;outline-offset:3px}
.alm-tear.off{pointer-events:none;animation:alm-off .72s cubic-bezier(.5,0,.8,.6) both}
@keyframes alm-off{0%{transform:none}22%{transform:rotate(5deg) translateY(3px)}38%{transform:rotate(3deg) translateY(12px)}100%{transform:rotate(34deg) translate(42%,130%);opacity:0}}
@keyframes alm-st{0%{transform:scale(2.4);opacity:0}100%{transform:none;opacity:1}}
@media(min-width:460px){.alm-pg,.alm-tear{padding:22px 24px 18px}}
@media(prefers-reduced-motion:reduce){.alm-tear.off{animation:alm-fade .3s linear both!important}.alm-st.new{animation:none!important}@keyframes alm-fade{to{opacity:0}}}`;

  const jget = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const jset = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const getName = () => { try { return localStorage.getItem(NK) || ''; } catch (e) { return ''; } };
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dayNo = d => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  // Every piece of advice once before any of them comes back, over New Year too. (The step of 7 must not divide the number of them.)
  function adviceFor(d) { const i = (dayNo(d) * 7) % ADVICE.length; return [i + 1, ADVICE[i]]; }
  const EVERY = WORDS.filter(w => !w[5]);
  function wordFor(d, info) {
    const md = info.key.slice(5), own = WORDS.find(w => w[5] && (w[5] === md || info.days.some(x => x.id === w[5]))); if (own) return own;
    const wd = d.getDay(), w = n => EVERY.find(x => x[0] === n);
    if (dayNo(d) % 5 === 0) { if (wd === 3) return w('lillördag'); if (wd === 5) return w('fredagsmys'); }
    return EVERY[(dayNo(d) * 23) % EVERY.length];
  }
  // A Swedish voice, if this phone or computer has one.
  let voice = null;
  function findVoice() { try { voice = speechSynthesis.getVoices().find(v => /^sv([-_]|$)/i.test(v.lang)) || null; } catch (e) {} return voice; }

  // ---- The sunflower. One seed for every page torn off ('n' in sp-alm). The days somebody was away are torn off together and give their seeds too, so a missed day costs nothing.
  // Seed number k turns k times the golden angle, and the younger ones push it outwards. That is how a sunflower does it: no two ever stand in line. At 135 degrees all of them do, in eight rows.
  const GOLD = 180 * (3 - Math.sqrt(5)), ROWS = 135, MOST = 1500, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10);
  // Where they are, in steps from the middle: [x, y, age, angle]. n may be between two seeds while it grows.
  function seeds(n, turn) {
    const out = [], a = turn * Math.PI / 180, o = 0.5 * Math.min(1, Math.max(0, n - 1) / 6);
    for (let k = Math.max(0, Math.ceil(n) - MOST); k < n; k++) { const age = n - k, r = Math.sqrt(Math.max(0, age - 1 + o)), w = k * a; out.push([r * Math.cos(w), r * Math.sin(w), age, w]); }
    return out;
  }
  const mix = (a, b, x) => a.map((v, i) => Math.round(v + (b[i] - v) * x)), tint = age => { const g = ease(age / 110), h = ease((age - 90) / 230); return mix(mix([122, 176, 38], [255, 190, 28], g), [214, 84, 24], h).join(); };
  function flower(cv, n, turn, small) {
    const S = cv.clientWidth || 46, dpr = Math.min(3, window.devicePixelRatio || 1), px = Math.round(S * dpr), x = cv.getContext('2d'); if (!x) return; if (cv.width !== px || cv.height !== px) cv.width = cv.height = px;
    const m = Math.min(n, MOST), u = Math.min(1, Math.sqrt(m / 300)), rad = S / 2 * (small ? 0.98 : 0.5 + 0.48 * u), disc = rad * (0.42 + 0.24 * u), g = disc / Math.sqrt(m + 0.3), P = m < 10 ? 8 : m < 30 ? 13 : m < 90 ? 21 : 34, a = turn * Math.PI / 180, k = Math.min(1, n), big = 0.56 + 0.26 * u;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, S, S); x.translate(S / 2, S / 2); x.scale(k, k);
    const yellow = x.createRadialGradient(0, 0, disc * 0.8, 0, 0, rad); yellow.addColorStop(0, '#f08a12'); yellow.addColorStop(0.5, '#ffc21f'); yellow.addColorStop(1, '#ffd84a');
    x.lineWidth = Math.max(0.5, S / 320); x.strokeStyle = '#9a4b0c99'; x.fillStyle = yellow;
    for (let i = P; i > 0; i--) { const L = rad * (i % 3 ? 1 : 0.92), b = disc * 0.8, w = Math.min((L - b) * 0.42, rad * 0.26); x.save(); x.rotate(-i * a); x.beginPath(); x.moveTo(b, -w * 0.35); x.quadraticCurveTo(b + (L - b) * 0.5, -w * 1.25, L, 0); x.quadraticCurveTo(b + (L - b) * 0.5, w * 1.25, b, w * 0.35); x.closePath(); x.fill(); x.stroke(); x.restore(); }
    x.fillStyle = '#3a1a20'; x.beginPath(); x.arc(0, 0, disc * 1.04, 0, 7); x.fill();
    for (const [sx, sy, age, w] of seeds(n, turn)) {
      const s = g * Math.min(1, age) * (0.72 + 0.28 * ease(age / 40)); x.save(); x.translate(sx * g, sy * g); x.rotate(w); x.fillStyle = `rgb(${tint(age)})`; x.beginPath(); x.ellipse(0, 0, s * big, s * big * 0.78, 0, 0, 7); x.fill();
      if (g > 5) { x.fillStyle = '#ffffff66'; x.beginPath(); x.ellipse(-s * 0.16, -s * 0.14, s * 0.2, s * 0.13, 0, 0, 7); x.fill(); } x.restore();
    }
  }

  function mount(el, opt) {
    if (!el) return; const D = window.SPDays; if (!D) throw new Error('days.js has not arrived');
    opt = opt || {}; const sv = !!opt.sv, t = T[sv ? 'sv' : 'en'];
    if (!document.getElementById('alm-css')) { const s = document.createElement('style'); s.id = 'alm-css'; s.textContent = CSS; document.head.appendChild(s); }
    el.classList.add('alm');
    const fmt = (d, o) => d.toLocaleDateString(t.loc, o), a = n => el.querySelector(`[data-a="${n}"]`), done = k => !!(window.SPLoyal && SPLoyal.done(k));
    const dm = (m, d) => fmt(new Date(2027, m - 1, d), { day: 'numeric', month: 'long' });
    const until = nd => { const n = new Date(); let x = new Date(n.getFullYear(), nd.m - 1, nd.d); if (dayNo(x) < dayNo(n)) x = new Date(n.getFullYear() + 1, nd.m - 1, nd.d); return dayNo(x) - dayNo(n); };
    // Swedish name first, English in brackets, the way the band has always done it.
    const title = x => sv ? esc(x.sv[0]) : x.sv[0] === x.en[0] ? esc(x.en[0]) : `${esc(x.sv[0])} <small>(${esc(x.en[0])})</small>`;
    let now, info, note = '', moving = 0, said = 0;       // moving: the sunflower's present movement. A new number stops the old one

    function page() {
      now = new Date(); info = D.info(now);
      const [no, adv] = adviceFor(now), w = wordFor(now, info), tm = D.info(D.plus(now, 1)), st = jget(), torn = st.t === info.key;
      const nm = getName(), nd = nm && D.nameDay(nm), mine = nd && until(nd) === 0;
      const days = info.days.slice(0, 2).map(x => `<div class="alm-day"><b>${title(x)}</b><p>${esc(sv ? x.sv[1] : x.en[1])}</p></div>`).join('');
      el.innerHTML = `<div class="alm-bk${torn ? '' : ' up'}"><article class="alm-pg${info.red ? ' alm-red' : ''}" data-a="pg" tabindex="-1" aria-labelledby="alm-h"><h2 class="alm-vh" id="alm-h">${esc(t.kick)}</h2>
<div class="alm-tp"><span>${esc(fmt(now, { month: 'long' }))}</span><span>${t.week(info.week)}</span></div>
<p class="alm-no">${info.d}</p><p class="alm-wd">${esc(fmt(now, { weekday: 'long' }))}</p>
<p class="alm-nd">${info.flag ? FLAG + `<span class="alm-vh">${t.flag}. </span>` : ''}${t.nd}: <b>${info.names.length ? esc(info.names.join(sv ? ' och ' : ' and ')) : ''}</b>${info.names.length ? '' : t.nobody}</p>
${mine ? `<div class="alm-day name"><b>${esc(t.grats(nd.name))}</b><p>${t.gratsL}</p></div>` : ''}${days}
<div class="alm-sec alm-du" data-a="du"></div>
<div class="alm-sec"><p class="alm-k">${t.adv(no)}</p><p class="alm-adv">${esc(sv ? adv[2] : adv[0])}</p>${sv || adv[0] === adv[1] ? '' : `<p>${esc(adv[1])}</p>`}</div>
<div class="alm-sec"><p class="alm-k">${t.word}</p><p class="alm-w"><b lang="sv">${esc(w[0])}</b>${sv ? '' : `<span>[${esc(w[1])}]</span>`}<button type="button" data-a="say" hidden>${t.listen}</button></p><p class="alm-wn">${sv ? esc(w[4]) : `<i>${esc(w[2])}.</i> ${esc(w[3])}`}</p></div>
<details class="alm-sec alm-nm" data-a="nm"><summary>${t.no}<span data-a="nq"></span></summary><div data-a="nb"></div></details>
<p class="alm-sec alm-tm"><b>${t.tom}:</b> ${tm.days.length ? title(tm.days[0]) + '.' : esc(t.plain(fmt(D.plus(now, 1), { weekday: 'long' })))}</p>
<div class="alm-ft" style="margin-top:10px"><span data-a="cn"${note ? '' : ' hidden'}>${esc(note)}</span><button type="button" class="alm-fb" data-a="fb" aria-expanded="false" hidden><canvas width="46" height="46" aria-hidden="true"></canvas><span></span></button><button type="button" class="alm-b l" data-a="sh">${t.share}</button></div>
<div class="alm-sec alm-sf" data-a="sf" hidden><p class="alm-k">${t.sf}</p><p class="alm-sn" data-a="sn"></p><canvas data-a="sc" role="img"></canvas><p class="alm-sm" data-a="sm" role="status"></p><button type="button" class="alm-b l" data-a="sg" data-nosnd>${t.sfG}</button></div>
</article>${torn ? '' : sheet(st)}</div>`;
      duties(); office(); sunflower();
      if (!torn) { a('pg').inert = true; a('tear').addEventListener('click', tear); }
      const b = a('say'); const show = () => { b.hidden = !findVoice(); }; show();
      try { speechSynthesis.addEventListener('voiceschanged', show); } catch (e) {}
      b.addEventListener('click', () => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(w[0].split(',')[0]); u.lang = 'sv-SE'; u.voice = voice; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) {} });
      a('sh').addEventListener('click', e => {
        const x = info.days[0], text = [`${cap(fmt(now, { weekday: 'long', day: 'numeric', month: 'long' }))}. ${t.week(info.week)}.`, x ? (sv ? x.sv[0] : x.en[0]) + '.' : '', info.names.length ? `${t.nd}: ${info.names.join(', ')}.` : '', `${t.adv(no)}: ${sv ? adv[2] : adv[1]}`].filter(Boolean).join('\n');
        if (window.SPShare) SPShare.send(text, SPShare.link('app/?go=almanac', sv), { sv, btn: e.currentTarget });
      });
      if (mine && window.SPLoyal) SPLoyal.award('name');
    }
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    // The page that is still on top: the last one torn off was the day before it, or simply yesterday.
    function sheet(st) {
      let d = D.plus(now, -1); const last = st.t && parse(st.t); if (last && last < d) d = last;
      const i = D.info(d);
      return `<button type="button" class="alm-tear${i.red ? ' alm-red' : ''}" data-a="tear"><span class="alm-tp"><span>${esc(fmt(d, { month: 'long' }))}</span><span>${t.week(i.week)}</span></span><span class="alm-no">${i.d}</span><span class="alm-wd">${esc(fmt(d, { weekday: 'long' }))}</span><span class="alm-gl" aria-hidden="true">${esc(t.gone[(i.d + i.m) % t.gone.length])}</span><span class="gone"></span><span class="go">${t.tear}</span><span class="vh"> ${esc(t.over(cap(fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }))))}</span></button>`;
    }
    function tear() {
      const b = a('tear'), st = jget(), k = D.ymd(new Date()); if (!b || b.classList.contains('off')) return;
      if (k !== info.key) { page(); return; }
      const gap = st.t ? Math.max(1, dayNo(now) - dayNo(parse(st.t))) : 1;
      st.t = k; st.n = (st.n || 0) + gap; jset(st); note = gap > 1 ? t.many(gap) : '';
      if (window.SPSound) SPSound.play('paper');
      a('cn').textContent = note; a('cn').hidden = !note; sunflower(); a('pg').inert = false; el.firstElementChild.classList.remove('up'); duties();
      b.classList.add('off'); setTimeout(() => b.remove(), 740); a('pg').focus({ preventScroll: true });
    }
    function duties() {
      const e = a('du'); if (!e) return;
      const st = jget(), ok = [st.t === info.key, done('round'), done('care')], all = ok.every(Boolean), fresh = all && st.s !== info.key;
      e.innerHTML = `<p class="alm-k">${t.duty}</p><ul>${t.d.map((x, i) => `<li class="${ok[i] ? 'ok' : ''}"><i aria-hidden="true">${ok[i] ? '✓' : ''}</i>${ok[i] || !i ? `<span>${x}${ok[i] ? `<span class="alm-vh"> (${t.ok})</span>` : ''}</span>` : `<button type="button" data-d="${i}">${x}</button>`}</li>`).join('')}</ul>${all ? `<div class="alm-st${fresh ? ' new' : ''}" aria-hidden="true">LAGOM</div><p class="alm-en" role="status">${t.stamp}</p>` : ''}`;
      e.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { const f = b.dataset.d === '1' ? opt.onRound : opt.onPet; if (f) f(); }));
      if (fresh) { st.s = info.key; jset(st); if (window.SPSound) setTimeout(() => SPSound.play('stamp'), 60); }
    }
    // The small one under the page opens the big one. Straightening it works, for a moment.
    function sunflower() {
      const n = jget().n || 0, b = a('fb'), box = a('sf'), cv = a('sc'), sm = a('sm'), go = a('sg'); if (!b) return; moving++;
      b.hidden = !n; if (!n) { box.hidden = true; return; }
      b.lastElementChild.textContent = t.sfB(n); b.setAttribute('aria-label', `${t.sf}: ${t.sfB(n)}`); flower(b.firstElementChild, n, GOLD, true); a('sn').textContent = t.sfN(n); cv.setAttribute('aria-label', t.sfA(n)); go.removeAttribute('aria-disabled');
      const move = (ms, f, then) => { const my = ++moving, t0 = performance.now(), run = () => { if (my !== moving || !cv.isConnected) return; const x = Math.min(1, (performance.now() - t0) / ms); f(x); if (x < 1) requestAnimationFrame(run); else if (then) then(my); }; if (still()) { f(1); if (then) then(moving); } else run(); };
      const later = (my, ms, f) => setTimeout(() => { if (my === moving && cv.isConnected) f(); }, ms);
      b.onclick = () => {
        const open = box.hidden; box.hidden = !open; b.setAttribute('aria-expanded', String(open)); moving++; go.removeAttribute('aria-disabled'); if (!open) return; sm.textContent = t.sfI;
        move(1700, x => flower(cv, 1 + (n - 1) * (1 - (1 - x) ** 2), GOLD)); box.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
      };
      go.onclick = () => {
        if (go.getAttribute('aria-disabled')) return; go.setAttribute('aria-disabled', 'true');
        move(1500, x => flower(cv, n, GOLD + (ROWS - GOLD) * ease(x)), my => {
          sm.textContent = t.sfR(n); if (window.SPSound) SPSound.play('stamp');
          later(my, 2400, () => { if (window.SPSound) SPSound.play('whoosh'); move(550, x => flower(cv, n, ROWS + (GOLD - ROWS) * ease(x)), () => { sm.textContent = t.sfK[said++ % t.sfK.length]; go.removeAttribute('aria-disabled'); }); });
        });
      };
      if (!box.hidden) flower(cv, n, GOLD);
    }
    // ---- The Name Day Office
    function office() {
      const nm = getName(), nd = nm && D.nameDay(nm), box = a('nb');
      a('nq').textContent = nd ? `${nd.name}: ${t.noIn(until(nd))}` : t.noQ;
      if (!nd) {
        box.innerHTML = `<p>${t.noTxt}</p><form><label for="alm-in">${t.noLab}</label><div class="f"><input id="alm-in" type="text" maxlength="40" autocomplete="given-name" autocapitalize="words" spellcheck="false"><button type="submit" class="alm-b">${t.noGo}</button></div></form><p class="fine" data-a="nf" aria-live="polite">${t.noFine}</p>`;
        box.querySelector('form').addEventListener('submit', e => {
          e.preventDefault(); const x = D.nameDay(box.querySelector('input').value); if (!x) { a('nf').textContent = t.empty; return; }
          try { localStorage.setItem(NK, x.name); } catch (err) {}
          if (window.SPSound) SPSound.play('stamp');
          if (until(x) === 0) { page(); a('nm').open = true; } else office();
          const r = el.querySelector('.alm-nm .r'); if (r) r.focus({ preventScroll: true });
        });
        return;
      }
      const date = dm(nd.m, nd.d), n = until(nd);
      box.innerHTML = `<div class="r" tabindex="-1"><b>${esc(cap(date))}</b><p>${esc(nd.how === 'exact' ? t.exact(nd.name, date) : nd.how === 'spelling' ? t.spelling(nd.name, nd.as, date) : t.issued(nd.name, date))} ${n ? esc(cap(t.noIn(n))) + '.' : ''}</p></div>
<div class="f2"><button type="button" class="alm-b" data-a="ns">${t.shareN}</button><button type="button" class="alm-b l" data-a="nx">${t.forget}</button></div><p class="fine">${t.noFine}</p>`;
      a('ns').addEventListener('click', e => { if (window.SPShare) SPShare.send(t.shN(nd.name, date), SPShare.link('app/?go=almanac', sv), { sv, btn: e.currentTarget }); });
      a('nx').addEventListener('click', () => { try { localStorage.removeItem(NK); } catch (err) {} page(); a('nm').open = true; const i = el.querySelector('#alm-in'); if (i) i.focus(); });
    }
    page();
    addEventListener('sp-loyal', () => { if (info.key === D.ymd(new Date())) duties(); });
    addEventListener('sp-newday', () => { note = ''; page(); });
  }
  window.SPAlmanac = { mount, _seeds: seeds, _angles: { GOLD, ROWS }, _advice: ADVICE, _words: WORDS, _wordFor: wordFor, _adviceFor: adviceFor };
})();
