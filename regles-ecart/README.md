# Les règles d'écart au planning

**L'IA ne juge pas votre chantier : elle lit. Ce sont vos règles qui comparent au planning.** Les règles tournent en code, dans le sous-workflow `Règles d'écart`, sans IA : à note égale et planning égal, le résultat est toujours le même.

Fichier : [`regles.json`](regles.json), les règles telles qu'elles sont passées au sous-workflow (seuils de la démo : 10 et 25 points).

## Le prévu

Pour chaque lot, le planning donne une date de début et une date de fin (onglet **Lots** du tableur). Au jour de la visite, l'avancement prévu se calcule en ligne droite :

- avant la date de début : 0 % ;
- après la date de fin : 100 % ;
- entre les deux : la part du temps écoulé. Un lot du 1er au 11 du mois, visité le 6, devrait être à 50 %.

C'est la date de la visite qui compte : celle dite dans la note, sinon le jour de la note.

## Les 5 règles

| Règle | Se déclenche quand… | Gravité | Effet |
|---|---|---|---|
| **Retard** | le déclaré est en dessous du prévu de plus de **10 points** (`tolerance_retard_pts`) | à surveiller | alerte au conducteur, le PDF part |
| **Retard grave** | le déclaré est en dessous du prévu de plus de **25 points** (`seuil_grave_pts`) | grave | alerte, **le compte rendu attend la validation** |
| **Date de fin dépassée** | la date de fin du lot est passée et le lot n'est pas terminé | grave | alerte, **validation**. Remplace le retard sur ce lot (inutile de signaler deux fois) |
| **Réserve bloquante** | une réserve est jugée « bloquante » | grave | alerte, **validation** |
| **Avancement en baisse** | le déclaré est plus bas que celui du compte rendu précédent pour ce lot | à vérifier | signalé dans le tableur, pas d'alerte |

Exemple de la vidéo : sur l'extension des Lefèvre, la charpente est dite « commencée » alors qu'au jour de la visite elle devrait être à moitié faite. L'écart dépasse 25 points : retard grave, le compte rendu passe « à valider », le conducteur reçoit l'alerte, et rien ne part au client avant le clic.

Un chantier peut aussi demander une validation systématique, sans écart : mettez `oui` dans sa colonne `validation_requise` (onglet Chantiers).

## La règle de preuve

Avant même les règles d'écart, la lecture par l'IA applique une règle simple : **une réserve dont on ne retrouve pas la phrase dans la note est écartée.** Pareil pour un avancement ou pour le chantier. Ce qui n'a pas été dit ne peut pas déclencher d'alerte, ni partir chez le client.

## Régler les seuils

Les deux seuils sont dans l'onglet **Réglages** du tableur : `tolerance_retard_pts` (10) et `seuil_grave_pts` (25). Ils s'appliquent à la note suivante, sans toucher aux workflows.

Pour ajouter ou modifier une règle, le sous-workflow `Règles d'écart` connaît 5 types : `seuil_min`, `seuil_max` (avec tolérance et paliers de gravité), `date_depassee`, `baisse` et `valeur_interdite`. Les règles se décrivent dans la fonction `reglesEcart()`, dans le nœud « Préparer les écarts » du workflow 03. Chaque règle porte un message lisible, par exemple `{{libelle}} : {{declare_texte}} déclaré pour {{attendu}} % prévu ({{ecart}} points de retard)`.
