# RideShare — Java 13

## Përgatitja

- Faqja e zgjedhur: `/udhetimi/[id]` (përdor ID të një udhëtimi fiktiv).
- Problemi i vëzhguar në kod: kutia e kërkesës zëvendëson gjendjen “Po lexohet…” pas leximit të parë nga serveri dhe mund ta zhvendosë përmbajtjen poshtë saj.
- Metrika: Cumulative Layout Shift (CLS), profil Lighthouse Mobile.
- Ndryshimi i vetëm: u rezervua lartësia minimale prej 112 px për kutinë bosh dhe kërkesën e udhëtarit në `aplikacioni/src/app/globals.css`.
- Commit-i fillestar: `dad3673e71c89016dd2d0066e54cf8781cdf845c`.
- Commit-i pas ndryshimit: plotësoje pas commit-it.
- Kushtet: shfletuesi Chrome, Navigation · Mobile · Performance; përdor të njëjtën llogari prove, rrjet dhe gjendje cache-i në të gjashtë auditimet. Shëno këtu rrjetin/cache-in real.

Matjet Lighthouse dhe prova e rezervimit nuk u kryen në këtë mjedis. Vlerat më poshtë janë lënë bosh që të plotësohen nga rezultatet reale.

## Matjet

| Varianti | Matja 1 CLS | Matja 2 CLS | Matja 3 CLS | Mediana |
|---|---:|---:|---:|---:|
| Para | — | — | — | — |
| Pas | — | — | — | — |

Mediana para: —. Mediana pas: —. Ndryshimi: plotësoje pasi t’i rendisësh tri vlerat e secilit variant.

## Ndryshimi

Kutia bosh dhe kutia e kërkesës tani kanë lartësi minimale 112 px, që të mos tkurret hapësira kur gjendja e parë vjen nga serveri. Ndryshimi është në `aplikacioni/src/app/globals.css`.

## Prova e rezervimit pas ndryshimit

| Kontrolli | Rezultati real |
|---|---|
| Kërkesë për udhëtim fiktiv me një vend | Nuk u provua — plotëso pas provës |
| Pranim nga llogaria e shoferit pronar; pas rifreskimit kërkesa pranohet dhe vendet janë zero | Nuk u provua — plotëso pas provës |
| Përsëritje e pranimit; vendet mbeten zero | Nuk u provua — plotëso pas provës |
| Llogari tjetër nuk e sheh kërkesën private | Nuk u provua — plotëso pas provës |

## Provat Lighthouse

Për çdo variant ruaj tri raporte ose pamje Lighthouse. Përdor të njëjtën faqe, profil Mobile, llogari, rrjet dhe cilësime cache-i. Në secilin raport shëno CLS. Pas ndryshimit, përsërit të njëjtat hapa dhe plotëso tabelën me rezultatet e vërteta.

## Ndihma nga AI

AI ndihmoi në identifikimin e zonës që shfaq gjendjen fillestare të kërkesës dhe në ndryshimin e CSS-it. Duhet të mund ta shpjegoj pse lartësia minimale mund ta zvogëlojë zhvendosjen e faqes kur përmbajtja e kërkesës ngarkohet.
