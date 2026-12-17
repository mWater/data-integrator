# Formation

Trois séances pour apprendre à une équipe nationale à utiliser et à exploiter le
Data Integrator. Une personne peut les animer, en salle ou en ligne, ou chacun
peut les suivre seul. Elles existent aussi en [anglais](../Training.md) et en
[portugais](../pt/Training.md).

| Séance | Pour qui | Durée | Rôle nécessaire |
|---|---|---|---|
| [1. Utiliser les données](#séance-1-utiliser-les-données) | Analystes, planificateurs, équipes de suivi | 2 heures | Lecteur. Éditeur pour le dernier exercice |
| [2. Exploiter un déploiement](#séance-2-exploiter-un-déploiement) | L’équipe d’exploitation | 3 heures | Administrateur |
| [3. Ajouter et maintenir des intégrations](#séance-3-ajouter-et-maintenir-des-intégrations) | Les gestionnaires de données et l’équipe d’exploitation | 3 heures | Éditeur. Administrateur pour les identifiants |

Chaque séance a un objectif, un déroulé minuté et des exercices. Chaque exercice
se termine par une vérification, pour que chacun sache si cela a fonctionné.

Les liens vers les guides de l’administrateur et d’exploitation mènent à des
documents en anglais.

## Préparer

**Utilisez un déploiement de formation, pas celui qui sert au quotidien.** Les
participants feront des erreurs exprès, et un exercice supprime des données. Un
second petit serveur convient bien, ou une
[installation de développement](../Quickstart.md) sur un ordinateur.

Un ou deux jours avant, un administrateur du déploiement de formation fait ceci :

1. Définir la zone d’intérêt par défaut sur votre pays.
2. Depuis la Bibliothèque, installer `copernicus_spi3` et
   `geoboundaries_admin_boundaries`, et attendre que les deux aient réussi. Pour
   un grand pays, comptez quelques heures.
3. Activer les fonctionnalités d’IA, et vérifier qu’Explorer répond à une
   question. Sans elles, laissez de côté les exercices marqués *IA nécessaire*.
4. Importer l’intégration de formation et charger son premier fichier, comme
   dans l’[exercice 3.1](#exercice-31-importer-une-intégration-et-charger-un-fichier),
   pour que la séance 1 ait des points d’eau à regarder. La supprimer avant la
   séance 3.
5. Créer un compte pour chaque personne. Remettre les mots de passe en main
   propre.
6. Ouvrir un compte sur le réseau que le groupe utilisera.

La séance 3 utilise quatre fichiers. Téléchargez-les depuis
[le dossier de formation](../training/) :

| Fichier | Contenu |
|---|---|
| [training_water_points.integration.json](../training/training_water_points.integration.json) | Une petite intégration qui charge des points d’eau à partir d’un fichier CSV |
| [water-points-1-good.csv](../training/water-points-1-good.csv) | 30 points d’eau, tous corrects |
| [water-points-2-errors.csv](../training/water-points-2-errors.csv) | Les mêmes points avec deux erreurs |
| [water-points-3-wrong-columns.csv](../training/water-points-3-wrong-columns.csv) | Les mêmes points avec une colonne renommée |

Les points d’eau sont inventés. Les lieux sont à Madagascar, mais les exercices
fonctionnent dans n’importe quel pays. Les fichiers sont en anglais, comme les
noms de colonnes que les exercices citent.

## Séance 1. Utiliser les données

**Objectif.** Chaque personne sait trouver des données, juger si elles
répondent à une question, obtenir une réponse d’Explorer et la vérifier, et
reporter le résultat dans un tableur.

| Minutes | Sujet | Guide |
|---|---|---|
| 10 | Ce que fait la plateforme, et les termes qu’elle emploie | [Termes](User%20Guide.md#termes-utilisés-dans-ce-guide) |
| 10 | Se connecter, changer le mot de passe, choisir une langue | [Se connecter](User%20Guide.md#se-connecter) |
| 25 | Trouver des données et lire une carte. Exercice 1.1 | [Trouver des données](User%20Guide.md#trouver-des-données) |
| 20 | Juger une source. Exercice 1.2 | [Juger les données](User%20Guide.md#juger-si-les-données-répondent-à-votre-question) |
| 10 | Pause | |
| 25 | Demander et vérifier. Exercice 1.3 | [Explorer](User%20Guide.md#poser-une-question-dans-explorer) |
| 15 | Tableaux de bord et export. Exercices 1.4 et 1.5 | [Sortir des données](User%20Guide.md#sortir-des-données) |
| 5 | Questions, et qui contacter pour obtenir de l’aide | |

### Exercice 1.1. Trouver des données et lire une carte

1. Ouvrez **Données** et trouvez l’indice de sécheresse SPI-3.
2. Ouvrez sa carte, et trouvez la capitale de votre pays.
3. Cliquez sur la capitale, et notez la valeur.
4. Déplacez le curseur du temps sur le même mois un an plus tôt. Cliquez de
   nouveau.

**Vérification :** vous avez deux valeurs et deux dates. Les valeurs négatives
sont plus sèches que la normale pour la saison, et les valeurs positives plus
humides. Comparez avec votre voisin : de petites différences signifient que vous
avez cliqué sur des cellules différentes.

### Exercice 1.2. Juger une source

Sur la même page, trouvez les réponses :

1. Qui produit ces données ?
2. Quelle est la date de l’instantané le plus récent ?
3. Quelle est la taille d’une cellule ? Zoomez jusqu’à voir les carrés.
4. Avez-vous le droit de publier une carte faite à partir de ces données ? Que
   devez-vous écrire à côté ?
5. Pourriez-vous vous en servir pour décider lequel de deux villages voisins a
   besoin d’un forage ? Pourquoi ?

**Vérification :** le producteur est le Centre commun de recherche de la
Commission européenne, par l’intermédiaire de l’Observatoire mondial de la
sécheresse de Copernicus. La licence permet de publier la carte si vous citez la
source. Les cellules font environ 28 km de côté, donc la réponse à la dernière
question est non : deux villages voisins se trouvent en général dans la même
cellule.

### Exercice 1.3. Demander et vérifier

*IA nécessaire.*

1. Dans Explorer, demandez : « Quel était l’indice de sécheresse SPI-3 moyen
   dans mon pays pour chaque mois de l’année passée ? Montre un graphique. »
2. Notez le mois le plus sec et sa valeur.
3. Cliquez sur **SQL**. Quelle couche a-t-il lue ? Inutile de comprendre le
   reste.
4. Ouvrez la carte de la couche de sécheresse à ce mois-là. La plus grande partie
   du pays paraît-elle sèche ?
5. Posez une question complémentaire : « Quelle région était la plus sèche ce
   mois-là ? »

**Vérification :** la carte concorde avec le graphique. Sinon, demandez à
Explorer quelles dates et quelle zone il a utilisées.

**À discuter :** que pourrait-il arriver si vous copiiez la première réponse
dans un rapport sans l’étape 4 ?

### Exercice 1.4. Lire un tableau de bord et exporter des données

1. Ouvrez un tableau de bord, s’il y en a un. Cliquez sur **Sources**. De quand
   datent les données ?
2. Dans la réponse de l’exercice 1.3, cliquez sur **CSV**, et ouvrez le fichier
   dans votre tableur.

**Vérification :** la feuille a 12 lignes, ou à peu près, et les valeurs
correspondent au graphique.

### Exercice 1.5. Créer un tableau de bord

*IA et rôle d’éditeur nécessaires. L’animateur peut le montrer à l’écran.*

1. Cliquez sur **Tableaux de bord**, puis sur **Nouveau tableau de bord**.
2. Écrivez : « Un tableau de bord des points d’eau de formation : combien
   fonctionnent, par type et par commune, avec une carte. Permettre de choisir
   une commune. »
3. Vérifiez le total par rapport à la table **Training water points**.
4. Enregistrez-le. Demandez une modification avec **Modifier avec l’agent**, et
   enregistrez de nouveau.
5. Ouvrez **Historique** et restaurez la première version.

**Vérification :** le tableau de bord montre 30 points d’eau, dont 22
fonctionnent. L’historique liste trois versions, et la plus récente indique
qu’elle a été restaurée à partir de la première.

## Séance 2. Exploiter un déploiement

**Objectif.** Chaque personne sait gérer les utilisateurs, lire l’état d’un
déploiement, trouver pourquoi une exécution a échoué et restaurer une
sauvegarde.

| Minutes | Sujet | Guide |
|---|---|---|
| 15 | Les éléments d’un déploiement, et ce qu’une sauvegarde doit contenir | [How it works](../Administrator%20Guide.md#how-the-platform-works) |
| 15 | Les paramètres et le fichier de paramètres | [Configuration Manual](../Configuration%20Manual.md) |
| 25 | Utilisateurs et rôles. Exercice 2.1 | [Manage users](../Administrator%20Guide.md#manage-users) |
| 35 | Surveillance et échecs. Exercices 2.2 et 2.3 | [Monitor](../Administrator%20Guide.md#monitor-the-deployment) |
| 10 | Pause | |
| 55 | Sauvegarder et restaurer. Exercice 2.4 | [Restore](../Operating%20Procedures.md#restore) |
| 15 | Mise à niveau, sur le serveur de formation. Exercice 2.5 | [Upgrade](../Operating%20Procedures.md#upgrade) |
| 10 | Qui fait quoi chaque jour, et qui est appelé en cas de panne | [Procedures](../Operating%20Procedures.md) |

### Exercice 2.1. Quelqu’un arrive, oublie son mot de passe et part

1. Ajoutez un utilisateur `trainee@example.org` avec le rôle de lecteur. Copiez
   le mot de passe.
2. Dans une fenêtre de navigation privée, connectez-vous avec cet utilisateur.
   Y a-t-il un engrenage en haut de la page ? Trouvez-vous **Exécuter
   maintenant** sur une intégration ?
3. En tant qu’administrateur, passez le rôle à éditeur. Rechargez l’autre
   fenêtre. Qu’est-ce qui a changé ?
4. Cliquez sur **Réinitialiser le mot de passe**. Que se passe-t-il dans l’autre
   fenêtre ?
5. Connectez-vous avec le nouveau mot de passe, puis cliquez sur **Désactiver**
   dans la première fenêtre.
6. Cliquez sur **Supprimer**. Lisez le message avant de confirmer.

**Vérification :** le lecteur n’a ni engrenage ni **Exécuter maintenant**.
L’éditeur a **Exécuter maintenant**. La réinitialisation et la désactivation
mettent toutes deux fin à la session : au clic suivant, la personne doit se
reconnecter.

### Exercice 2.2. Vérifier le déploiement

1. Faites [la vérification quotidienne](../Operating%20Procedures.md#check-the-deployment-each-day),
   la liste sous les yeux.
2. Notez l’espace disque utilisé, la mémoire libre, et le nombre d’exécutions
   réussies au cours des dernières 24 heures.

**Vérification :** vous savez si le déploiement demande de l’attention, et
pourquoi.

### Exercice 2.3. Trouver pourquoi une exécution a échoué

1. Depuis la Bibliothèque, installez **Débit des cours d’eau**, et laissez
   **Lancer l’ingestion maintenant** coché. Ne définissez pas l’identifiant.
2. Attendez une minute, puis ouvrez la page d’accueil.
3. Trouvez le message qui explique l’échec.
4. Que feriez-vous pour le corriger ? Où obtiendriez-vous la valeur ?
5. Ouvrez le menu de l’intégration et cliquez sur **Mettre en pause**.
   Regardez de nouveau la page d’accueil.

**Vérification :** la page d’accueil affiche deux avertissements, *échec* et
*identifiants*. Le message indique « Secret cds_api_token is not set for this
integration ». Après la mise en pause, les deux avertissements disparaissent,
alors que rien n’a été corrigé.

**À discuter :** pourquoi est-il risqué de mettre une intégration en pause et de
l’oublier ?

### Exercice 2.4. Sauvegarder et restaurer

Il faut pour cela un serveur Ubuntu 24.04 libre pour le groupe. L’installation
prend du temps : lancez l’étape 2 avant la pause.

1. Créez le script de sauvegarde à partir de
   [Back up](../Operating%20Procedures.md#back-up) et exécutez-le. Quelles sont
   ses quatre parties ?
2. Sur le serveur libre, suivez
   [Restore on a new server](../Operating%20Procedures.md#on-a-new-server).
3. Faites les vérifications indiquées à la fin de cette procédure.

Sans serveur libre, utilisez le serveur de formation. Faites une sauvegarde,
supprimez une petite intégration, et suivez
[Restore on the same server](../Operating%20Procedures.md#on-the-same-server).

**Vérification :** l’intégration et ses données sont là, et vous pouvez vous
connecter avec le même mot de passe qu’avant.

**À discuter :** que perdriez-vous si la sauvegarde ne contenait pas le fichier
de paramètres ? Où votre organisation devrait-elle garder sa copie ?

### Exercice 2.5. Mettre à niveau

1. Ouvrez les notes de version de la version la plus récente. Modifie-t-elle la
   base de données ? Demande-t-elle `IMAGES=1` ?
2. Suivez [Upgrade](../Operating%20Procedures.md#upgrade) sur le serveur de
   formation. S’il a déjà la version la plus récente, réinstallez la même.

**Vérification :** le contrôle de santé affiche le nouveau build, et ne signale
aucun problème.

## Séance 3. Ajouter et maintenir des intégrations

**Objectif.** Chaque personne sait ajouter une intégration de chacune des trois
façons, charger un fichier, reconnaître des données signalées et en échec, et
revenir à une version antérieure.

| Minutes | Sujet | Guide |
|---|---|---|
| 15 | De quoi est faite une intégration : définition, code, sorties, contrôles | [How it works](../Administrator%20Guide.md#how-the-platform-works) |
| 40 | Les fichiers. Exercices 3.1 et 3.2 | [Uploaded files](../Administrator%20Guide.md#work-with-uploaded-files) |
| 25 | La Bibliothèque. Exercice 3.3 | [Add an integration](../Administrator%20Guide.md#add-an-integration) |
| 10 | Pause | |
| 60 | En concevoir une nouvelle. Exercice 3.4 | [Design](../Administrator%20Guide.md#design-a-new-one) |
| 15 | Modifier et supprimer. Exercice 3.5 | [Manage](../Administrator%20Guide.md#manage-an-integration) |
| 15 | Choisir les trois premières sources à connecter après la formation | |

### Exercice 3.1. Importer une intégration et charger un fichier

Si plusieurs personnes partagent un déploiement, faites les exercices 3.1, 3.2
et 3.5 ensemble ou l’un après l’autre : l’intégration ne peut être installée
qu’une fois.

1. Cliquez sur **Intégrations**, puis sur **Importer**, et choisissez
   `training_water_points.integration.json`.
2. Ouvrez l’onglet **Code**. Trouvez-vous les noms des colonnes qu’il attend ?
3. Cliquez sur **Exécuter maintenant**. Qu’est-ce qui s’affiche ?
4. Sous **Fichiers**, cliquez sur **Téléverser…** et choisissez
   `water-points-1-good.csv`.
5. Quand l’exécution est terminée, ouvrez l’onglet **Données**, puis la page de
   la table, et cliquez sur **Carte**.

**Vérification :** à l’étape 3, il est indiqué que l’intégration attend un
fichier. Après l’étape 4, l’exécution a réussi et a chargé 30 lignes.

### Exercice 3.2. Données signalées, données en échec, et retour en arrière

1. Cliquez sur **Remplacer…** et choisissez `water-points-2-errors.csv`.
2. Ouvrez l’onglet **Exécutions**. Quel est le statut ? Quelles sont les deux
   valeurs fausses ? Les lignes ont-elles été chargées ?
3. Cliquez sur **Remplacer…** et choisissez `water-points-3-wrong-columns.csv`.
   Quel est le statut maintenant ? Combien de lignes la table contient-elle ?
4. Ouvrez **Historique**. Quelle version est la version actuelle ?
5. Cliquez sur **Exécuter avec cette version** à côté de la version 1.

**Vérification :**

| Fichier | Statut | Message | Table ensuite |
|---|---|---|---|
| 2, avec erreurs | signalé | `users: 1 value outside 0 to 5000` et `type: 1 value not in the column's codes` | 30 lignes, avec les valeurs fausses |
| 3, mauvaises colonnes | échec | `The file is missing these columns: users` | Toujours les 30 lignes du fichier 2 |
| Retour au 1 | réussie | | 30 lignes correctes, et la version 1 est la version actuelle |

**À discuter :** dans votre organisation, qui devrait corriger une valeur
signalée : la personne qui a téléversé le fichier, ou celle qui voit
l’avertissement ?

### Exercice 3.3. Installer depuis la Bibliothèque

1. Trouvez dans la Bibliothèque une entrée utile pour votre travail, et cliquez
   sur **Afficher les détails**. Lisez sa source, sa licence et ses limites.
2. Demande-t-elle un identifiant ? Quel est son calendrier ?
3. Installez-la. Choisissez-en une petite, comme les prévisions SPI-3, si vous
   voulez la voir terminer aujourd’hui.
4. Ouvrez l’onglet **Définition** et modifiez le calendrier pour qu’elle démarre
   30 minutes plus tard. Ouvrez **Historique des versions**.

**Vérification :** l’historique affiche deux versions, avec votre compte à côté
de la plus récente.

### Exercice 3.4. Concevoir une intégration

*IA nécessaire.* Utilisez une source publique dont votre pays a besoin, ou
celle-ci : la pluviométrie mensuelle de trois villes, tirée du service de météo
historique Open-Meteo, qui ne demande pas de compte.

1. Avant de commencer, notez : l’adresse de la documentation de la source, ce
   que chaque ligne doit contenir, les unités, la fréquence à laquelle les
   données changent, et quelles valeurs seraient impossibles.
2. Cliquez sur **Intégrations**, puis sur **Nouvelle intégration**. Décrivez la
   source à l’aide de vos notes.
3. Répondez aux questions de l’agent, et attendez pendant qu’il teste.
4. Comparez trois valeurs avec le site web de la source.
5. Utilisez la [liste de contrôle](../Administrator%20Guide.md#design-a-new-one)
   (en anglais) avant de terminer.

**Vérification :** l’intégration a été exécutée, trois valeurs concordent, et
une personne qui n’était pas à la séance peut comprendre les données à partir de
leur seule description.

### Exercice 3.5. Modifier et supprimer

1. Ouvrez le menu de l’intégration de formation et cliquez sur **Exporter**.
   Ouvrez le fichier dans un éditeur de texte. Contient-il les données ?
2. Cliquez sur **Mettre en pause**, puis sur **Reprendre**. Qu’est-ce qui change
   sur la page ?
3. Cliquez sur **Supprimer**. Lisez le message. Qu’est-ce qui sera supprimé ?
4. Tapez l’identifiant et confirmez.
5. Importez le fichier que vous avez exporté. Que manque-t-il ?

**Vérification :** l’export contient la définition et le code, mais aucune ligne
et aucun fichier téléversé. Après l’import, l’intégration est revenue, mais
vide et en pause.

## Après la formation

Mettez-vous d’accord sur ces points avant que les participants partent :

- qui fait la vérification quotidienne, et qui la fait quand cette personne est
  absente
- qui peut approuver une nouvelle intégration, un tableau de bord public et un
  nouvel administrateur
- où se trouvent les sauvegardes, et la date du prochain exercice de
  restauration
- les trois premières sources à connecter, et qui s’occupera de chacune

Un mois plus tard, réunissez-vous une demi-heure. Regardez ensemble la page
d’accueil, et passez en revue une exécution qui a échoué.
