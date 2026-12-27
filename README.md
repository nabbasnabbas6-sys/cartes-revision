# Cartes de révision

Application web de cartes de révision (flashcards) basée sur la méthode Leitner. HTML, CSS et JavaScript, sans dépendance.

## Utilisation

Ouvrir `index.html` dans un navigateur. Il n'y a rien à installer.

- Une carte sue monte d'une boîte et revient plus tard : 2, 4, 8 puis 16 jours.
- Une carte ratée retourne en boîte 1 et revient le jour même.
- Au clavier, une fois la réponse affichée : `1` pour « À revoir », `2` pour « Je savais ».
- Les textes en arabe s'affichent de droite à gauche.

Les cartes sont enregistrées dans le navigateur (`localStorage`). « Exporter » et « Importer » servent à les sauvegarder ou à les transférer sur un autre appareil.

## Tests

Avec Node.js 22 ou plus récent :

```bash
node --test
```

## Fichiers

- `leitner.js` : règles de révision, sans lien avec l'interface
- `app.js` : interface et sauvegarde
- `test/` : tests des règles de révision
