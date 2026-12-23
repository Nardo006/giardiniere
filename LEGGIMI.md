# Il tuo giardiniere: due app collegate

Nella cartella ci sono:

- `cliente/`: l'app per i clienti (icona verde). Si apre da `.../cliente/installa.html`.
- `titolare/`: l'app per il titolare (icona arancione). Si apre da `.../titolare/installa.html`.
- `comune/`: grafica e codice usati da tutte e due le app. **Senza questa cartella le app non si aprono**: caricala sempre insieme alle altre.
- `firebase-config.js`: il collegamento tra le due app. Va compilato, vedi la parte A.
- `firestore.rules`: le regole di sicurezza da incollare su Firebase.
- `index.html`: una pagina con i due link d'installazione.

## A. Crea l'archivio condiviso su Firebase (gratis, una volta sola)

1. Vai su https://console.firebase.google.com ed entra con un account Google.
2. Tocca **Crea un progetto**, chiamalo per esempio `giardiniere`. Google Analytics non serve.
3. Nel menu a sinistra apri **Build → Authentication → Inizia**. In **Metodo di accesso** attiva **Email/password**: solo la prima voce, non il "link via email".
4. Sempre in Authentication, nella scheda **Utenti**, tocca **Aggiungi utente**. Scrivi la tua email e una password: è l'account del titolare.
5. Apri **Build → Firestore Database → Crea database**. Scegli la località `eur3 (europe-west)` e poi **Avvia in modalità di produzione**.
6. In Firestore apri la scheda **Regole**. Cancella tutto e incolla il contenuto del file `firestore.rules`. Sostituisci `TUA-EMAIL@gmail.com` con la tua email, tutta in minuscolo, poi tocca **Pubblica**.
7. Torna alla pagina principale del progetto, cioè l'icona a ingranaggio → **Impostazioni progetto**. In basso, in **Le tue app**, tocca l'icona **</>** (Web). Dai un nome, per esempio `giardiniere`, e tocca **Registra app**. NON attivare Firebase Hosting.
8. Firebase ti mostra un blocco `const firebaseConfig = { apiKey: ..., ... }`. Copia i valori dentro il file `firebase-config.js`, al posto di quelli esistenti. In `EMAIL_TITOLARE` scrivi la stessa email del punto 4.
9. In **Authentication → Impostazioni → Domini autorizzati** tocca **Aggiungi dominio** e scrivi `TUONOME.github.io`.

Questi codici di `firebase-config.js` si possono pubblicare: non sono segreti. La protezione la fanno le regole del punto 6.

## B. Pubblica su GitHub

1. Crea un repository **pubblico** chiamato `giardiniere`.
2. **Add file → Upload files**. Trascina tutto il contenuto della cartella, comprese le cartelle `cliente`, `titolare` e `comune`, poi **Commit changes**.
3. Vai su **Settings → Pages → Deploy from a branch → main → / (root) → Save**.
4. Dopo 1–2 minuti l'app è online:
   - pagina iniziale: `https://TUONOME.github.io/giardiniere/`
   - clienti: `https://TUONOME.github.io/giardiniere/cliente/installa.html`
   - titolare: `https://TUONOME.github.io/giardiniere/titolare/installa.html`

## Come funziona

- Il cliente si registra con nome e telefono, e può entrare con gli stessi dati da qualsiasi telefono.
- La richiesta del cliente arriva subito nell'app del titolare, in Richieste.
- Il titolare conferma, sposta, modifica o annulla, e il cliente lo vede subito in "I miei lavori".
- Il cliente vede gli orari già occupati, ma non i dati degli altri clienti.
- Per entrare nell'app del titolare servono la tua email e la tua password.

- Il cliente può fare domande e mandare foto da **Messaggi**; il titolare risponde dalla stessa voce del menu.
- Nel **Calendario** il titolare vede la settimana o il mese. In **Oggi** trova i lavori della giornata, il percorso su Google Maps e la lista per il furgone.
- In **Altro → I miei contatti** il titolare scrive nome e telefono: i clienti vedono così i pulsanti Chiama e WhatsApp.

## Dove cambiare le cose

- Servizi, prezzi e durate: all'inizio di `comune/app.js`, nella lista `SERVIZI`.
- Colori: all'inizio di `comune/stile.css`.

## Da sapere

- La chat funziona solo se le regole di `firestore.rules` di questa cartella sono pubblicate su Firebase (parte A, punto 6).

- Gli avvisi compaiono quando l'app è aperta, o rimasta aperta in sottofondo. Le notifiche push ad app chiusa richiedono il piano a pagamento di Firebase.
- Le foto vengono salvate rimpicciolite, fino a 6 per richiesta.
- Per aggiornare l'app, ricarica i file e cambia `cliente-v4` / `titolare-v4` in `sw.js` (es. `v5`).
- Entrare con solo nome e telefono è comodo, ma chi conosce entrambi i dati può vedere le prenotazioni di quel cliente.
