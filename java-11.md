# RideShare — Java 11

## Përgatitja

Kontrollova rrjedhën e Javës 10: udhëtari krijon një kërkesë, shoferi e sheh dhe deri tani mund vetëm ta pranojë. Për provat e planifikuara duhen përdorur udhëtime dhe llogari prove; nuk u përdorën të dhëna personale.

## Çfarë u ndërtua

- Shoferi mund ta pranojë ose refuzojë kërkesën. Përgjigjja ruhet në kërkesën përkatëse.
- Njoftimet personale lexohen nga serveri sipas sesionit dhe shfaqen në të gjitha faqet. Lista rifreskohet çdo 5 sekonda dhe pas rilidhjes; numri i palexuar del nga rreshtat me `lexuar_me` bosh.
- Për ID të re, toast-i shfaqet vetëm një herë për sesionin e shfletuesit. Lista e ruajtur mbetet edhe pasi toast-i largohet; ngarkimi fillestar dhe Refresh nuk i trajtojnë njoftimet ekzistuese si të reja.
- Lidhja hap faqen e detajeve të kërkesës me ID-në e saj të saktë. Serveri verifikon marrësin, njoftimin, kërkesën dhe udhëtimin së bashku; pastaj i ruan `lexuar_me`. Nëse serveri nuk e konfirmon hapjen, faqja raporton gabimin dhe njoftimi mbetet i palexuar.
- Kufizimi unik në databazë mban vetëm një njoftim për kërkesë. Përsëritja e të njëjtit pranim/refuzim nuk krijon njoftim të dytë; një ndryshim i vlefshëm i përgjigjes rifreskon njoftimin.
- Nuk u shtua push në pajisje; rrjedha nuk kërkon leje njoftimesh të sistemit.

## Migrimi

Apliko `aplikacioni/schema-java11.sql` në Neon pasi të jetë aplikuar `schema-java10.sql`. Migrimi zgjeron statuset e kërkesës dhe krijon tabelën e njoftimeve. Kodi nuk krijon vetë tabelat në databazë.

## Provat

### Prova 1 — Njoftimi tregon përgjigjen e saktë

**Prita:** Pas pranimit të kërkesës të shfaqet “Shoferi e pranoi kërkesën”; pas refuzimit të shfaqet “Shoferi e refuzoi kërkesën”.

**Ndodhi realisht:** Kodi lexon përgjigjen dhe ID-në nga databaza dhe shfaq numrin e palexuar, listën dhe toast-in pas polling-ut. Ndërtimi kaloi. Prova me dy sesione reale nuk u krye, ndaj rezultati në aplikacion nuk konfirmohet.

### Prova 2 — Njoftimi hap kërkesën e duhur dhe lexohet

**Prita:** Klikimi të hapë udhëtimin me ID-në e kërkesës në URL dhe ta shënojë njoftimin si të lexuar.

**Ndodhi realisht:** U shtua faqe e veçantë e kërkesës. Ajo shfaq konfirmimin e leximit vetëm pasi serveri kthen kërkesën e autorizuar dhe shënon `lexuar_me`. Prova me koleg dhe Refresh pas hapjes nuk u kryen.

### Prova 3 — Njoftime të përsëritura dhe pa push

**Prita:** Veprimi i përsëritur të mos krijojë kopje; aplikacioni të punojë pa push.

**Ndodhi realisht:** U shtua kufizimi unik për kërkesë, polling-u pa cache çdo 5 sekonda dhe toast deduplikues për ID të re gjatë sesionit. Leximi GET nuk fut rreshta. Aplikacioni nuk përdor push. Sjellja u kontrollua në kod dhe ndërtimi kaloi; nuk u provua kundrejt databazës.

## Çfarë mbetet për provë

Prova e kërkuar me koleg, dy llogari të ndara dhe databazën Neon nuk u krye gjatë këtij zbatimi. Duhet aplikuar migrimi dhe pastaj të provohen: pranimi me njoftim të palexuar; hapja e kërkesës së saktë dhe numri që ulet pas përgjigjes së serverit; si dhe rasti offline/rilidhja me dy lexime pasuese që nuk shtojnë rekord ose toast të dytë. Nëse ndonjëra dështon, shënohet këtu me rezultatin e vëzhguar. Prova në pajisje ose shfletues pa Web Push nuk kërkon leje, sepse push nuk u implementua.

## Ndihma nga AI

AI ndihmoi në shtimin e ruajtjes së statusit, njoftimeve brenda aplikacionit dhe raportit. Duhet të mund ta shpjegoj vetë si kufizimi unik parandalon kopjet dhe pse serveri verifikon pronësinë kur njoftimi shënohet i lexuar.
