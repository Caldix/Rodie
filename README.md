# Rodie

Asistent pentru perimenopauză și menopauză: jurnal pe bifate, tipare, ciclu neregulat, tratamente, raport PDF pentru medic, exerciții ghidate și articole cu surse.

## Publicare pe GitHub Pages

1. Creează un repository public și încarcă toate fișierele din această arhivă direct în rădăcină (fără dosar).
2. Settings → Pages → Source: **Deploy from a branch** → `main`, `/ (root)` → Save.
3. După câteva minute aplicația e la `https://UTILIZATOR.github.io/REPOSITORY/`. Trimite acest link.

La o actualizare, încarcă peste fișierele vechi. Aplicația caută întâi versiunea nouă din rețea.

## Pentru cine o folosește

- **iPhone:** deschide linkul în Safari → Partajare → Adaugă pe ecranul principal. Fă asta înainte să începi jurnalul, pentru că aplicația instalată poate avea date separate de Safari.
- **Android:** Chrome → meniu → Instalează aplicația.
- Jurnalul rămâne pe dispozitiv. Nu există cont, server sau sincronizare. Setări → Datele mele → Salvează o copie.

## Important

Conținutul medical a fost redactat cu ajutorul AI, pe baza ghidurilor citate în aplicație, și **nu a fost revizuit de un medic**. Aplicația nu pune diagnostice și nu înlocuiește consultul.

## Fișiere

`index.html` pagina, `app.js` logica, `date.js` simptome, întrebări și articole, `raport.js` și `font.js` raportul PDF, `sw.js` funcționarea offline. Nu schimba id-urile simptomelor din `date.js`: jurnalele existente depind de ele.

Componente terțe: jsPDF 2.5.1 (MIT), Figtree, Yeseva One și Liberation Sans (SIL OFL 1.1).
