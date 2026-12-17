# Guide de l’utilisateur

Ce guide s’adresse aux personnes qui utilisent les données : analystes,
planificateurs et équipes de suivi. Il explique comment trouver des données, les
afficher sur une carte, juger si elles répondent à votre question, poser des
questions en langage courant, utiliser les tableaux de bord et sortir les
données vers un tableur ou un rapport.

Il vous faut un navigateur web et un compte. C’est votre administrateur qui crée
le compte. La mise en place et l’exploitation de la plateforme sont décrites
dans l’[Administrator Guide](../Administrator%20Guide.md) (en anglais). Ce
guide existe aussi en [anglais](../User%20Guide.md) et en
[portugais](../pt/User%20Guide.md).

- [Termes utilisés dans ce guide](#termes-utilisés-dans-ce-guide)
- [Se connecter](#se-connecter)
- [La page d’accueil](#la-page-daccueil)
- [Trouver des données](#trouver-des-données)
- [Consulter une table](#consulter-une-table)
- [Consulter une couche cartographique](#consulter-une-couche-cartographique)
- [Juger si les données répondent à votre question](#juger-si-les-données-répondent-à-votre-question)
- [Poser une question dans Explorer](#poser-une-question-dans-explorer)
- [Utiliser un tableau de bord](#utiliser-un-tableau-de-bord)
- [Sortir des données](#sortir-des-données)
- [Ce que votre rôle permet](#ce-que-votre-rôle-permet)
- [Quand quelque chose ne fonctionne pas](#quand-quelque-chose-ne-fonctionne-pas)

## Termes utilisés dans ce guide

| Terme | Signification |
|---|---|
| Intégration | Un petit programme qui récupère les données d’une source et les tient à jour |
| Exécution | Une fois où une intégration a récupéré des données, ou a essayé |
| Table | Des données en lignes et en colonnes, par exemple une liste de points d’eau |
| Couche raster | Une carte faite de petits carrés qui ont chacun une valeur, par exemple la pluviométrie |
| Instantané | Une date d’une couche raster. Une couche mensuelle a un instantané par mois |
| Zone d’intérêt | La zone pour laquelle les données sont chargées, en général votre pays |
| Tableau de bord | Une page enregistrée de graphiques, de tableaux et de cartes |

Ces termes sont aussi expliqués dans la plateforme : sur la page d’accueil,
cliquez sur **Fonctionnement**.

## Se connecter

1. Ouvrez l’adresse que votre administrateur vous a donnée.
2. Saisissez votre adresse e-mail et votre mot de passe, puis cliquez sur
   **Se connecter**.
3. La première fois, changez le mot de passe qui vous a été remis. Ouvrez le
   menu sous votre adresse e-mail en haut à droite, cliquez sur **Paramètres**
   et allez dans **Mot de passe**. Utilisez au moins 8 caractères.

Vous restez connecté pendant 30 jours sur ce navigateur. Sur un ordinateur
partagé, cliquez sur **Se déconnecter** dans le même menu quand vous avez
terminé.

Après dix mots de passe erronés de suite, le compte est bloqué pendant 15
minutes. Si vous avez oublié votre mot de passe, demandez à un administrateur de
le réinitialiser.

Pour changer de langue, cliquez sur le globe en haut de la page. L’anglais, le
français, le portugais, l’espagnol, le malgache et le kiswahili sont
disponibles, sauf si votre administrateur en propose moins. Pour passer des
couleurs claires aux couleurs sombres, allez dans **Paramètres**, puis
**Apparence**.

## La page d’accueil

![La page d’accueil, avec trois cartes, trois avertissements et deux listes](../images/fr/home.png)

La page d’accueil présente trois éléments :

- **Des cartes** qui mènent à Explorer, aux tableaux de bord et aux données.
- **Des avertissements** sur les intégrations qui demandent de l’attention.
  Lisez-les avant d’utiliser les données qu’ils citent. *échec* signifie que la
  dernière exécution n’a pas fonctionné, et les données peuvent donc être
  anciennes. *signalé* signifie que les données ont été chargées, mais que
  certaines valeurs semblent fausses. *en retard* signifie qu’aucune mise à jour
  n’a fonctionné depuis plus longtemps que prévu.
- **Vos données**, avec la date de la dernière mise à jour de chaque source.

Les avertissements s’adressent aux personnes qui gèrent les intégrations. Ce
n’est pas à vous de les corriger.

## Trouver des données

Cliquez sur **Données** en haut de la page.

![La page Données, avec une zone de recherche et une liste de sources](../images/fr/data.png)

Tapez dans la zone de recherche, ou cliquez sur **Tables** ou sur **Couches
raster** pour n’afficher qu’un type de données. Chaque entrée indique ce que
sont les données, leur volume et la date de leur dernier chargement. Cliquez
sur **Ouvrir la table** ou **Afficher la carte** pour l’ouvrir.

## Consulter une table

La page d’une table affiche les lignes les plus récentes. Si la table contient
des emplacements, cliquez sur **Carte** pour les voir sur une carte, et sur
**Données** pour revenir aux lignes.

![Des points d’eau d’une table affichés sur une carte](../images/fr/table-map.png)

Cette page est un aperçu, pas la table entière. Elle n’a pas de bouton de
téléchargement. Pour obtenir les lignes dont vous avez besoin, voir
[Sortir des données](#sortir-des-données).

## Consulter une couche cartographique

![Une couche d’indice de sécheresse, avec ses commandes à gauche](../images/fr/layer.png)

Les commandes se trouvent à gauche :

- **Temps** : déplacez le curseur pour choisir une date. La ligne en dessous
  indique quel instantané vous regardez et combien il y en a.
- **Légende** : la signification des couleurs, de la plus petite valeur à la
  plus grande.
- **Opacité** : déplacez le curseur vers la gauche pour mieux voir la carte en
  dessous.
- **Découper selon la zone d’intérêt** : décochez cette case pour afficher tout
  ce qui a été chargé, y compris les valeurs au-delà de la frontière.
- **Bande** : apparaît quand une couche contient plusieurs valeurs pour chaque
  lieu.

Cliquez sur la carte pour lire la valeur en ce point.

Plus bas à gauche figurent la source, sa licence, ses limites connues et des
liens vers sa documentation.

## Juger si les données répondent à votre question

Avant d’utiliser un chiffre dans une décision ou un rapport, vérifiez cinq
choses. La plupart figurent sur la page de la couche cartographique ou sur la
page de l’intégration. Pour ouvrir la page de l’intégration, cliquez sur le
lien **de …** à côté du nom des données.

1. **Qui les a produites, et comment ?** Lisez la description et la source. Une
   estimation issue d’un modèle et une enquête de terrain ne répondent pas aux
   mêmes questions.
2. **Sont-elles récentes ?** Regardez la date du dernier instantané ou de la
   dernière exécution, pas seulement la date à laquelle vous avez ouvert la
   page.
3. **Quelle est leur finesse ?** Les couches climatiques mondiales ont souvent
   des cellules de plusieurs dizaines de kilomètres de côté. Elles montrent la
   tendance à l’échelle d’un pays, mais ne disent rien d’un village en
   particulier.
4. **Quelles sont leurs limites ?** Quand une source a des problèmes connus, la
   page de la couche cartographique les indique sous la source. Pour une table,
   ouvrez **Bibliothèque**, trouvez l’intégration et cliquez sur **Afficher les
   détails**.
5. **Quelque chose a-t-il été signalé ?** Sur la page de l’intégration, ouvrez
   l’onglet **Exécutions**. Une exécution marquée *signalé* liste les valeurs
   qui semblaient fausses. Les données signalées sont chargées telles qu’elles
   sont arrivées : rien n’est supprimé ni corrigé.

Quand vous publiez un chiffre, citez la source et la date, et respectez la
licence de la source.

## Poser une question dans Explorer

Explorer répond aux questions posées en langage courant. Il écrit une requête de
base de données, l’exécute sur les données de votre déploiement et présente le
résultat sous forme de tableau, de graphique ou de carte. Il peut lire les
données mais pas les modifier.

Explorer utilise un modèle d’intelligence artificielle (IA). Il ne fonctionne
donc que si votre administrateur a activé les fonctionnalités d’IA.

1. Cliquez sur **Explorer** en haut de la page.
2. Tapez votre question, puis appuyez sur Entrée. Appuyez sur Maj et Entrée en
   même temps pour aller à la ligne.
3. La première fois, un avis peut s’afficher sur ce qui est envoyé au
   fournisseur d’IA. Lisez-le, puis cliquez sur **J’ai compris**.
4. Attendez la réponse. Elle peut prendre une minute ou plus.

![Une réponse dans Explorer, avec un tableau, un graphique et une courte explication](../images/fr/explore-answer.png)

Pour aller plus loin, tapez une question complémentaire sous la réponse. Vos
questions précédentes sont listées sur la page Explorer, où vous pouvez les
ouvrir ou les supprimer. Les autres utilisateurs ne les voient pas dans leur
liste, mais les administrateurs peuvent les ouvrir.

### Bien poser ses questions

Dites ce que vous voulez mesurer, où, et sur quelle période.

| Au lieu de | Demandez |
|---|---|
| Y a-t-il une sécheresse ? | Quel était l’indice de sécheresse SPI-3 moyen de chaque région en octobre 2026 ? |
| Montre-moi la population | Combien de personnes vivent dans chaque district, d’après la couche de population la plus récente ? |
| Quelles zones sont à risque ? | Liste les 10 districts dont le SPI-3 moyen est le plus bas sur les 3 derniers mois, avec leur population |

Si vous ne savez pas ce qui est disponible, demandez « Quelles données sont
disponibles ? ».

### Vérifier la réponse

Les modèles d’IA font des erreurs, et une réponse fausse peut paraître
convaincante. Avant de vous y fier :

- Lisez le titre et les noms des colonnes. Le tableau mesure-t-il ce que vous
  avez demandé ?
- Vérifiez les dates et la zone qui ont été utilisées.
- Comparez une ou deux valeurs avec la page de la table ou la couche
  cartographique.
- Cliquez sur **SQL** pour voir la requête exacte. Si vous ne lisez pas le SQL,
  demandez à un collègue qui le lit avant de publier un chiffre important.
- Demandez à Explorer de s’expliquer : « Quelle couche as-tu utilisée, et pour
  quelles dates ? »

Une réponse contient au plus 1 000 lignes, et une requête peut durer au plus 15
secondes. Si une question est trop large, posez-la pour une zone plus petite ou
une période plus courte.

Ne tapez pas d’informations personnelles ou confidentielles dans une question.
La question, et des extraits des résultats, sont envoyés au modèle d’IA. Pour
savoir où ils vont, ouvrez **Paramètres**, puis **Fonctionnalités d’IA**.

## Utiliser un tableau de bord

Cliquez sur **Tableaux de bord**, puis sur le nom d’un tableau de bord.

![Un tableau de bord avec trois chiffres, un graphique et une carte](../images/fr/dashboard.png)

- Utilisez les listes en haut du tableau de bord, s’il en a, pour le filtrer.
- Cliquez sur **Sources** pour voir quelles données le tableau de bord utilise
  et quand elles ont été mises à jour pour la dernière fois.
- Cliquez sur **Imprimer** pour imprimer le tableau de bord ou l’enregistrer en
  PDF.

Un tableau de bord lit les données actuelles chaque fois que vous l’ouvrez. Ses
chiffres peuvent donc changer après l’arrivée de nouvelles données. Si vous
citez un chiffre, notez la date.

Un tableau de bord marqué **public** peut être ouvert sans compte par toute
personne qui a son lien. Pour les autres, il faut un compte.

### Créer un tableau de bord

Il faut pour cela le rôle d’éditeur ou d’administrateur, et les fonctionnalités
d’IA.

1. Cliquez sur **Tableaux de bord**, puis sur **Nouveau tableau de bord**.
2. Décrivez ce que vous voulez : qui le lira, quels chiffres, quels graphiques
   et quels filtres. Par exemple : « Un tableau de bord des points d’eau :
   combien fonctionnent, par type et par commune, avec une carte. Permettre de
   choisir une commune. »
3. Le tableau de bord s’affiche à droite. Demandez des modifications jusqu’à ce
   qu’il soit correct.
4. Vérifiez les chiffres par rapport à la source, comme pour une réponse
   d’Explorer.
5. Cliquez sur **Enregistrer le tableau de bord**, saisissez un nom et une
   adresse, puis enregistrez.

Une fois enregistré, il apparaît dans la liste des tableaux de bord de toutes
les personnes qui peuvent se connecter. Avant cela, il figure sous
**Brouillons**. Les autres personnes connectées peuvent voir la liste des
brouillons et ouvrir un brouillon : n’y mettez donc rien de privé.

Pour modifier un tableau de bord, ouvrez-le et cliquez sur **Modifier avec
l’agent**. Les autres personnes continuent de voir la version enregistrée
jusqu’à ce que vous enregistriez à nouveau.

Pour revenir à une version antérieure, cliquez sur **Historique**, puis sur
**Restaurer** à côté de cette version. Une copie de cette version est alors
enregistrée comme la plus récente : rien n’est perdu.

![La liste des versions enregistrées d’un tableau de bord](../images/fr/dashboard-history.png)

**Renommer** se trouve dans le menu au bout de la ligne du tableau de bord dans
la liste. Si vous y changez l’adresse du tableau de bord, les liens que les
gens ont enregistrés ne fonctionnent plus. Seul un administrateur peut rendre
un tableau de bord public.

## Sortir des données

Les pages des tables et des cartes n’ont pas de bouton de téléchargement.
Utilisez plutôt l’une des méthodes suivantes.

### Une table depuis Explorer

Demandez les données dont vous avez besoin, puis cliquez sur **CSV** au-dessus
du tableau dans la réponse. Un fichier CSV s’ouvre dans Excel et dans les autres
tableurs. Le fichier contient les lignes de cette réponse, 1 000 au plus.

### Une requête enregistrée

Une requête enregistrée s’exécute à nouveau chaque fois qu’elle est ouverte, et
renvoie donc toujours des données à jour. Elle peut renvoyer jusqu’à 10 000
lignes.

Sur la page Explorer, sous **Requêtes enregistrées**, cliquez sur un nom, puis
sur **Télécharger le CSV**.

Les éditeurs et les administrateurs peuvent enregistrer une nouvelle requête :

1. Posez une question dans Explorer et vérifiez la réponse.
2. Cliquez sur **API** au-dessus du tableau, saisissez un nom et enregistrez.
3. Copiez le lien.

![La fenêtre qui donne le lien d’une requête enregistrée](../images/fr/save-query.png)

La même fenêtre explique comment utiliser le lien :

- **Excel** : ouvrez **Données**, puis **À partir du web**, et collez le lien
  CSV. Actualisez la feuille pour récupérer les données à jour.
- **Google Sheets** : collez la formule dans une cellule. Cela ne fonctionne que
  si votre plateforme est accessible depuis Internet.
- **Un script** : utilisez la commande indiquée.

**Toute personne qui a le lien peut lire le résultat sans se connecter.**
Partagez-le comme vous partageriez les données elles-mêmes. S’il parvient à la
mauvaise personne, ouvrez la requête enregistrée et cliquez sur **Remplacer le
lien**. L’ancien lien cesse aussitôt de fonctionner, et vous devez donner le
nouveau à toutes les personnes qui doivent l’avoir.

### Un tableau de bord

Cliquez sur **Imprimer**, puis choisissez d’enregistrer en PDF.

### Gros volumes, couches cartographiques et autres systèmes

Les tables entières, les fichiers raster et les connexions automatiques passent
par l’interface de programmation (API). Demandez à un administrateur ou à un
collègue technique de lire le [guide de l’API](../API.md) (en anglais).

## Ce que votre rôle permet

| | Lecteur | Éditeur | Administrateur |
|---|---|---|---|
| Voir les données, les cartes, les intégrations et les tableaux de bord | Oui | Oui | Oui |
| Poser des questions dans Explorer et télécharger des fichiers CSV | Oui | Oui | Oui |
| Ouvrir les requêtes enregistrées et télécharger leurs résultats | Oui | Oui | Oui |
| Enregistrer une requête et obtenir son lien | Non | Oui | Oui |
| Créer et modifier des tableaux de bord | Non | Oui | Oui |
| Ajouter, modifier et exécuter des intégrations, et téléverser des fichiers | Non | Oui | Oui |
| Rendre un tableau de bord public | Non | Non | Oui |
| Gérer les utilisateurs, les identifiants et les paramètres | Non | Non | Oui |

## Quand quelque chose ne fonctionne pas

| Ce que vous voyez | Que faire |
|---|---|
| Vous ne pouvez pas vous connecter | Vérifiez l’adresse e-mail et le mot de passe. Après dix tentatives erronées, attendez 15 minutes. Si cela échoue encore, demandez à un administrateur de réinitialiser votre mot de passe |
| On vous demande un nouveau mot de passe | Votre organisation fait expirer les mots de passe. Choisissez-en un nouveau |
| Explorer indique que les fonctionnalités d’IA sont désactivées | Demandez à votre administrateur s’il peut les activer. Vous pouvez toujours ouvrir vos questions précédentes, et le reste de la plateforme fonctionne sans IA |
| Explorer indique qu’une limite quotidienne est atteinte | Votre administrateur fixe une limite quotidienne d’utilisation de l’IA. Elle est remise à zéro à minuit UTC |
| Explorer ne peut pas répondre, ou met trop de temps | Posez la question pour une zone plus petite ou une période plus courte, ou indiquez les données à utiliser |
| Une couche cartographique indique **Aucune donnée pour le moment** | L’intégration n’a encore rien chargé. Demandez à un éditeur |
| Les données semblent anciennes | Cherchez un avertissement à leur sujet sur la page d’accueil, puis prévenez un éditeur ou un administrateur |
| Un chiffre semble faux | Notez la page, la date et le chiffre, et prévenez un éditeur. N’utilisez pas ce chiffre avant qu’il l’ait vérifié |
