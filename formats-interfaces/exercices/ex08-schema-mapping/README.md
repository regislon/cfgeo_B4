# Schema mapping

Chapitre : [7. Échange de données](../../07-echange-de-donnees/README.md)

**Objectif** : Contrôler une table de correspondance proposée par une IA, comme le recommande le chapitre : l'IA propose, l'humain vérifie.

## Situation

Une commune vaudoise doit livrer son plan d'affectation dans un modèle régional. Il faut traduire l'attribut `vd_Designation` du modèle vaudois (**Normat 2**, la source) en `TYPE_PRINCIPAL` du modèle régional (**Normat 1**, la cible). Les deux listes de valeurs sont en [annexe](#annexes).

Un collègue a demandé à un assistant IA de proposer la table de correspondance. Voici un extrait de 12 lignes. Votre travail : dire pour chaque ligne si la proposition est **juste** ou **fausse**, et donner la bonne valeur quand elle est fausse.

## Données

- Les listes Normat 1 et Normat 2 sont en [annexe](#annexes), et aussi au format tableur : [`Normat.xlsx`](donnees/Normat.xlsx) (une feuille par liste).

## Consignes

1. Dans le tableau ci-dessous, contrôlez chaque ligne :
    - si la proposition de l'IA est correcte, cochez **Juste** ;
    - sinon, cochez **Faux** et choisissez la **valeur correcte** dans la liste Normat 1, ou **(aucune correspondance)** si la valeur source n'a pas d'équivalent.
2. Cliquez sur **Vérifier mes réponses**. Corrigez vos erreurs jusqu'à obtenir 12 / 12.
3. Parmi les erreurs de l'IA, lesquelles un **contrôle automatique** aurait-il détectées, et lesquelles demandent de **connaître le métier** ?
4. Pourquoi faut-il **enregistrer la table corrigée** (fichier, script ou workflow ETL) plutôt que redemander la table à l'IA lors du prochain transfert ?

## Exercice en ligne

<div class="demo" data-demo="normat"></div>

Vos réponses sont conservées dans ce navigateur.

---

## Annexes

??? info "Annexe A – Normat 1 (cible) : les 28 valeurs de `TYPE_PRINCIPAL`"
    | N° | `TYPE_PRINCIPAL` |
    |---|---|
    | 1 | Activités touristiques |
    | 2 | Agricole |
    | 3 | Agricole protégée |
    | 4 | Agricole spécialisée |
    | 5 | Aire forestière |
    | 6 | Aéroport / aérodrome |
    | 7 | Centre de localité (zone village) |
    | 8 | Domaine publique |
    | 9 | Extraction et dépôt de matériaux |
    | 10 | Ferroviaire |
    | 11 | Habitation faible densité |
    | 12 | Habitation forte densité |
    | 13 | Habitation moyenne densité |
    | 14 | Habitation très faible densité |
    | 15 | Hameau |
    | 16 | Industrielle |
    | 17 | Installations (para-) publiques |
    | 18 | Intermédiaire |
    | 19 | Militaire |
    | 20 | Naturelle protégée |
    | 21 | Options |
    | 22 | Para-agricole |
    | 23 | Piste de ski |
    | 24 | Site construit protégé |
    | 25 | Sport et loisirs |
    | 26 | Verdure |
    | 27 | Viticole |
    | 28 | Viticole protégée |

??? info "Annexe B – Normat 2 (source) : les 53 valeurs de `vd_Designation`"
    | N° | `vd_Designation` |
    |---|---|
    | 1 | Aire forestière 18 LAT |
    | 2 | Aire forestière sylvo-pastorale 18 LAT |
    | 3 | Alignement |
    | 4 | Autres contenus linéaires |
    | 5 | Autres périmètres superposés |
    | 6 | Autres zones superposées |
    | 7 | Monuments culturels |
    | 8 | Objets naturels |
    | 9 | Périmètres à développer par plan d'affectation |
    | 10 | Périmètres avec étape d'équipement différée |
    | 11 | Périmètres conditionnés |
    | 12 | Périmètres des plans d'affectation légalisés |
    | 13 | Périmètres des plans superposés |
    | 14 | Périmètres d'implantation des constructions |
    | 15 | Secteur dont l'affectation en vigueur est maintenue |
    | 16 | Secteurs de protection de la nature et du paysage 17 LAT |
    | 17 | Secteurs de protection du site bâti 17 LAT |
    | 18 | Secteurs de restrictions liés aux dangers naturels |
    | 19 | Secteurs de sport d'hiver 18 LAT |
    | 20 | Zone à options 15 LAT |
    | 21 | Zone affectée à des besoins publics 15 LAT |
    | 22 | Zone affectée à des besoins publics 18 LAT |
    | 23 | Zone agricole 16 LAT |
    | 24 | Zone agricole protégée 16 LAT |
    | 25 | Zone agricole spécialisée 16 LAT |
    | 26 | Zone centrale 15 LAT |
    | 27 | Zone d'activités économiques 15 LAT |
    | 28 | Zone d'aérodrome 15 LAT |
    | 29 | Zone d'aérodrome 18 LAT |
    | 30 | Zone de desserte 15 LAT |
    | 31 | Zone de desserte 18 LAT |
    | 32 | Zone de production d'énergie 18 LAT |
    | 33 | Zone de protection de la nature et du paysage 17 LAT |
    | 34 | Zone de site construit protégé 17 LAT |
    | 35 | Zone de sport d'hiver 18 LAT |
    | 36 | Zone de tourisme et de loisirs 15 LAT |
    | 37 | Zone de tourisme et de loisirs 18 LAT |
    | 38 | Zone de verdure 15 LAT |
    | 39 | Zone des eaux 17 LAT |
    | 40 | Zone d'extraction et de dépôt de matériaux 18 LAT |
    | 41 | Zone d'habitation de faible densité 15 LAT |
    | 42 | Zone d'habitation de forte densité 15 LAT |
    | 43 | Zone d'habitation de moyenne densité 15 LAT |
    | 44 | Zone d'habitation de très faible densité 15 LAT |
    | 45 | Zone ferroviaire 15 LAT |
    | 46 | Zone ferroviaire 18 LAT |
    | 47 | Zone intermédiaire 18 LAT |
    | 48 | Zone militaire 18 LAT |
    | 49 | Zone mixte 15 LAT |
    | 50 | Zone para-agricole 18 LAT |
    | 51 | Zone pour petites entités urbanisées 18 LAT |
    | 52 | Zone viticole 16 LAT |
    | 53 | Zone viticole protégée 16 LAT |

---

## Réponses

!!! warning "Cherchez d'abord par vous-même"
    Cliquez sur une question pour afficher sa réponse.

??? success "1 et 2. La table contrôlée"
    6 propositions sont justes et 6 sont fausses.

    | Valeur source | Proposition de l'IA | Verdict | Valeur correcte | Remarque |
    |---|---|---|---|---|
    | Zone agricole 16 LAT | Agricole | ✔ juste | Agricole | Correspondance directe. |
    | Zone d'habitation de forte densité 15 LAT | Habitation moyenne densité | ✘ faux | Habitation forte densité | Changement de sens : la valeur exacte existe. |
    | Zone d'aérodrome 18 LAT | Aéroport / aérodrome | ✔ juste | Aéroport / aérodrome | Correspondance directe. |
    | Zone viticole protégée 16 LAT | Viticole | ✘ faux | Viticole protégée | Perte de la protection, alors que Normat 1 a la valeur. |
    | Zone militaire 18 LAT | Zone militaire | ✘ faux | Militaire | Valeur **inventée** : « Zone militaire » n'est pas dans Normat 1. |
    | Zone ferroviaire 15 LAT | Ferroviaire | ✔ juste | Ferroviaire | Correspondance directe. |
    | Zone de verdure 15 LAT | Naturelle protégée | ✘ faux | Verdure | **Contresens** : un parc en zone à bâtir n'est pas une zone naturelle protégée. |
    | Zone affectée à des besoins publics 15 LAT | Installations (para-) publiques | ✔ juste | Installations (para-) publiques | Juste, même si les libellés diffèrent. |
    | Zone d'extraction et de dépôt de matériaux 18 LAT | Industrielle | ✘ faux | Extraction et dépôt de matériaux | La valeur exacte existe. |
    | Zone de site construit protégé 17 LAT | Site construit protégé | ✔ juste | Site construit protégé | Correspondance directe. |
    | Alignement | Domaine publique | ✘ faux | *(aucune correspondance)* | Un alignement est une **ligne**, pas une zone. |
    | Zone de protection de la nature et du paysage 17 LAT | Naturelle protégée | ✔ juste | Naturelle protégée | Correspondance juste. |

??? success "3. Contrôle automatique ou connaissance du métier ?"
    - **Détectable automatiquement** : la valeur **inventée** « Zone militaire ». Il suffit de vérifier que chaque valeur cible fait partie de la liste Normat 1 (**valeurs autorisées**). Un outil ETL ou un validateur comme ilivalidator le signale tout de suite.
    - **Repérable par un contrôle simple** : quand la valeur cible exacte existe (« Viticole protégée », « Habitation forte densité », « Extraction et dépôt de matériaux »), comparer les libellés source et cible met la puce à l'oreille. Mais un outil ne peut pas décider seul que la proposition est fausse.
    - **Demande de connaître le métier** : « Zone de verdure » n'est pas une zone naturelle protégée, et un « Alignement » est une ligne, pas une zone. Ces deux propositions sont des valeurs **autorisées** : aucun contrôle technique ne les rejette. Seule une personne qui connaît l'aménagement du territoire voit le contresens.

    C'est pourquoi le chapitre recommande de toujours contrôler le résultat d'une IA : une table **valide** n'est pas forcément **juste**.

??? success "4. Pourquoi enregistrer la table ?"
    Les propositions d'une IA **varient** d'une exécution à l'autre : redemander la table pourrait réintroduire des erreurs déjà corrigées, ou en créer de nouvelles. Une fois contrôlée, la table est enregistrée (par exemple au format `att_name_in;att_value_in;att_name_out;att_value_out`) et réutilisée telle quelle : le transfert devient **reproductible**, et la table **documente** les choix faits, y compris les valeurs sans correspondance.
