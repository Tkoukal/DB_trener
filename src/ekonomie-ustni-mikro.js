/* 18 otázek k ústní z mikroekonomie: výklad, vzorce a graf ke každému tématu. */
const f = (fn, a, b, k = 24) => Array.from({ length: k + 1 }, (_, i) => { const x = a + (b - a) * i / k; return [+x.toFixed(1), +fn(x).toFixed(1)]; });
const D = { n: 'D', s: 2, p: [[8, 88], [86, 10]] }, Sx = { n: 'S', s: 1, p: [[8, 10], [86, 88]] };
const mcF = x => 14 + (x - 30) ** 2 / 28, acF = x => 34 + (x - 53.67) ** 2 / 60;
export const ORAL_MICRO = [
  { name: 'Mikro: trh a elasticita', items: [
    { n: 'M1', q: 'Poptávka a její determinanty', a: [
      '**Poptávka** je vztah mezi cenou a množstvím, které jsou lidé ochotni a schopni koupit. **Poptávané množství** je jen jeden bod na křivce.',
      '**Zákon klesající poptávky:** ↑P → ↓Q. Důvody: **substituční efekt** (přejdu k levnější náhradě) a **důchodový efekt** (za stejné peníze koupím méně).',
      'Funkce: **Q = a − b · P**, například Q = 100 − 2P. Obecně Q = f(P, důchod, ceny jiných statků, preference, počet kupujících, očekávání).',
      '**Změna ceny statku = posun po křivce.** Změna čehokoliv jiného = posun celé křivky: vyšší důchod posune poptávku po normálním statku doprava, po méněcenném doleva. Zdražení substitutu doprava, zdražení komplementu doleva.',
      'Tržní poptávka je součet individuálních poptávek (sčítá se množství při stejné ceně). Výjimky ze zákona: Giffenův a Veblenův statek.'],
      graph: { x: 'Q', y: 'P', alt: 'Klesající poptávka a její posun doprava z D na D1', c: [{ n: 'D', s: 2, p: [[8, 80], [68, 12]] }, { n: 'D₁', s: 1, dash: 1, p: [[28, 84], [90, 14]] }] } },
    { n: 'M2', q: 'Nabídka a její determinanty', a: [
      '**Nabídka** je vztah mezi cenou a množstvím, které jsou výrobci ochotni vyrobit a prodat.',
      '**Zákon rostoucí nabídky:** ↑P → ↑Q. Vyšší cena zaplatí i dražší dodatečnou výrobu (rostoucí mezní náklady).',
      'Funkce: **Q = c + d · P**, například Q = −20 + 4P. Obecně Q = f(P, ceny vstupů, technologie, daně a dotace, počet firem, ceny jiných výrobků, očekávání, počasí).',
      '**Změna ceny statku = posun po křivce.** Levnější vstupy, lepší technologie, dotace nebo víc firem posunou křivku doprava. Dražší vstupy a daně doleva.',
      'Rozlišuje se individuální nabídka (jedna firma), tržní (součet firem) a agregátní (celá ekonomika).'],
      graph: { x: 'Q', y: 'P', alt: 'Rostoucí nabídka a její posun doprava z S na S1', c: [{ n: 'S', s: 1, p: [[8, 24], [62, 88]] }, { n: 'S₁', s: 2, dash: 1, p: [[30, 14], [88, 80]] }] } },
    { n: 'M3', q: 'Tržní rovnováha, renty, pavučinový teorém', a: [
      '**Rovnováha:** poptávané množství se rovná nabízenému, QD = QS. Výpočet: 100 − 2P = −20 + 4P, tedy P = 20 a Q = 60.',
      'Cena nad rovnováhou → **přebytek** a tlak na pokles ceny. Cena pod rovnováhou → **nedostatek** a tlak na růst. Cenový strop pod rovnováhou způsobí nedostatek, cenové minimum nad ní přebytek.',
      '**Renta (přebytek) spotřebitele:** rozdíl mezi tím, co byl ochoten zaplatit, a tržní cenou. Plocha **pod poptávkou a nad cenou**.',
      '**Renta výrobce:** rozdíl mezi tržní cenou a cenou, za kterou by byl ochoten prodat. Plocha **nad nabídkou a pod cenou**. U přímek jsou to trojúhelníky, tedy základna · výška / 2.',
      '**Pavučinový teorém:** nabídka reaguje se zpožděním na minulou cenu (typicky zemědělství). Když je nabídka strmější než poptávka, výkyvy se tlumí a trh dojde do rovnováhy. Když je strmější poptávka, výkyvy se zvětšují. Při stejném sklonu kmitá pořád stejně.'],
      graph: { x: 'Q', y: 'P', alt: 'Rovnováha v bodě E. Nad cenou leží renta spotřebitele, pod cenou renta výrobce', c: [D, Sx], pt: [{ x: 47, y: 49, n: 'E' }], area: [[[0, 96], [47, 49], [0, 49]], [[0, 2], [47, 49], [0, 49]]] } },
    { n: 'M4', q: 'Elasticita poptávky: cenová, důchodová, křížová', a: [
      '**Cenová:** o kolik procent se změní poptávané množství, když se cena změní o 1 %. **ePD = %ΔQ / %ΔP**. Vychází záporně, často se uvádí v absolutní hodnotě.',
      '|e| > 1 **elastická** (zdražení sníží tržby), |e| < 1 **neelastická** (zdražení tržby zvýší), |e| = 1 jednotková (tržby jsou nejvyšší). Krajní případy: 0 = svislá křivka, ∞ = vodorovná.',
      'Obloukový vzorec: **e = [(Q₂ − Q₁) / (Q₂ + Q₁)] : [(P₂ − P₁) / (P₂ + P₁)]**. Na lineární poptávce je nahoře elastická, uprostřed jednotková a dole neelastická.',
      '**Důchodová:** %ΔQ / %Δdůchodu. Nad 1 luxusní statek, 0 až 1 nezbytný, pod 0 méněcenný.',
      '**Křížová:** %ΔQ statku A / %ΔP statku B. Kladná = substituty (máslo a margarín), záporná = komplementy (auto a benzin), 0 = nezávislé statky.',
      'Cenovou elasticitu zvyšují: dostupné náhrady, luxusnost, velký podíl na výdajích a delší čas.'],
      graph: { x: 'Q', y: 'P', alt: 'Na lineární poptávce je horní část elastická, střed jednotkový a dolní část neelastická', c: [{ n: 'D', s: 2, p: [[0, 90], [84, 6]] }], pt: [{ x: 22, y: 68, n: '|e| > 1' }, { x: 45, y: 45, n: '|e| = 1' }, { x: 68, y: 22, n: '|e| < 1' }] } },
    { n: 'M5', q: 'Elasticita nabídky', a: [
      'O kolik procent se změní nabízené množství, když se cena změní o 1 %. **ePS = %ΔQS / %ΔP**. Je kladná, protože nabídka roste s cenou.',
      'e > 1 elastická, e < 1 neelastická, e = 1 jednotková (každá přímka procházející počátkem). 0 = svislá, dokonale neelastická; ∞ = vodorovná, dokonale elastická.',
      'Nejdůležitější faktor je **čas**. Velmi krátké období: nabídka skoro pevná. Krátké: mění se jen variabilní vstupy. Dlouhé: mění se i kapacita, nabídka je nejelastičtější.',
      'Další faktory: volné kapacity, dostupnost vstupů, možnost skladovat, jak snadno jde výrobu přeorientovat a jak rychle rostou mezní náklady.',
      'Příklad: čerstvé jahody v den trhu jsou neelastické, trička v delším období elastická.'],
      graph: { x: 'Q', y: 'P', alt: 'Svislá nabídka je dokonale neelastická, strmá krátkodobá, plochá dlouhodobá', c: [{ n: 'e = 0', s: 2, p: [[30, 6], [30, 90]] }, { n: 'krátké', s: 1, p: [[36, 12], [72, 88]] }, { n: 'dlouhé', s: 3, p: [[36, 30], [84, 52]] }] } }
  ] },
  { name: 'Mikro: spotřebitel', items: [
    { n: 'M6', q: 'Kardinalistická teorie užitku', a: [
      'Užitek **jde přímo měřit** (v jednotkách util). Představitelé: Gossen, Jevons, Menger, Walras, Marshall.',
      '**Celkový užitek TU** je užitek ze všech spotřebovaných jednotek. **Mezní užitek MU = ΔTU / ΔQ** je užitek z další jednotky.',
      '**Zákon klesajícího mezního užitku** (1. Gossenův): každá další jednotka přidá méně. Když MU = 0, je TU nejvyšší (bod nasycení). Při MU < 0 TU klesá.',
      '**Optimum jednoho statku: MU = P** (užitek vyjádřený v penězích). Proto křivka MU odpovídá křivce poptávky.',
      '**Optimum více statků** (2. Gossenův zákon): **MUx / Px = MUy / Py**. Poslední koruna přinese všude stejný užitek.',
      '**Paradox hodnoty** (voda a diamanty): voda má obrovský celkový užitek, ale je jí hodně, takže její mezní užitek je malý. Cenu určuje mezní užitek, ne celkový.'],
      graph: { x: 'Q', y: 'TU, MU', alt: 'Celkový užitek roste stále pomaleji a má vrchol tam, kde mezní užitek protne nulu', c: [{ n: 'TU', s: 1, p: f(x => 88 - (x - 60) ** 2 / 41, 0, 82) }, { n: 'MU', s: 2, p: [[0, 58], [66, -6]] }], pt: [{ x: 60, y: 88 }] } },
    { n: 'M7', q: 'Ordinalistická teorie užitku', a: [
      'Užitek **nejde měřit, jen seřadit**: spotřebitel ví, kterou kombinaci má raději. Představitelé: Pareto, Hicks, Edgeworth.',
      '**Indiferenční křivka IC:** kombinace dvou statků se stejným užitkem. Je klesající a konvexní k počátku, křivky se neprotínají a vzdálenější od počátku znamená vyšší užitek.',
      '**Mezní míra substituce MRS = −ΔY / ΔX = MUx / MUy**: kolik Y obětuji za další X při stejném užitku. Podél křivky klesá.',
      '**Rozpočtová přímka BL: I = Px · X + Py · Y**. Její sklon je Px / Py. Změna důchodu ji posune rovnoběžně, změna jedné ceny ji pootočí.',
      '**Optimum:** bod, kde se rozpočtová přímka dotýká nejvyšší dosažitelné indiferenční křivky. Platí **MRS = Px / Py**.',
      'Dokonalé substituty mají IC jako přímky, dokonalé komplementy do tvaru L.'],
      graph: { x: 'X', y: 'Y', alt: 'Rozpočtová přímka se dotýká prostřední indiferenční křivky v optimu E', c: [{ n: 'BL', s: 2, p: [[0, 80], [74, 6]] }, { n: 'IC₁', s: 3, p: f(x => 900 / x, 10.5, 84) }, { n: 'IC₂', s: 1, p: f(x => 1600 / x, 18, 86) }, { n: 'IC₃', s: 3, p: f(x => 2600 / x, 29, 88) }], pt: [{ x: 40, y: 40, n: 'E' }] } }
  ] },
  { name: 'Mikro: firma, produkce a náklady', items: [
    { n: 'M8', q: 'Zisk, cíle a příjmy firmy, bod uzavření', a: [
      '**Účetní zisk = příjmy − explicitní náklady** (to, co firma opravdu zaplatí). **Ekonomický zisk = účetní zisk − implicitní náklady** (náklady obětované příležitosti, třeba ušlá mzda majitele).',
      'Ekonomický zisk 0 = **normální zisk**: firma vydělává stejně jako v nejlepší jiné možnosti, takže zůstává.',
      'Příjmy: celkový **TR = P · Q**, průměrný **AR = TR / Q = P**, mezní **MR = ΔTR / ΔQ**.',
      '**Maximalizace zisku: MR = MC** (na rostoucí části MC). **Maximalizace tržeb: MR = 0**, tedy tam, kde je poptávka jednotkově elastická. Firma, která maximalizuje tržby, vyrábí víc a levněji.',
      '**Bod uzavření firmy:** minimum AVC. Když **P < AVC**, firma v krátkém období zavře, protože nepokryje ani variabilní náklady. Při AVC < P < AC vyrábí se ztrátou, protože uhradí aspoň část fixních.',
      'Bod zvratu: TR = TC, tedy P = AC. Další cíle firmy: růst, podíl na trhu, prospěch manažerů, dobré jméno.'],
      graph: { x: 'Q', y: 'TR, TC', alt: 'Celkové příjmy a celkové náklady, největší zisk je tam, kde je mezi nimi největší svislá vzdálenost', c: [{ n: 'TR', s: 1, p: [[0, 0], [88, 92]] }, { n: 'TC', s: 2, p: f(x => 18 + 14 * ((x / 30 - 1) ** 3 + 1), 0, 73) }] } },
    { n: 'M9', q: 'Výnosy z variabilního vstupu, výnosy z rozsahu', a: [
      '**Krátké období:** aspoň jeden vstup je fixní (kapitál), mění se práce. **Q = f(K, L)**.',
      '**Celkový produkt TP**, **průměrný AP = TP / L**, **mezní MP = ΔTP / ΔL**.',
      '**Progresivně-degresivní produkční funkce:** výnosy nejdřív rostou (MP roste), od inflexního bodu klesají (MP klesá). Od MP = 0 celkový produkt klesá.',
      '**Zákon klesajících výnosů:** když přidávám jeden vstup a ostatní se nemění, od určité chvíle přidá každá další jednotka méně.',
      '**MP protíná AP v jeho maximu.** Dokud je MP nad AP, průměr roste.',
      '**Výnosy z rozsahu** (dlouhé období, mění se všechny vstupy): vstupy zvýším dvakrát a produkce vzroste víc než dvakrát = rostoucí, přesně dvakrát = konstantní, méně = klesající.'],
      graph: { x: 'L', y: 'AP, MP', alt: 'Mezní produkt protíná průměrný produkt v jeho maximu', c: [{ n: 'MP', s: 1, p: f(x => 30 + 2 * x - 0.03 * x * x, 0, 78) }, { n: 'AP', s: 2, p: f(x => 30 + x - 0.01 * x * x, 0, 88) }], pt: [{ x: 50, y: 55 }] } },
    { n: 'M10', q: 'Izokvanta, MRTS a optimum výrobce', a: [
      '**Izokvanta:** všechny kombinace práce a kapitálu, se kterými vyrobím **stejné množství**. Je klesající, konvexní, vzdálenější znamená větší výrobu.',
      '**Mezní míra technické substituce MRTS = −ΔK / ΔL = MPL / MPK**: kolik kapitálu nahradí další jednotka práce při stejné výrobě. Podél izokvanty klesá.',
      '**Izokosta:** kombinace vstupů se stejnými náklady, **TC = w · L + r · K**. Její sklon je w / r.',
      '**Mezní míra ekonomické substituce** (MRES) je poměr cen vstupů **w / r**: kolik kapitálu lze na trhu vyměnit za jednotku práce při stejných nákladech.',
      '**Optimum výrobce:** izokvanta se dotýká izokosty. **MRTS = w / r**, jinak zapsáno **MPL / w = MPK / r**. Poslední koruna přinese u obou vstupů stejný produkt.',
      'Je to stejná logika jako optimum spotřebitele: izokvanta odpovídá indiferenční křivce a izokosta rozpočtové přímce.'],
      graph: { x: 'L', y: 'K', alt: 'Izokosta se dotýká izokvanty v optimu výrobce E', c: [{ n: 'TC', s: 2, p: [[0, 80], [74, 6]] }, { n: 'Q₁', s: 1, p: f(x => 1600 / x, 18, 86) }, { n: 'Q₂', s: 3, p: f(x => 2600 / x, 29, 88) }], pt: [{ x: 40, y: 40, n: 'E' }] } },
    { n: 'M11', q: 'Náklady v krátkém a dlouhém období', a: [
      '**TC = FC + VC.** Fixní FC se s výrobou nemění (nájem), variabilní VC ano (materiál). V dlouhém období jsou všechny náklady variabilní.',
      'Průměrné: **AC = TC / Q = AFC + AVC**. AFC stále klesá. Mezní: **MC = ΔTC / ΔQ**.',
      '**MC protíná AVC i AC v jejich minimu.** Křivky mají tvar U, protože výnosy z variabilního vstupu nejdřív rostou a pak klesají: když MP roste, MC klesá.',
      'Dlouhé období: **LAC** je obálka krátkodobých křivek AC. Klesá při **úsporách z rozsahu** (rostoucí výnosy z rozsahu), roste při ztrátách z rozsahu.',
      '**Izokosta** ukazuje kombinace vstupů se stejnými celkovými náklady: TC = w · L + r · K. Vyšší rozpočet ji posune rovnoběžně od počátku.'],
      graph: { x: 'Q', y: 'Kč', alt: 'Mezní náklady protínají průměrné náklady v jejich minimu', c: [{ n: 'MC', s: 2, p: f(mcF, 6, 75) }, { n: 'AC', s: 1, p: f(acF, 6, 88) }], pt: [{ x: 53.67, y: 34 }] } }
  ] },
  { name: 'Mikro: typy konkurence', items: [
    { n: 'M12', q: 'Dokonalá konkurence', a: [
      'Mnoho firem i kupujících, **stejný výrobek**, volný vstup a výstup, dokonalé informace. Firma je **příjemce ceny**.',
      'Poptávka po produkci firmy je **vodorovná** (dokonale elastická): **P = AR = MR**. Optimum: **P = MC**.',
      'Krátké období: zisk (P > AC), ztráta (AVC < P < AC) nebo uzavření (P < AVC). **Nabídka firmy** je rostoucí část MC nad minimem AVC.',
      'Dlouhé období: zisk přiláká nové firmy, nabídka vzroste a cena klesne na **P = min. LAC**. Ekonomický zisk je **0**. Nabídka firmy je MC nad minimem LAC.',
      '**Výrobní efektivnost:** vyrábí se s nejnižšími průměrnými náklady (P = min. AC). **Alokační efektivnost:** P = MC, vyrábí se přesně tolik, kolik lidé chtějí. Dokonalá konkurence splní obě.'],
      graph: { x: 'Q', y: 'P', alt: 'V dlouhém období se vodorovná cena dotýká minima průměrných nákladů', c: [{ n: 'MC', s: 2, p: f(mcF, 6, 75) }, { n: 'AC', s: 1, p: f(acF, 6, 84) }, { n: 'P = MR', s: 3, p: [[0, 34], [84, 34]] }], pt: [{ x: 53.67, y: 34, n: '' }] } },
    { n: 'M13', q: 'Monopolistická konkurence', a: [
      'Hodně firem, **odlišený výrobek** (značka, kvalita, poloha), poměrně volný vstup. Příklady: restaurace, kadeřnictví, oblečení.',
      'Poptávka po produkci firmy je **mírně klesající**, protože existuje hodně blízkých náhrad. MR leží pod ní. Optimum: **MR = MC**, cena se odečte na poptávce.',
      'Krátké období: možný ekonomický zisk nebo ztráta. Dlouhé období: vstup nových firem posune poptávku firmy doleva, až se dotýká AC. **P = AC, ekonomický zisk 0.**',
      'Firma nevyrábí v minimu AC, takže má **nevyužitou kapacitu** (není výrobně efektivní), a **P > MC** (není alokačně efektivní). Cenou za to je větší výběr.',
      'Konkuruje se i necenově: reklama, design, služby. Nabídková křivka v běžném smyslu neexistuje, protože firma cenu sama určuje.'],
      graph: { x: 'Q', y: 'P', alt: 'Dlouhé období: poptávka se dotýká průměrných nákladů vlevo od jejich minima, zisk je nulový', c: [{ n: 'AC', s: 1, p: f(acF, 6, 88) }, { n: 'D', s: 3, p: f(x => acF(33) + (33 - 53.67) / 30 * (x - 33), 0, 86) }], pt: [{ x: 33, y: +acF(33).toFixed(1) }] } },
    { n: 'M14', q: 'Oligopol', a: [
      '**Několik velkých firem**, výrobek stejný (ocel) nebo odlišený (auta), vysoké překážky vstupu. Firmy jsou na sobě **závislé**: každá sleduje reakci ostatních.',
      '**Zdroje tržní síly:** úspory z rozsahu, patenty a licence, kontrola surovin, značka, vysoké počáteční náklady, dohody.',
      '**Oligopol s dominantní firmou:** velká firma určí cenu podle MR = MC, malé firmy na okraji ji přijmou. Poptávka dominantní firmy = tržní poptávka minus nabídka okraje.',
      'Další modely: **kartel** (firmy se dohodnou a chovají se jako monopol, dohoda je nestabilní a zakázaná), **Cournot** (soutěží množstvím), **zalomená poptávka** (při zdražení ostatní nenásledují, při zlevnění ano, proto jsou ceny strnulé).',
      'Poptávka po produkci firmy je klesající, P > MC. Díky překážkám může mít **ekonomický zisk i v dlouhém období**.',
      '**Ochrana soutěže:** v Česku Úřad pro ochranu hospodářské soutěže (**ÚOHS**), v EU Evropská komise. Zakazují kartely a zneužití dominantního postavení a povolují velká spojení firem.'],
      graph: { x: 'Q', y: 'P', alt: 'Zalomená poptávka: nad současnou cenou plochá, pod ní strmá', c: [{ n: 'D', s: 2, p: [[0, 72], [46, 56], [66, 8]] }], pt: [{ x: 46, y: 56, n: 'současná cena' }] } },
    { n: 'M15', q: 'Monopol', a: [
      '**Jediná firma**, výrobek bez blízkých náhrad, překážky vstupu. Poptávka po produkci firmy je **celá tržní poptávka**.',
      'Optimum: **MR = MC**, cena se odečte na poptávce. U lineární poptávky P = a − bQ je **MR = a − 2bQ**, tedy dvakrát strmější. Monopol vyrábí vždy v **elastické části** poptávky.',
      'Vyrábí **méně a dráž** než dokonalá konkurence, **P > MC**. Vzniká **ztráta mrtvé váhy**. Ekonomický zisk může trvat i v dlouhém období. Nabídková křivka neexistuje.',
      'Typy: **přirozený** (průměrné náklady klesají v celém rozsahu, například sítě), **administrativní** (dává ho stát), podle vlastnictví zdroje nebo patentu.',
      '**Cenová diskriminace:** různé ceny za stejný výrobek. 1. stupeň: každému jeho maximální cena. 2. stupeň: podle množství (balení). 3. stupeň: podle skupin (studenti).',
      '**Ochrana soutěže:** ÚOHS a Evropská komise. Přirozený monopol se reguluje cenou, například P = AC.'],
      graph: { x: 'Q', y: 'P', alt: 'Monopol: množství určí průsečík MR a MC, cena se odečte výš na poptávce', c: [{ n: 'D', s: 2, p: [[0, 90], [84, 6]] }, { n: 'MR', s: 3, p: [[0, 90], [42, 6]] }, { n: 'MC', s: 1, p: [[0, 15], [88, 59]] }], pt: [{ x: 30, y: 60, n: 'Pm' }] } }
  ] },
  { name: 'Mikro: výrobní faktory', items: [
    { n: 'M16', q: 'Trh práce', a: [
      'Cena práce je **mzda**. **Nominální** = částka v penězích. **Reálná** = co si za ni koupím, tedy nominální mzda / cenová hladina. Přibližně: růst reálné mzdy = růst nominální − inflace.',
      '**Poptávka po práci** (firmy) je odvozená od poptávky po výrobku. Firma najímá, dokud **MRPL = w**, kde příjem z mezního produktu práce MRPL = MPL · MR.',
      '**Individuální nabídka práce:** když mzda roste, působí **substituční efekt** (volno je dražší, pracuji víc) a **důchodový efekt** (jsem bohatší, chci víc volna). Nejdřív převáží substituční, od určité mzdy důchodový, takže se křivka **ohýbá zpět**.',
      'Tržní nabídka práce je rostoucí, protože vyšší mzda přiláká další lidi.',
      '**Rovnováha:** LD = LS určí mzdu a zaměstnanost. Minimální mzda nad rovnováhou vytvoří přebytek práce, tedy nezaměstnanost. Podobně působí odbory.'],
      graph: { x: 'L', y: 'w', alt: 'Individuální nabídka práce nejdřív roste a při vysoké mzdě se ohýbá zpět', c: [{ s: 1, p: f(y => y, 10, 92).map(([y]) => [+(70 - (y - 58) ** 2 / 42).toFixed(1), y]).reverse() }], pt: [{ x: 70, y: 58, n: 'S' }] } },
    { n: 'M17', q: 'Trh kapitálu', a: [
      '**Kapitál** je vyrobený výrobní faktor (stroje, budovy). Firma ho kupuje za peněžní prostředky, jejich cenou je **úroková míra**.',
      '**Poptávka po kapitálu** je klesající: při nižším úroku se vyplatí víc investic. Firma investuje, dokud příjem z mezního produktu kapitálu **MRPK** pokryje jeho cenu.',
      'Rozhodování o investici: **čistá současná hodnota NPV > 0**. Současná hodnota **PV = FV / (1 + i)ⁿ**. Například 1 100 Kč za rok při 10 % má dnes hodnotu 1 000 Kč.',
      '**Nabídka kapitálu:** krátkodobě je množství kapitálu dané, nabídka je **svislá** (dokonale neelastická). Dlouhodobě je **rostoucí**, protože vyšší úrok láká k úsporám.',
      '**Rovnováha:** průsečík určí úrokovou míru. Zdrojem nabídky jsou úspory: kdo spoří, odkládá spotřebu a úrok je za to odměnou.',
      'Reálná úroková míra je přibližně nominální minus inflace.'],
      graph: { x: 'K', y: 'i', alt: 'Klesající poptávka po kapitálu, svislá krátkodobá a rostoucí dlouhodobá nabídka', c: [D, { n: 'S krátké', s: 1, p: [[47, 4], [47, 92]] }, { n: 'S dlouhé', s: 3, dash: 1, p: [[8, 25], [84, 72]] }], pt: [{ x: 47, y: 49, n: '' }] } },
    { n: 'M18', q: 'Trh půdy', a: [
      'Půda je přírodní faktor, její množství je **omezené** a nejde přesunout. Cenou za užívání je **pozemková renta** (pachtovné).',
      '**Nabídka půdy** jako celku je **svislá** (dokonale neelastická). Pro jedno konkrétní využití může být rostoucí, protože půda se převádí mezi plodinami nebo na stavby.',
      '**Poptávka po půdě** je odvozená: závisí na ceně toho, co se na ní vyrobí, a na úrodnosti. Uživatel půdu pronajímá, dokud se příjem z mezního produktu půdy rovná rentě.',
      '**Rovnováha:** protože je nabídka pevná, rentu určuje **jen poptávka**. Vyšší poptávka zvýší rentu, ne množství. Daň z půdy proto nese vlastník.',
      '**Diferenciální renta** (Ricardo): lepší nebo lépe položená půda vynáší víc.',
      '**Cena půdy = roční renta / úroková míra.** Renta 5 000 Kč při 5 % dá cenu 100 000 Kč. Využití: zemědělství, lesy, stavby, těžba, rekreace.'],
      graph: { x: 'půda', y: 'renta', alt: 'Svislá nabídka půdy. Růst poptávky z D na D1 zvýší jen rentu', c: [{ n: 'S', s: 1, p: [[50, 4], [50, 92]] }, { n: 'D', s: 2, p: [[8, 72], [80, 8]] }, { n: 'D₁', s: 3, dash: 1, p: [[14, 96], [88, 32]] }], pt: [{ x: 50, y: 34.7, old: 1 }, { x: 50, y: 64.9 }] } }
  ] }
];
