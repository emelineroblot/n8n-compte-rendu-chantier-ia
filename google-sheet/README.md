# Le tableur (Google Sheet)

Le Google Sheet « Comptes rendus de chantier » est la mémoire du système : vos chantiers, votre planning, vos réglages, et tout ce que produit chaque note. Il est créé par le workflow `00 - Installation`, avec un jeu d'exemple. Vous n'avez pas à le construire à la main.

## Les 8 onglets

### Ce que vous remplissez

**Réglages** (`cle`, `valeur`, `commentaire`) : une ligne par réglage.

| Clé | Rôle |
|---|---|
| `entreprise_nom`, `entreprise_artisan`, `entreprise_adresse`, `entreprise_telephone`, `entreprise_email` | En-tête du PDF et signature des e-mails |
| `expediteur` | Expéditeur des e-mails, celui de votre compte SMTP (`Votre entreprise <contact@votre-entreprise.fr>`) |
| `reply_to` | Adresse où arrivent les réponses des clients |
| `conducteur_email` | Destinataire des alertes et du récapitulatif du vendredi |
| `conducteur_chat_id` | Identifiant Telegram de la personne qui valide les comptes rendus « à valider » (vide : l'artisan qui a dicté) |
| `tolerance_retard_pts`, `seuil_grave_pts` | Seuils des règles de retard (10 et 25 points) : voir [`regles-ecart/`](../regles-ecart) |
| `fenetre_photos_min` | Les photos reçues dans les N minutes avant la note sont rattachées au compte rendu (30) |
| `url_gotenberg` | Adresse de Gotenberg vue depuis n8n (`http://gotenberg:3000`) |
| `dossier_racine_id`, `dossier_reception_id`, `jour_planning`, `chat_ids_autorises` | Pour mémoire (la liste blanche qui fait foi est dans le workflow 01) |

**Chantiers** : un chantier par ligne.

| Colonne | Contenu |
|---|---|
| `chantier_id` | Identifiant court et unique (`CH-01`) |
| `nom` | Nature des travaux, en titre du PDF (« Rénovation salle de bain et cuisine ») |
| `client_civilite`, `client_nom`, `client_societe` | Le client, tel qu'il est nommé dans le PDF et l'e-mail |
| `client_email` | Destinataire du compte rendu |
| `adresse`, `code_postal`, `ville` | Adresse du chantier |
| `alias` | Les autres mots qui désignent ce chantier, séparés par des virgules : rue, quartier, surnom (« Mouettes », « la boulangerie »). Ils aident l'IA à reconnaître le chantier et la transcription à bien écrire les noms. |
| `statut` | `en cours` : seuls ces chantiers sont proposés à l'IA. Mettez `terminé` à la fin du chantier. |
| `validation_requise` | `oui` : chaque compte rendu de ce chantier attend la validation, même sans écart |
| `dossier_drive_id` | Dossier Drive du chantier (PDF, photos, audios). Créez le dossier et collez son identifiant (la fin de son adresse) pour un nouveau chantier. |
| `cree_le` | Date de création |

**Lots** : le planning, un lot par ligne.

| Colonne | Contenu |
|---|---|
| `lot_id` | Identifiant unique (`LOT-01-02`) |
| `chantier_id` | Le chantier du lot |
| `ordre` | Ordre d'affichage |
| `lot` | Nom du lot, tel que vous le dites (« Électricité », « Charpente ») |
| `date_debut`, `date_fin` | Les dates du planning (`AAAA-MM-JJ`) : **indispensables pour repérer un retard** |
| `avancement`, `avancement_le` | Mis à jour à chaque compte rendu |

### Ce que le système remplit

| Onglet | Une ligne par… | Contenu |
|---|---|---|
| **Comptes rendus** | note | Statut (`envoyé`, `à valider`, `chantier à confirmer`, `illisible`…), transcription, formulaire rempli et citations, écarts, liens Drive de l'audio et du PDF, délai entre la note et l'envoi |
| **Avancements** | lot cité dans une note | Déclaré, prévu, écart en points, citation, état parlé, `estime` = `oui` pour une estimation |
| **Réserves** | réserve | Lot, description, gravité, citation, statut (`ouverte`, `levée`…) |
| **Photos** | photo reçue | Dossier Drive, légende, compte rendu de rattachement |
| **Alertes** | écart envoyé au conducteur | Règle, gravité, message |

**Pour corriger un compte rendu « à valider »** : avant de cliquer sur « Valider et envoyer », modifiez ses lignes (colonne `cr_id`) dans **Avancements** (colonne `declare`, en pourcentage) et **Réserves** (`description`, `gravite`, ou `statut` à `supprimée` pour retirer une réserve). Le PDF est refait avec ces valeurs.

## Le jeu d'exemple

[`exemple-chantiers.csv`](exemple-chantiers.csv) et [`exemple-lots.csv`](exemple-lots.csv) : les 3 chantiers fictifs de la vidéo (une salle de bain à Sète dans les temps, une extension à Montpellier en retard, une boulangerie avec une réserve bloquante), avec les dates de la démo. À l'installation, le workflow 00 recale ce planning sur le jour de l'installation : vous retrouvez les mêmes écarts que dans la vidéo.

Pour démarrer sur vos chantiers, supprimez les lignes d'exemple des onglets Chantiers et Lots, puis saisissez les vôtres.
