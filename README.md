# RideShare Mobile

Aplikacion Next.js për ndarjen e udhëtimeve drejt AAB. Përfshin listën dhe detajet e udhëtimit, hyrjen me GitHub, kërkesat për vende, përgjigjet e shoferit dhe njoftimet.

## Nisja lokale

```bash
cd aplikacioni
npm ci
npm test
npm run build
npm run dev
```

Pastaj hap [http://localhost:3000](http://localhost:3000).

Për ta nisur build-in e prodhimit lokalisht, përdor `npm run start` pas `npm run build`.

Vendos variablat e nevojshme në `aplikacioni/.env.local` për zhvillim lokal dhe në mjedisin e deployment-it për Vercel. Mos publiko vlerat private. Emrat e variablave janë `DATABASE_URL`, `NEXTAUTH_SECRET`, `GITHUB_ID` dhe `GITHUB_SECRET`.

## Testet dhe publikimi

Testet e vendimit të pranimit punojnë me të dhëna fiktive dhe nuk lidhen me databazën. GitHub Actions ekzekuton `npm test` dhe `npm run build` për ndryshimet në repository. Vercel publikon aplikacionin nga dosja `aplikacioni/`.

Demo: https://rideshare-mobile-phi.vercel.app/

## Struktura

```text
rideshare-mobile/
├── .github/workflows/kontrolli.yml
├── README.md
├── java-14.md
└── aplikacioni/
    ├── package.json
    ├── tests/
    │   └── pranim.test.mjs
    └── src/
        ├── app/
        ├── components/
        └── lib/
```

