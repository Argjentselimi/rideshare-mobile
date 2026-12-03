# RideShare — Java 12

## Çfarë u zbatua

- Pranimi përdor ID-në e kërkesës në URL; serveri e validon si `BIGINT` pozitiv para se ta përdorë.
- Identiteti dhe leja merren nga sesioni. Veprimin mund ta bëjë vetëm shoferi i udhëtimit.
- Pranimi ndryshon kërkesën në pritje, krijon ose rifreskon njoftimin dhe ul vendet brenda së njëjtës transaksion. Rinisja e së njëjtës kërkesë nuk ul vendet përsëri.
- Udhëtimet kyçen para ndryshimit. Dy pranime konkurruese për vendin e fundit ekzekutohen njëri pas tjetrit; kërkesa e dytë nuk pranohet kur nuk ka vende.
- Migrimi shton kontrollin e databazës që vendet të mos jenë negative.

## Migrimi

Apliko `aplikacioni/schema-java12.sql` në të njëjtën databazë Neon, pasi të jenë aplikuar migrimet e Javës 10 dhe 11. Migrimi ndalet nëse ka tashmë rreshta me vende negative; kontrollo dhe korrigjo vetëm të dhëna prove para se ta ekzekutosh sërish.

## Provat

| Rasti | Pritet | Rezultati real |
|---|---|---|
| Pranim i vlefshëm, pastaj përsëritje e së njëjtës ID | Kërkesa pranohet një herë; vendet ulen vetëm një herë | Kodi e trajton; duhet provuar në databazën Neon të projektit |
| ID e pavlefshme, pa hyrje, udhëtar ose shofer tjetër | 400, 401 ose 403 dhe asnjë ndryshim në databazë | Përgjigjet janë të ndara në endpoint; duhet provuar me sesionet e testimit |
| Dy kërkesa të ndryshme për një vend | Vetëm një pranim dhe zero vende | Transaksioni dhe kyçja e udhëtimit e mbrojnë; prova paralele reale duhet kryer në Neon |

Nuk u regjistruan përgjigje të sajuara nga databaza: provat me llogari dhe dy sesione kërkojnë hyrje reale dhe të dhëna prove në Neon.

## Si ta provosh

1. Përdor udhëtim fiktiv me dy vende dhe një kërkesë në pritje. Pranoje, rilexo gjendjen dhe përsërite pranimin e së njëjtës ID. Shëno vendet para/pas dhe përgjigjet.
2. Dërgo kërkesë me ID të gabuar; pastaj provo endpoint-in me sesion udhëtari dhe pa hyrje. Rilexo databazën pas secilës.
3. Përdor udhëtim tjetër me një vend dhe dy kërkesa në pritje. Nis dy POST paralelisht nga sesioni i shoferit pronar. Rilexo databazën dhe shëno ID-të, përgjigjet dhe statuset.

## Ndihma nga AI

AI ndihmoi në validimin e ID-së, ruajtjen atomike të statusit/njoftimit/vendeve dhe raportin. Duhet të mund ta shpjegoj pse sesioni përcakton përdoruesin, pse vetëm pronari pranon dhe si kyçja/transaksioni parandalon konsumimin e dyfishtë të vendit.
