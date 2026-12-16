# RideShare — Java 13: Performanca dhe auditimi mobile

## Qëllimi dhe lidhja me javët 1–12

Java 13 mat një faqe të aplikacionit që është zhvilluar gjatë javëve të mëparshme. Rrjedha kryesore përfshin listën dhe detajet e udhëtimit (Java 2–4), hyrjen dhe lejet (Java 5), punën offline (Java 6), kontrollin e MVP-së (Java 7), vendtakimin me lejen e vendndodhjes (Java 8), preferimet (Java 9), kërkesat dhe sinkronizimin (Java 10), njoftimet (Java 11) dhe pranimin atomik të kërkesës pa ulur vendet dy herë (Java 12).

Matjet u bënë në faqen kryesore dhe te `/panel`. Faqja e detajeve `/udhetimi/[id]` mbetet rrjedha ku bashkohen gjendja e udhëtimit, kërkesa/rezervimi dhe përditësimet.

## Ndryshimi në kod

Në `aplikacioni/src/app/globals.css`, `.request-empty` dhe `.passenger-request` kanë `min-height: 112px` dhe `box-sizing: border-box`; kjo synon CLS në zonën e kërkesës. Pas matjes së re, `aplikacioni/src/components/Dil.tsx` u ndryshua që `next-auth/react` të ngarkohet vetëm kur përdoruesi klikon “Dil”. Kjo synon të ulë JavaScript-in që ngarkohet gjatë hapjes së faqes. Përmirësimi duhet matur në Vercel; ende nuk ka rezultat pas këtij ndryshimi.

Commit-i para ndryshimit: `dad3673e71c89016dd2d0066e54cf8781cdf845c`
Commit-i pas ndryshimit: `fc85276` — `Complete Java 13 layout shift work`.

## Matja Lighthouse e disponueshme

> Kjo është një matje e vetme e ruajtur në `aplikacioni/lighthouse-current.json`, jo grupi prej tri matjesh para dhe tri pas. Ajo është bërë në faqen kryesore, jo në `/udhetimi/[id]`; prandaj nuk krahasohet drejtpërdrejt me ndryshimin CLS të kësaj jave.

Matje shtesë nga pamja e Lighthouse që u dërgua në bisedë: faqja e publikuar `/panel` në `https://rideshare-mobile-phi.vercel.app/panel`. Data e raportit nuk lexohet në pamje.

| Faqja / varianti | Data e raportit | Lighthouse Performance | CLS | Total Blocking Time | Vërejtje |
|---|---|---:|---:|---:|---|
| `/` — matje e ruajtur | 2026-12-10 | 75/100 | 0 | 1,344.5 ms | Raporti paralajmëron ngarkim shumë të ngadaltë dhe CPU më të ngadaltë se profili i pritshëm; mund të jetë i paplotë |
| `/` — pamja e dërguar | 2026-12-16, 8:31 GMT-11 | 87/100 | 0 | 520 ms | FCP 1.0 s, LCP 1.0 s, Speed Index 1.5 s; Moto G Power, Slow 4G, raporti mund të jetë i paplotë |
| `/panel` — pamja e dërguar | Nuk shfaqet | 89/100 | 0 | 410 ms | FCP 1.1 s, LCP 1.1 s, Speed Index 2.8 s; Lighthouse paralajmëron se faqja u ngarkua shumë ngadalë dhe rezultatet mund të jenë të paplota |

Rezultati 89/100 në `/panel` është afër 100, por mbetet hapësirë për përmirësim. Pamja tregon si pika për hetim `Network dependency tree`, `Render-blocking requests` dhe `Legacy JavaScript` (rreth 12 KiB kursimi i vlerësuar). Duhet zgjeruar këto panele në Lighthouse për të parë URL-të dhe kërkesat konkrete para se të vendoset ndryshimi.

