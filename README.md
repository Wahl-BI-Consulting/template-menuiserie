# template-menuiserie

Site de démonstration : Boiserie du Vallon, menuiserie et ébénisterie à Sainte-Croix (entreprise fictive).
Réalisé par Wahl BI Consulting, https://wahl-bi-consulting.ch. En ligne sur https://menuiserie.wahl-bi-consulting.ch.

- `index.html`, `style.css` : page unique, sans bibliothèque ni requête externe.
- `bois.js` : tracé de rayons progressif (WebGL 2) et texture de bois calculée dans la masse ; repli en facettes.
- `meubles.js` : assemblage, bibliothèque (débit exact), pièce autour du meuble et ouvrages décrits pièce par pièce.
- `feuille.js` : feuille d'atelier (élévation, coupe et détail des queues, à l'écran et à l'échelle sur une page A4).
- `qr.js` : code QR de la feuille, qui rouvre le meuble par l'ancre `#meuble=…`.
- `app.js` : dessin de bibliothèque, cotes, demande de devis (rien n'est envoyé).
- `menu.js` : menu repliable, partagé par toutes les pages.
- `polices/` : Work Sans, licence OFL.

Aucune construction : ouvrir le dossier avec un serveur statique suffit.
