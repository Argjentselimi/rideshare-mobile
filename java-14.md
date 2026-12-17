# RideShare — Java 14: Testimi dhe publikimi

## Çfarë u ndërtua

- U nxor vendimi i pranimit në funksionin e pastër `aplikacioni/src/lib/vlereso-pranimin.mjs`. `pranoKerkesen` e përdor këtë vendim para transaksionit; transaksioni SQL vazhdon të kontrollojë pronarin, statusin dhe vendet në mënyrë atomike.
- U shtuan tri teste automatike në `aplikacioni/tests/pranim.test.mjs`.
- U shtua skripti `npm test` dhe GitHub Actions në `.github/workflows/kontrolli.yml`. Workflow ekzekuton `npm ci`, testet dhe build-in nga `aplikacioni/` në çdo push dhe pull request.
- README tani dokumenton instalimin, testet, build-in, nisjen dhe variablat e mjedisit pa vlera sekrete.

## Prova 1 — Testet dhe build-i

Mjedisi lokal: Node.js v24.15.0, Next.js 15.5.29. Commit-i i kodit të testuar: `eb8d6f3`.

| Rasti | Gjendja dhe veprimi | Pritshmëria | Rezultati real | Niveli i provës |
|---|---|---|---|---|
| 1 · Pranimi i vlefshëm | Shoferi pronar, kërkesa në pritje, 1 vend | Vendimi lejon pranimin dhe numri bëhet 0 | Kaloi: vendimi jep `ndryshimiVendeve: -1`; transaksioni përdor këtë delta | Test unit me të dhëna fiktive; jo provë Neon |
| 2 · Vendi i fundit është zënë | Kërkesa në pritje, 0 vende | Konflikt `plot`; kërkesa nuk pranohet | Kaloi: vendimi kthen `plot` | Test unit me të dhëna fiktive; jo provë Neon |
| 3 · Shoferi tjetër nuk ka leje | Shoferi aktiv nuk përputhet me pronarin | Kërkesa refuzohet si `ndaluar` | Kaloi: vendimi kthen `ndaluar` | Test unit me të dhëna fiktive; jo provë me sesione reale |

Komanda `npm.cmd test`: 3 kaluan, 0 dështuan.

Kontrolli i regresionit u provua duke ndryshuar përkohësisht delta-n e vendit nga `-1` në `0`. Testi 1 dështoi me pritshmërinë `-1` dhe rezultatin `0`, siç pritej. Ndryshimi i gabuar u kthye; pastaj të tria testet kaluan.

Komanda `npm.cmd run build`: përfundoi me sukses. Next.js përpiloi aplikacionin, kontrolloi TypeScript-in dhe krijoi faqet prodhimore.

## Prova 2 — CI dhe versioni

Workflow-i është shtuar, por ekzekutimi në GitHub Actions duhet lexuar pas push-it. Kontrollo që `npm ci`, `npm test` dhe `npm run build` të kalojnë për commit-in e dorëzuar. SHA lokale pas commit-it: `eb8d6f3`.

## Prova 3 — Demonstrimi publik

- Demo: https://rideshare-mobile-phi.vercel.app/
- Commit-i i testuar lokalisht: `eb8d6f3`.
- Pajisja, shfletuesi dhe koha e provës së pranimit në Vercel: nuk u regjistruan.
- Dy sesione reale (udhëtar dhe shofer) me rilexim pas rifreskimit nuk u provuan. Testet e kësaj jave mbulojnë funksionin e vendimit me të dhëna fiktive, jo lidhjen me databazën e prodhimit.

## Prova 4 — README dhe nisja lokale

README në rrënjë dokumenton `npm ci`, `npm test`, `npm run build` dhe `npm run dev`. Pas build-it prodhimor, niset me `npm run start`. Variablat e nevojshme përmenden vetëm me emra; vlerat private nuk vendosen në Git.

## Kufizimet dhe hapi i ardhshëm

Testet nuk krijojnë të dhëna në Neon dhe nuk provojnë API-në me përdorues autentikë. Para se të shënohet rrjedha fund-më-fund si e kaluar, duhet provuar në Vercel me dy llogari prove dhe një udhëtim fiktiv: kërkesë, pranim, rifreskim në të dy sesionet, vendet `0`, kërkesa e dytë me përgjigje `409` dhe shoferi tjetër me `403`. Gjithashtu duhet konfirmuar në Vercel se është publikuar SHA e testuar.

## Përdorimi i AI

AI ndihmoi në nxjerrjen e vendimit të pranimit, testet, workflow-in dhe README-n. Testet u ekzekutuan lokalisht; gabimi i qëllimshëm me delta zero u kap dhe u rikthye. Nuk u paraqitën prova të databazës ose të Vercel-it si të kryera.
