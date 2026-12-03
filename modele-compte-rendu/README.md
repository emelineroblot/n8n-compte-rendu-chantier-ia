# Le modèle de compte rendu

Ce que l'IA remplit à partir de la note, comment vos mots deviennent un avancement, et le PDF que reçoit le client.

| Fichier | Contenu |
|---|---|
| [`schema.json`](schema.json) | Le formulaire donné à l'IA : le chantier, puis le détail du compte rendu |
| [`etats-parles.json`](etats-parles.json) | Les états parlés et leur estimation en pourcentage |
| [`gabarit-pdf.js`](gabarit-pdf.js) | Le gabarit HTML du PDF (le même que dans le nœud « Assembler la demande PDF » du workflow 03) |
| [`exemple-compte-rendu.pdf`](exemple-compte-rendu.pdf) | Le PDF de la note de la vidéo, rendu par Gotenberg (données fictives) |
| [`exemple-compte-rendu.html`](exemple-compte-rendu.html) | La même page en HTML, sans les photos, à ouvrir dans un navigateur pour essayer vos couleurs |

## Le formulaire

L'IA lit la note en deux temps.

**1. Quel chantier ?** Elle choisit uniquement dans la liste des chantiers en cours (client, ville, société, alias) et recopie la phrase qui le prouve. Le code vérifie que cette phrase contient bien un indice propre à ce chantier. Sinon, le bot demande lequel avec des boutons.

**2. Le détail**, dans la liste des lots du chantier :

| Champ | Contenu |
|---|---|
| `date_visite` | La date, seulement si elle est dite ; sinon, le jour de la note |
| `avancements` | Pour chaque lot cité : l'**état** dit avec vos mots, ou le **pourcentage** s'il est dit en chiffres |
| `reserves` | Défauts et problèmes signalés : le lot concerné, une description courte pour le client, la **gravité** |
| `prochaines_etapes` | Les actions annoncées, avec leur échéance telle que dite (« jeudi », « avant vendredi ») |
| `remarques` | Toute autre information utile au client |

**Chaque ligne porte sa citation** : la phrase exacte de la note d'où elle vient. Le code la cherche mot pour mot dans la transcription (avec une petite tolérance d'orthographe pour les noms propres). Une ligne dont on ne retrouve pas la phrase est écartée, jamais devinée. Un pourcentage doit figurer dans sa phrase, en chiffres ou en lettres.

Si la transcription est vide, ou si presque rien de vérifiable n'en ressort, la note est jugée illisible : le bot demande de la redicter, et rien ne part au client.

## Les états parlés

Sur un chantier, on dit « c'est bien avancé » plutôt que « 75 % ». Chaque expression devient un état du lot, puis une estimation, qui sert à la comparaison avec le planning :

| État | Quand l'artisan dit… | Estimation |
|---|---|---|
| pas commencé | rien n'est fait, ou démarrage annoncé pour plus tard | 0 % |
| commencé | travaux démarrés, « en cours », « on a attaqué » | 25 % |
| à moitié | environ la moitié est faite | 50 % |
| bien avancé | la plus grande partie est faite, il reste une partie (finitions, appareillage, une pièce…) | 75 % |
| presque terminé | il ne reste presque rien, « quasiment fini », « on finit demain » | 90 % |
| terminé | fini, terminé, bouclé, posé, raccordé et essayé | 100 % |

**Un pourcentage dit prime toujours sur l'état.** Dans le PDF, un avancement estimé s'affiche avec ses mots (« Bien avancé »), un pourcentage dit s'affiche en chiffres (« 60 % »). Dans le tableur, la colonne `estime` de l'onglet Avancements vaut `oui` pour une estimation.

Pour changer les mots ou les estimations : `ETATS_LOT` est recopié dans plusieurs nœuds *Code* (workflows 02 à 05). Le plus simple est de le modifier dans les fichiers JSON avant l'import, avec un *Rechercher / Remplacer* sur tous les fichiers.

## La gravité des réserves

| Gravité | Quand |
|---|---|
| mineure | « petite réserve », « rien de grave », défaut ponctuel à reprendre sans conséquence sur la suite |
| majeure | malfaçon sérieuse à traiter rapidement, sans arrêter le chantier |
| bloquante | « on ne peut pas continuer », non-conformité qui empêche la suite : **écart grave, validation avant envoi** |
| à préciser | la note ne permet pas de juger : la réserve est gardée, à qualifier |

## Le PDF

Le nœud « Assembler la demande PDF » du workflow 03 remplit le gabarit avec le compte rendu et les photos (intégrées dans la page), puis le nœud « Fabriquer le PDF » l'envoie à **Gotenberg**, qui le convertit en PDF avec Chromium. Le PDF est archivé dans le dossier Drive du chantier et part en pièce jointe au client.

Pour le mettre à vos couleurs, modifiez la fonction `gabaritPdf` dans le nœud « Assembler la demande PDF » :

- **les couleurs** : variables CSS en tête du style, `--accent` en premier (bandeau, titres, barres d'avancement) ;
- **les textes fixes** : titre, phrase de bas de page (« Compte rendu établi à partir de la note vocale… ») ;
- **l'en-tête** : il vient des réglages `entreprise_*` du Google Sheet. Pour ajouter un logo, mettez une balise `<img>` avec l'adresse publique de votre logo, ou une image en base64.

Pour essayer vos changements sans dicter de note : ouvrez `exemple-compte-rendu.html` dans un navigateur, modifiez le style, puis reportez-le dans le gabarit.

Un compte rendu corrigé après envoi porte la mention « Version 2 : annule et remplace la version précédente ».

## L'exemple

[`exemple-compte-rendu.pdf`](exemple-compte-rendu.pdf) est le compte rendu de la note dictée dans la vidéo, sans aucun pourcentage :

> Chantier Martin à Sète. Bon, la plomberie c'est terminé, l'essai en pression est bon. L'électricité est bien avancée, il reste l'appareillage et le tableau. Le carrelage de la salle de bain, on l'a commencé hier. Petit souci : deux carreaux fêlés au pied de la douche, je les change jeudi. La suite : on finit le carrelage jeudi, et le peintre arrive lundi.

Le client, le chantier et l'entreprise sont fictifs. Les photos viennent de Pixabay (licence Pixabay).
