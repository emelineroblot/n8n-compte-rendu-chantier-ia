# Les workflows

12 fichiers à importer dans n8n (*Créer un workflow*, menu *…*, *Import from File*). Avant l'import, remplacez les repères `VOTRE_ID_…` dans tous les fichiers (voir l'étape 4 du [README](../README.md#installation)).

Chaque workflow porte une note (post-it jaune) qui résume son fonctionnement. Le code des nœuds *Code* est commenté, en français.

## Le parcours d'une note

```
Telegram ─► 01 Réception ─┬─ photo ──────────► 01a Traiter une photo
                          ├─ note vocale ────► 02 Traiter une note ──► 03 Compte rendu
                          ├─ bouton chantier ► 02b Choix du chantier ─► 03 Compte rendu
                          └─ bouton Valider ─► 04 Valider ───────────► 03 Compte rendu (reprise)

03 Compte rendu ─► Lecture par l'IA ─► Règles d'écart ─► PDF (Gotenberg) ─► Envoi (e-mail)
05 Récapitulatif : chaque vendredi à 17 h ─► Envoi
```

## Rôle de chaque workflow

| Fichier | Déclencheur | Rôle | Accès à choisir |
|---|---|---|---|
| `00-installation.json` | à la main, une seule fois | Crée le dossier Drive, le Google Sheet (8 onglets, jeu d'exemple, réglages) et un dossier par chantier. Affiche les identifiants à reporter. | Google Drive, Google Sheets |
| `01-reception-telegram.json` | Telegram (messages et boutons) | **Liste blanche** (`CHAT_IDS_AUTORISES` dans le nœud « Aiguiller »), puis aiguillage : photo, note vocale, bouton de chantier, bouton « Valider ». Seul workflow à activer avec 05. | Telegram |
| `01a-photo.json` | appelé par 01 | Range la photo dans le dossier `_reception` du Drive, en attente d'une note. Le nombre de photos en attente est annoncé dans l'accusé de réception de la note (« 🎙️ Note reçue avec 3 photos »). | Google Drive |
| `02-note-vocale.json` | appelé par 01 | Accusé de réception, transcription par **Voxtral** avec la liste des noms propres, puis « quel chantier ? ». Chantier certain : 03. Sinon : boutons. | Telegram, Mistral, Google Drive, Google Sheets |
| `02b-choix-chantier.json` | appelé par 01 | Réponse aux boutons « quel chantier ? », puis 03 (sans nouvelle transcription). | Telegram, Google Sheets |
| `03-compte-rendu.json` | appelé par 02, 02b ou 04 | Lecture détaillée, écarts au planning, photos, PDF, archivage Drive, envoi au client ou mise en attente, alerte, écritures du tableur, message à l'artisan, bouton « Valider ». | Telegram, Google Drive, Google Sheets |
| `04-valider.json` | appelé par 01 | Bouton « Valider et envoyer » : reprend le compte rendu tel qu'il est dans le tableur (corrections comprises) et le renvoie à 03, sans nouvelle lecture par l'IA. | Telegram, Google Sheets |
| `05-recapitulatif.json` | chaque vendredi à 17 h | Récapitulatif de la semaine par chantier, par e-mail au conducteur de travaux. | Google Sheets |
| `lecture-ia.json` | sous-workflow | **La lecture par l'IA** : un schéma (le formulaire), des listes fermées (chantiers, lots), une citation par ligne, vérifiée en code. | Mistral |
| `regles-ecart.json` | sous-workflow | **Les règles d'écart**, en code, sans IA (voir [`regles-ecart/`](../regles-ecart)). | aucun |
| `envoi.json` | sous-workflow | Remplit un modèle de message et l'envoie par e-mail (SMTP) ou Telegram. Variable manquante ou adresse invalide : rien ne part. | SMTP, Telegram |
| `outil-ecrire.json` | sous-workflow | Écrit dans le Google Sheet (ajouts et mises à jour en un seul appel). | Google Sheets |

## Après l'import

1. **Les accès** : ouvrez chaque nœud marqué en rouge et choisissez l'accès demandé. Les nœuds *HTTP Request* « Lire le Sheet » utilisent l'accès Google Sheets ; « Télécharger les photos » l'accès Google Drive ; « Voxtral - transcrire » l'accès Mistral.
2. **Les sous-workflows** : dans chaque nœud *Execute Workflow*, choisissez le workflow dont le nom est affiché dans le champ. Par exemple, « Faire le compte rendu (03) » appelle `[CR chantier] 03 - Compte rendu`. Il y en a 15 en tout :

   | Workflow | Nœuds à relier |
   |---|---|
   | 01 | Traiter la photo (01a), Traiter la note (02), Choix du chantier (02b), Valider un compte rendu (04) |
   | 01a | Écrire dans le Sheet |
   | 02 | Consolider le chantier (Lecture par l'IA), Faire le compte rendu (03), Écrire dans le Sheet |
   | 02b | Faire le compte rendu (03) |
   | 03 | Consolider le détail (Lecture par l'IA), Appliquer les écarts (Règles d'écart), Envoyer au client et Alerter le conducteur (Envoi), Écrire (illisible) et Écrire dans le Sheet (Outil) |
   | 04 | Refaire et envoyer le compte rendu (03) |
   | 05 | Envoyer le récapitulatif (Envoi) |

3. **Le fuseau horaire** : les workflows sont réglés sur `Europe/Paris` (paramètres du workflow). Changez-le si besoin, surtout pour 05.
4. **L'activation** : activez seulement **01** (réception Telegram) et **05** (récapitulatif). Les autres sont des sous-workflows : ils tournent quand on les appelle. Le workflow 00 ne s'active pas : il se lance une fois à la main.

## Personnaliser

| Quoi | Où |
|---|---|
| Liste des comptes autorisés | 01, nœud « Aiguiller », `CHAT_IDS_AUTORISES` |
| En-tête du PDF, expéditeur, conducteur de travaux, seuils de retard | onglet **Réglages** du Google Sheet |
| Mise en page, couleurs et textes fixes du PDF | 03, nœud « Assembler la demande PDF », fonction `gabaritPdf` (voir [`modele-compte-rendu/`](../modele-compte-rendu)) |
| E-mail au client et alerte au conducteur | 03, nœuds « Préparer les envois » (client) et « Annonce » (alerte), champs `sujet` et `modele` |
| Formulaire rempli par l'IA, états parlés | `SCHEMA_DETAIL` et `ETATS_LOT`, recopiés dans plusieurs nœuds *Code* (02 à 05) : modifiez-les à l'identique, de préférence dans les fichiers JSON avant l'import |
| Règles d'écart | 03, nœud « Préparer les écarts », fonction `reglesEcart()` ; seuils dans l'onglet Réglages |
| Messages Telegram à l'artisan | 03, nœud « Annonce » ; 02, nœud « Préparer la note » |
| Modèle d'IA | Lecture par l'IA, nœud du modèle Mistral (`mistral-medium-latest`, température 0) |
