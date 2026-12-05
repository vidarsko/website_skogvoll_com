# Fonts

Lagret lokalt siden 2026-10-08, slik at det å laste en side ikke lenger sender besøkendes
IP-adresse til Google. Filene er latin- og latin-ext-delsettene Google Fonts serverer, kopiert én
gang og ikke endret. `css/fonts.css` deklarerer dem, og hver side lenker til den i stedet for
fonts.googleapis.com.

Inter (variabel, 400–800) brukes på alle sider. Charis SIL (400, 400 kursiv, 700) brukes i løpende tekst fra 2026-12-05, da siden fikk tavela.ses design; filene er kopiert fra tavela-repoet. Bebas Neue og Barlow Condensed (400, 600, 700) ble bare brukt på `ukturnering/`, som flyttet til underkappa.no 2026-10-29; filene er latt ligge. Alle er lisensiert under SIL Open Font License 1.1; lisensteksten ligger i `OFL-*.txt` her.

For å legge til en skrift eller vekt: hent Google Fonts-CSS-en for den med en moderne
nettleser-user-agent, last ned latin- og latin-ext-`.woff2`-filene den peker på, og legg til
tilsvarende `@font-face`-blokker i `css/fonts.css`. **Ikke lenk til fonts.googleapis.com igjen** —
personvernerklæringen sier at siden ikke gjør det.
