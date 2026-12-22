# Ciné journal — règles de direction artistique et de développement

Ce document est à lire avant toute modification du Ciné Wrapped, du journal et du studio Instagram. Il consigne les préférences validées par la propriétaire du projet.

## À ne pas faire

- Pas de dashboard dans un dashboard : éviter les cartes imbriquées, les fonds de cartes, les contours répétés et les cadres décoratifs.
- Pas de gros boutons blancs rectangulaires sur la couverture, ni d'emoji comme icône d'interface. Utiliser des icônes SVG simples et des commandes discrètes.
- Ne pas centrer systématiquement tous les éléments. Construire une grille éditoriale cohérente, varier les alignements, gérer les espaces volontairement.
- Ne pas reproduire la même structure sur toutes les stories (titre en haut, chiffre au milieu, quatre affiches en bas).
- Pas de motifs arbitraires, de collages artificiels, de dégradés gratuits ou de photos générées. Les vraies affiches et les souvenirs personnels sont prioritaires.
- Ne pas colorer tous les chiffres ou les titres en vert. Blanc, blanc cassé et gris pour le texte; vert réservé aux étoiles et accents de données; orange et bleu ponctuels.
- Pas de puces décoratives, de séparateurs « · » répétés, de jargon de reporting, de sources ou de commentaires sur les données manquantes dans un export Instagram. Ne pas répéter le même chiffre sous trois libellés.
- Ne pas inventer de notes, de dates, d'affiches ou de statistiques. Distinguer « mon année au cinéma » (séances en salle) de « mon année en films » (tous supports).
- Ne pas écraser les versions ou fonctionnalités existantes lors d'un test artistique. Garder les modes alternatifs.
- Ne pas modifier le fichier de données pour changer uniquement la présentation. Les préférences d'affiche sont locales à l'éditeur.
- Ne jamais publier les photos importées sur GitHub sans autorisation explicite.
- Ne pas annoncer une publication réussie si le workflow est en attente. Tester les exports réels sur mobile; un build réussi ne prouve pas la qualité du rendu.

## À privilégier

Journal personnel à la première personne, français naturel, titres en minuscules. Conserver « mon busiest month », « in the mood for love » et « that’s a wrap ». Palette Letterboxd (#14181c, #f5f4f0, #00e054, #40bcf4, #ff8000). Références : Letterboxd, Spotify Wrapped pour la narration et le motion, magazines éditoriaux, pellicule argentique et vrais souvenirs. Pas de copie de code non licencié.

Layouts CSS Grid/Flexbox isolés du site global. Contrôles hors de la zone exportée. Mouvement via Motion, respecter prefers-reduced-motion. Export PNG 1080 × 1920 identique à la composition finale; garder les marges de sécurité Instagram et éviter les superpositions involontaires. Les effets photo et les ombres doivent être rasterisés ou testés dans le fichier téléchargé, pas simplement visibles dans le navigateur. Les réglages de taille, position, flou et affiches restent modifiables.

## Contrôle avant mise en production

Vérifier la couverture à 320/375/390 px et sur bureau, aucun débordement horizontal global. Tester les stories avec et sans photo, avec affiche originale et variante, note ou absence de note, texte long, flou à 0 et maximum, ombre désactivée et active, exports réels et navigation tactile. Vérifier la lisibilité et la composition des PNG hors du lecteur. Contrôler que les anciennes vues et statistiques n'ont pas régressé.

## Données Letterboxd dans les stories

Les notes réelles (jamais une note moyenne du public), le nom de la réalisation et le commentaire diary ont des interrupteurs indépendants. Par défaut, note visible si disponible, réalisation et commentaire masqués. Les commentaires publics importés sont conservés sans réécriture; un extrait éditable sert à la story et le texte intégral reste consultable. Ne pas injecter de texte de commentaire dans le HTML brut. Le mode « Un film » utilise le même éditeur CSS que « Mon journal ». Ne jamais confondre un commentaire personnel avec une légende inventée.
