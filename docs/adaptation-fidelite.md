# Adaptation de la partie fidélité

Ce document décrit ce que la borne et l'appli changent selon le client.
Le code des règles est dans `src/fidelite/` (`profil.js`, `niveaux.js`, `recompenses.js`, `preferences.js`).

## Ce que le système sait du client

| Information | D'où elle vient | Où elle est utilisée |
| --- | --- | --- |
| Compte fidélité | Scan du QR de l'appli à la borne | Borne |
| Nombre de commandes | Historique du compte | Niveau Bronze / Argent / Or |
| Solde de points | Compte | Paiement en points, récompenses |
| Commande préparée dans l'appli | QR de l'appli | Écran « Votre commande est prête à payer » |
| Langue préférée | Préférences (appli) | Langue de la borne au scan |
| Ingrédients jamais voulus | Préférences (appli) | Retirés d'office des burgers |
| Allergènes | Préférences (appli) | Avertissements sur la carte |

Les préférences voyagent dans le QR : la borne les connaît dès le scan, même sur un autre appareil.

## Niveaux

| Niveau | Condition | Récompenses débloquées |
| --- | --- | --- |
| 🥉 Bronze | 0 à 2 commandes | Coca-Cola, cookie, frites |
| 🥈 Argent | 3 à 7 commandes | + glace, burger |
| 🥇 Or | 8 commandes et plus | + Double Cheeseburger |

Points : 10 points gagnés par euro payé, 100 points = 1 €.
Les points mis de côté pour une récompense ne peuvent pas servir à payer en plus.

## Matrice d'adaptation

| Situation | Contenu | Présentation | Dialogue |
| --- | --- | --- | --- |
| Pas de carte | Carte complète | IHM standard | Parcours complet. À la fin, QR « Créez votre compte » avec les points de la commande |
| Carte reconnue | Encart fidélité, menus habituels en haut | Bandeau vert avec prénom, points, badge de niveau | Message de bienvenue, points proposés au paiement |
| Niveau Bronze | Récompenses Bronze, objectif « encore X pts » | Badge cuivre | Récompenses repliées en bas du panier |
| Niveau Argent | + glace et burger | Badge argent | Récompenses repliées en bas du panier |
| Niveau Or | + Double Cheeseburger | Badge or | Récompenses ouvertes en haut du panier |
| Passage de niveau | Nouvelles récompenses | Bandeau « Vous passez au niveau … » | Annoncé sur l'écran de fin, une seule fois |
| Langue préférée | Textes dans sa langue | – | La borne change de langue au scan, sans le demander |
| Ingrédients jamais | Retirés des burgers ajoutés | Mention « sans … » sur la ligne | Rappel « Vos préférences : … » dans le bandeau |
| Allergènes | Badge ⚠️ sur les produits concernés | Badge orange sur la carte | Aucun blocage, le client reste libre |
| Menu adulte + menu enfant dans l'appli | Suggestions famille (potatoes à partager, dessert enfant), remise −15 % sur les menus | Encart vert « Mode Famille » | Proposé une fois, avec la même règle que la borne. Le client accepte ou refuse. Au scan, la borne ouvre directement son panier Famille avec la remise |
| Commande préparée dans l'appli | Sa commande et ses récompenses | Écran « prête à payer » | Le client vérifie puis paie, ou modifie |
| Points suffisants | Paiement en points | – | Points cochés d'office seulement s'ils paient tout |

## Transitions entre profils

```mermaid
stateDiagram-v2
    [*] --> Standard
    Standard --> ClientCarte : scan du QR de l'appli
    Standard --> ClientCarte : création du compte (QR de fin de commande)
    ClientCarte --> CommandeAnticipee : QR contenant une commande
    Standard --> CommandeAnticipee : QR contenant une commande
    CommandeAnticipee --> ClientCarte : « Modifier ma commande »
    ClientCarte --> Standard : « Annuler » ou fin de commande
    CommandeAnticipee --> Standard : paiement terminé
```

## Transitions entre niveaux

```mermaid
stateDiagram-v2
    [*] --> Bronze : création du compte
    Bronze --> Argent : 3e commande
    Argent --> Or : 8e commande
```

À chaque passage, la borne l'annonce sur l'écran de fin et l'appli met à jour la carte de niveau.

## Comptes de test

| Compte | Profil | Niveau |
| --- | --- | --- |
| Camille | 1 commande | Bronze, passe Argent après 2 commandes |
| Mathis | 10 commandes, 1 250 points | Or |
