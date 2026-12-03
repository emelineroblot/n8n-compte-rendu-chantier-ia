# Compte rendu de chantier dicté, par IA, avec n8n

**Vous dictez sur place, le client reçoit son compte rendu en PDF.** Depuis le chantier, vous envoyez vos photos puis une note vocale sur Telegram. Le système transcrit la note, remplit un compte rendu (avancement par lot, réserves, prochaines étapes), le compare à votre planning, puis envoie le PDF au client par e-mail. **Quand ça coince, rien ne part au client sans votre clic.**

C'est le système présenté dans la vidéo YouTube de la chaîne [EMDIGITAL](https://www.youtube.com/@emdigitalfr). Dans la démo, le client a reçu son PDF 9 secondes après la note vocale.

Ce dépôt contient :

| Dossier | Contenu |
|---|---|
| [`workflows/`](workflows) | Les 12 workflows n8n à importer, et leur rôle |
| [`modele-compte-rendu/`](modele-compte-rendu) | Le formulaire que remplit l'IA, les états parlés (« bien avancé », « à moitié »…), le gabarit du PDF et un exemple |
| [`regles-ecart/`](regles-ecart) | Les 5 règles qui comparent la note au planning, et leurs seuils |
| [`google-sheet/`](google-sheet) | Les onglets et colonnes du tableur, et le jeu d'exemple |

## Comment ça marche

Pour chaque note, 4 étapes :

1. **La note arrive.** L'entreprise a son propre bot Telegram, réservé aux comptes de votre équipe : un autre compte reçoit un refus poli, et rien n'est traité. Les photos sont mises de côté. La note vocale emporte avec elle les photos reçues dans les 30 minutes précédentes. Elle est transcrite par Voxtral (Mistral), avec la liste des noms de vos clients, villes et chantiers en cours, pour que les noms propres soient bien écrits.
2. **La lecture par l'IA.** L'IA (Mistral) remplit un formulaire, chaque ligne avec la phrase dite :
   - **Quel chantier ?** Uniquement dans la liste des chantiers en cours. En cas de doute, le bot répond avec des boutons : vous choisissez. Jamais d'envoi au mauvais client.
   - **Le formulaire.** Avancement par lot, réserves avec leur gravité, prochaines étapes, remarques.
   - **Vos mots.** « Terminé », « presque terminé », « bien avancé », « à moitié », « commencé » : chaque expression devient un état du lot.
   - **Une ligne sans phrase retrouvée dans la note est écartée.** Le code vérifie chaque citation mot pour mot.
3. **Les écarts au planning.** Pour chaque lot, les dates de début et de fin donnent l'avancement prévu au jour de la visite. Cinq règles, sans IA, comparent le déclaré au prévu (voir [`regles-ecart/`](regles-ecart)). Un écart grave (retard important, date de fin dépassée, réserve bloquante) met le compte rendu **« à valider »** et alerte le conducteur de travaux.
4. **Le PDF et l'envoi.** Le PDF est fabriqué à votre en-tête, avec les photos, et archivé dans le dossier Drive du chantier. Il part par e-mail au client, et l'artisan reçoit la confirmation sur Telegram : « ✅ Compte rendu envoyé à M. et Mme Martin en 9 s ».

Et aussi :

- **La validation en un clic.** Un compte rendu « à valider » arrive sur Telegram avec un bouton **« Valider et envoyer au client »**. S'il faut corriger, vous corrigez les lignes de ce compte rendu dans le Google Sheet (onglets Avancements et Réserves), puis vous cliquez : le PDF est refait avec vos corrections et part au client.
- **Le récapitulatif du vendredi.** Chaque vendredi à 17 h, un e-mail au conducteur de travaux : par chantier, les comptes rendus de la semaine, les lots en retard, les réserves ouvertes, les alertes.

## Ce qu'il vous faut