Matja e ruajtur e mëparshme për faqen kryesore është 75/100. Matjet 75, 87 dhe 89 nuk janë krahasim para/pas: konfigurimet dhe faqet ndryshojnë. Të dhënat 87/100 dhe 89/100 janë matjet fillestare para ndryshimit të `Dil.tsx`.

CLS 0 në këtë raport të faqes kryesore nuk verifikon nëse ndryshimi i Java 13 përmirësoi faqen e detajeve. Raporti ekzistues nuk ruan tri matjet, medianat, apo rezultatet para ndryshimit. Mos i plotëso ato me vlera të supozuara.

## Protokolli për matjet e krahasueshme

Për të përfunduar provën sipas ushtrimit të Javës 13:

1. Në Chrome përdor Navigation · Mobile · Performance, të njëjtën faqe `/udhetimi/<ID prove>`, të njëjtin udhëtim fiktiv, llogari, rrjet dhe kushte cache-i. Përdor të njëjtin version mënyre nisjeje para dhe pas.
2. Në variantin para ndryshimit, ruaj tri raporte dhe shëno CLS për secilin. Nëse të tria dalin zero, zgjidh një problem tjetër të dukshëm si LCP ose bllokimi i gjatë dhe mblidh tri matje fillestare për atë metrikë, siç kërkon udhëzimi i Java 13.
3. Ruaj tri matje pas ndryshimit me po të njëjtat kushte. Llogarit medianën e secilit grup dhe krahasoji.
4. Ruaj raportet ose pamjet e të dy varianteve si dëshmi. Shëno URL-në, datën, commit-et dhe cilësimet reale.

| Varianti | Matja 1 | Matja 2 | Matja 3 | Mediana |
|---|---:|---:|---:|---:|
| Para — CLS në faqen e detajeve | Për t’u matur | Për t’u matur | Për t’u matur | Për t’u llogaritur |
| Pas — CLS në faqen e detajeve | Për t’u matur | Për t’u matur | Për t’u matur | Për t’u llogaritur |

## Regresioni i rezervimit

Veçoritë e javëve 10–12 e bëjnë këtë kontroll pjesë të domosdoshme të optimizimit. Përdor udhëtim prove me një vend dhe llogari të ndara udhëtari/shoferi. Rezultatet aktuale nuk janë regjistruar; plotësoji pas provës reale.

| Kontrolli | Rezultati real |
|---|---|
| Udhëtari dërgon kërkesë për udhëtimin fiktiv | Për t’u provuar |
| Shoferi pronar e pranon; pas rifreskimit kërkesa është e pranuar dhe vendet janë 0 | Për t’u provuar |
| Përsëritja e pranimit nuk i ul vendet sërish | Për t’u provuar |
| Llogari tjetër nuk e sheh kërkesën private | Për t’u provuar |
| Njoftimi pas pranimit është i saktë | Për t’u provuar |

Java 12 implementon transaksionin, kontrollin e pronarit dhe mbrojtjen nga pranimi i dyfishtë; kjo nuk zëvendëson provën e rrjedhës në sesione reale.

## Gjendja dhe kufizimet

- Ndryshimi CSS është në commit-in `fc85276`; ndarja dinamike e daljes u bë pas matjeve Lighthouse të dërguara.
- Matja pas ndryshimit dhe prova e rezervimit nuk janë kryer ende.
- Për të synuar performancë afër 100, duhet matur i njëjti URL në të njëjtat kushte, pastaj të trajtohet shkaku real i metrikës së dobët. Raporti i vetëm i disponueshëm sugjeron TBT si fushë hetimi; nuk mjafton për të zgjedhur një ndryshim tjetër pa auditimin përkatës.

## Ndihma nga AI

AI ndihmoi në lidhjen e auditimit me rrjedhën e RideShare nga javët 1–12, në leximin e raportit Lighthouse të ruajtur dhe në dokumentimin e kufijve të matjeve. Nuk u regjistruan rezultate Lighthouse ose prova rezervimi që nuk janë kryer.