- **n8n**, auto-hébergé ou n8n Cloud, dans une version récente (les workflows ont été testés sur n8n 2.48, en décembre 2026).
- **Gotenberg**, le service gratuit qui transforme la page HTML du compte rendu en PDF. Il tourne dans Docker, à côté de n8n (voir l'installation). Avec n8n Cloud, il vous faut un petit serveur pour l'héberger, accessible en HTTPS.
- **Un bot Telegram**, créé en 2 minutes avec [@BotFather](https://t.me/BotFather) : gardez le jeton qu'il vous donne.
- **Une clé d'API Mistral**, créée sur [La Plateforme de Mistral](https://console.mistral.ai). Elle sert à la transcription (Voxtral) et à la lecture.
- **Un compte Google** pour Google Sheets (le tableau de suivi) et Google Drive (les dossiers des chantiers).
- **Une adresse d'envoi en SMTP** pour les e-mails aux clients (celle de votre entreprise).
- **Un planning** : pour chaque chantier, les lots avec leur date de début et leur date de fin. Sans ces dates, le compte rendu part, mais aucun retard n'est repéré.

## Installation

1. **Lancez Gotenberg** à côté de n8n. Avec Docker Compose, ajoutez ce service au fichier de n8n :

   ```yaml
     gotenberg:
       image: gotenberg/gotenberg:8
       restart: unless-stopped
   ```

   Sur le même réseau Docker, n8n le joint à l'adresse `http://gotenberg:3000` (le réglage par défaut). Ne l'exposez pas sur Internet sans protection.

2. **Créez les accès dans n8n** (*Credentials*) : Telegram (jeton du bot), Mistral Cloud (clé d'API), Google Sheets et Google Drive (OAuth2), SMTP. Aucun identifiant n'est fourni dans les fichiers.

3. **Installez le tableau et les dossiers.** Importez d'abord [`workflows/00-installation.json`](workflows/00-installation.json) (*Créer un workflow*, menu *…*, *Import from File*), choisissez vos accès Google dans les nœuds marqués en rouge, puis lancez-le une fois avec *Execute workflow*. Il crée à la racine de votre Drive le dossier « Comptes rendus de chantier », le Google Sheet du même nom avec le jeu d'exemple, et un dossier par chantier. Son dernier nœud affiche 3 identifiants : `spreadsheet_id`, `dossier_racine_id` et `dossier_reception_id`.

4. **Reportez vos identifiants dans les fichiers**, avant de les importer. Dans un éditeur de texte, faites un *Rechercher / Remplacer* dans tous les fichiers de [`workflows/`](workflows) :

   | Repère | À remplacer par |
   |---|---|
   | `VOTRE_ID_TABLEUR` | le `spreadsheet_id` affiché par 00 |
   | `VOTRE_ID_DOSSIER_RECEPTION` | le `dossier_reception_id` affiché par 00 |
   | `VOTRE_ID_TELEGRAM` | votre identifiant Telegram (voir l'étape 7) |

5. **Importez les 11 autres workflows**, puis branchez-les :
   - Dans chaque nœud marqué en rouge, choisissez l'accès demandé (Telegram, Mistral, Google, SMTP).
   - Dans chaque nœud *Execute Workflow* (« Faire le compte rendu (03) », « Consolider le détail », « Écrire dans le Sheet »…), choisissez le sous-workflow indiqué dans la liste : le nom attendu est affiché dans le champ.
   - Le détail, workflow par workflow : [`workflows/README.md`](workflows/README.md).

6. **Remplissez vos réglages** dans l'onglet **Réglages** du Google Sheet : nom de l'entreprise et coordonnées pour l'en-tête du PDF, expéditeur des e-mails (celui de votre compte SMTP), e-mail du conducteur de travaux. Remplacez ensuite le jeu d'exemple (onglets Chantiers et Lots) par vos chantiers et votre planning : voir [`google-sheet/`](google-sheet).

7. **Ouvrez le bot à votre équipe (la liste blanche).**
   - Activez le workflow 01, puis écrivez n'importe quoi à votre bot depuis votre téléphone. Comme votre compte n'est pas encore autorisé, il vous répond par un refus qui **affiche votre identifiant Telegram** (un nombre).
   - Ajoutez cet identifiant à `CHAT_IDS_AUTORISES`, en tête du nœud **Aiguiller** du workflow 01 : `const CHAT_IDS_AUTORISES = ['123456789', '987654321'];`. Faites de même pour chaque membre de l'équipe.
   - Pour que les validations arrivent à votre conducteur de travaux plutôt qu'à l'artisan qui a dicté, mettez son identifiant dans le réglage `conducteur_chat_id`. Il doit lui aussi être dans la liste.

8. **Testez avant d'utiliser sur un vrai chantier.** Dans l'onglet Chantiers, mettez votre propre adresse à la place de `client01@example.com`. Envoyez une photo puis une note du type : « Chantier Martin à Sète. La plomberie c'est terminé, l'électricité est bien avancée, le carrelage on l'a commencé hier. » Vérifiez le PDF reçu, le dossier Drive et les lignes du tableur. Activez enfin le workflow 05.

## Combien ça coûte

- **L'IA** : environ 10 centimes par note, transcription et lecture comprises.
- **La messagerie** : Telegram est gratuit.
- **n8n et Gotenberg** : gratuits en auto-hébergement, sur un petit serveur, autour de 30 € par mois. Ou l'abonnement n8n Cloud, plus un hébergement pour Gotenberg.
- **Le temps** : 9 secondes entre la note vocale et le PDF reçu par le client, dans la démo (note dictée et 3 photos).

## RGPD et AI Act : ce que le système prévoit

- **La voix est une donnée personnelle.** Elle part chez Mistral, une IA française hébergée en Europe, uniquement pour être transcrite. Les photos, l'audio et les PDF sont rangés dans le dossier Drive du chantier.
- **Seuls les comptes de votre équipe sont acceptés.** Un autre compte reçoit un refus, et rien n'est traité.
- **Un retard ou une réserve grave n'est jamais annoncé au client sans relecture.** C'est la validation en un clic.
- **À faire de votre côté** : si vos chefs d'équipe dictent leurs notes, informez-les de ce qui est enregistré, dans quel but, et combien de temps vous gardez les audios. Fixez cette durée, et supprimez les audios au-delà.
- **Transparence** : dites à vos clients que le compte rendu est préparé avec l'aide d'une IA, à partir de votre note vocale, et relu quand c'est sensible. C'est dans l'esprit de l'AI Act.

> Je ne suis pas avocate. Faites valider votre dispositif par un juriste ou votre DPO si vous avez un doute.

## Limites connues

- **L'IA peut se tromper**, surtout sur un mot mal transcrit. Sur le jeu d'essai de la démo, 19 critères sur 22 étaient justes. Une erreur venait de la transcription : « quatre-vingt-cinq » entendu « 25 % ». Elle a fait apparaître un faux retard grave, que la validation a capté avant le client. C'est pour ça que les écarts graves ne partent jamais seuls.
- **Les noms propres** sont le premier piège de la transcription : « Sète » a été entendu « à 7 » tant que la liste des noms n'était pas envoyée avec l'audio. Mettez dans la colonne `alias` de chaque chantier les mots qu'on dit pour le désigner (rue, quartier, surnom).
- **Le planning daté par lot est indispensable** : sans dates, aucun retard n'est repéré.
- **Trois chantiers au plus** sont proposés en boutons quand l'IA hésite (limite du nœud Telegram).
- **Une note dictée moins de 5 secondes après la dernière photo** peut ne pas la rattacher : laissez quelques secondes entre les photos et la note.
- **Un compte rendu déjà envoyé** ne se corrige pas depuis Telegram : la validation ne concerne que les comptes rendus « à valider ».

## Aller plus loin

Pour mes clients, je livre ce système avec une interface au nom de l'entreprise : chaque chantier face à son planning, et chaque compte rendu avec les boutons pour valider ou corriger, sans passer par le tableur.

Vous voulez savoir ce que ça donnerait sur vos chantiers ? Je propose un **diagnostic gratuit de 30 minutes** : [prendre rendez-vous](https://tidycal.com/emelineroblot/30-minute-meeting?utm_source=github&utm_medium=readme&utm_campaign=ia-compte-rendu-chantier).

## Licence

[MIT](LICENSE) : vous pouvez utiliser, modifier et redistribuer ces workflows, y compris pour vos clients.
