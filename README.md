# 🚗 CoVoit Fac — Covoiturage entre étudiants

Application Angular qui permet aux étudiants de **créer un compte**, puis de **proposer**, **rechercher** et **réserver** des trajets en covoiturage vers leur faculté.

Technologies : **Angular 22**, **Tailwind CSS 4**, **JSON Server** (fausse API REST).

---

## 1. Lancer le projet

Il faut **Node.js 20 ou plus**.

```bash
npm install
```

Ouvrir **deux terminaux** :

```bash
# Terminal 1 : l'API (JSON Server sur http://localhost:3000)
npm run api
```

```bash
# Terminal 2 : l'application Angular (http://localhost:4200)
npm start
```

Lancer les tests unitaires :

```bash
npm test
```

### Données de départ
`db.json` ne contient **aucun trajet ni aucune réservation** : tout est créé depuis l'application.
Il contient seulement 5 comptes de test (mot de passe `123456`) :
`amine@etudiant.tn`, `sarra@etudiant.tn`, `youssef@etudiant.tn`, `ines@etudiant.tn`, `mohamed@etudiant.tn`.

> ⚠️ Si la page « Trajets » affiche « Impossible de contacter le serveur », c'est que `npm run api` n'est pas lancé.

---

## 2. Fonctionnalités

| Page | URL | Accès | Ce qu'on peut faire |
|---|---|---|---|
| Accueil | `/` | public | Bannière, statistiques, « comment ça marche » |
| Trajets | `/trajets` | public | Liste, recherche par ville, filtre « places disponibles » |
| Détail | `/trajets/:id` | public | Infos, barre de remplissage, réserver (ou modifier/supprimer si c'est mon trajet) |
| Connexion | `/connexion` | public | Formulaire template-driven |
| Inscription | `/inscription` | public | Formulaire réactif, email unique, mots de passe identiques |
| Proposer | `/proposer` | 🔒 connecté | Le conducteur est l'utilisateur connecté |
| Modifier | `/modifier/:id` | 🔒 connecté | Seulement **son propre** trajet |
| Réserver | `/reserver/:id` | 🔒 connecté | Champs pré-remplis avec le compte, impossible de réserver son propre trajet |
| Mes réservations | `/mes-reservations` | 🔒 connecté | **Tableau de bord** : 1) les réservations que **j'ai faites** (annulables) 2) les réservations **reçues sur mes trajets** (qui a réservé, combien de places, téléphone, email) |
| Mon profil | `/profil` | 🔒 connecté | Mes infos et mes trajets proposés |
| 404 | autre URL | public | Page introuvable |

Si on ouvre une page 🔒 sans être connecté, le **guard** redirige vers `/connexion?retour=/la-page`. Après la connexion, on revient automatiquement sur la page demandée.

---

## 3. Structure du projet

```
covoit-fac/
├── db.json                       ← "base de données" : utilisateurs, trajets, reservations
└── src/app/
    ├── app.ts / app.html         ← composant racine (navbar + notification + router-outlet + footer)
    ├── app.routes.ts             ← ROUTES (+ guard)
    ├── app.config.ts             ← configuration (router, HttpClient, langue fr)
    ├── models/                   ← interfaces : Utilisateur, Trajet, Reservation
    ├── services/                 ← SERVICES : auth, trajet, reservation, notification
    ├── guards/                   ← authGuard (connecté ?) + proprietaireGuard (auteur du trajet ?)
    ├── pipes/                    ← 3 PIPES personnalisés (+ tests)
    ├── directives/               ← 2 DIRECTIVES personnalisées
    ├── validators/               ← 3 validateurs personnalisés (+ tests)
    ├── components/               ← composants RÉUTILISABLES (petits morceaux d'interface)
    │   ├── navbar/  footer/  notification/
    │   ├── trajet-carte/         ← utilisé dans 3 pages
    │   ├── barre-recherche/      ← enfant de trajet-liste
    │   ├── erreur-champ/         ← utilisé dans les 4 formulaires
    │   ├── message-vide/         ← utilisé dans 4 pages
    │   └── liste-passagers/      ← enfant de mes-reservations
    └── pages/                    ← un composant par route
        ├── accueil/  trajet-liste/  trajet-detail/  trajet-form/
        ├── connexion/  inscription/  profil/
        ├── reservation-form/  mes-reservations/  page-introuvable/
```

---

## 4. Explication de chaque notion (ce que la prof va demander)

### 🔒 4.0 Qui peut faire quoi ?
| Action | Conducteur (propriétaire du trajet) | Autre utilisateur connecté | Visiteur non connecté |
|---|---|---|---|
| Voir le trajet | ✅ | ✅ | ✅ |
| Modifier / supprimer | ✅ | ❌ boutons cachés + `proprietaireGuard` bloque `/modifier/1` | ❌ |
| Réserver | ❌ (son propre trajet) | ✅ | ❌ → redirigé vers Connexion par le guard |
| Voir les réservations du trajet | ✅ dans « Mes réservations » (partie reçues) | ❌ | ❌ |

**Comment ça marche :**
- Chaque trajet garde `conducteurId` (l'id du compte qui l'a proposé).
- Chaque réservation garde `utilisateurId` (le **passager**) **et** `conducteurId` (le **conducteur**).
  - Le passager retrouve ses réservations avec `GET /reservations?utilisateurId=5`.
  - Le conducteur retrouve les réservations reçues avec `GET /reservations?conducteurId=1`.
- **Une seule règle**, écrite à un seul endroit : `AuthService.estProprietaire(trajet)`, qui renvoie `true` si `trajet.conducteurId` est l'id de l'utilisateur connecté. Toutes les pages l'utilisent (liste, détail, profil, formulaire, réservation, tableau de bord).
- La règle est appliquée à **3 niveaux** :
  1. **Affichage** : les boutons ✏️/🗑️ n'apparaissent que si `estProprietaire(trajet)` vaut `true`.
  2. **Route** : `/modifier/:id` est protégée par `canActivate: [authGuard, proprietaireGuard]`. Le guard charge le trajet et renvoie l'utilisateur vers le détail si ce n'est pas le sien.
  3. **Action** : `enregistrer()` et les méthodes de suppression revérifient `estProprietaire()` juste avant la requête HTTP.

**Les villes** (`models/villes.ts`) sont les **24 gouvernorats** de la Tunisie, dans un tableau `VILLES` partagé par la barre de recherche et le formulaire (une seule liste, réutilisée deux fois).

### 🧩 4.1 Composants (18 au total)
Un composant = **une classe TypeScript** (la logique) + **un template HTML** (l'affichage).

```ts
@Component({
  selector: 'app-trajet-carte',            // la balise HTML : <app-trajet-carte>
  imports: [RouterLink, DatePipe, ...],    // ce que le template utilise (composant standalone)
  templateUrl: './trajet-carte.component.html',
})
export class TrajetCarteComponent { ... }
```

Il y a **deux sortes** de composants dans le projet :
- `components/` : des **morceaux réutilisables** qui reçoivent leurs données du parent (`@Input`) et ne font pas d'appel HTTP
- `pages/` : des **pages** liées à une route, qui chargent les données grâce aux services

### 🪆 4.2 Composants imbriqués (parent ↔ enfant)
Exemple principal : la page `trajet-liste` (parent) contient `barre-recherche` et `trajet-carte` (enfants).

```html
<!-- trajet-liste.component.html (PARENT) -->
<app-barre-recherche (rechercher)="onRechercher($event)" />

<app-trajet-carte [trajet]="trajet"
                  [modifiable]="estMonTrajet(trajet)"
                  (supprimer)="onSupprimer($event)" />
```

| Sens | Comment | Exemple |
|---|---|---|
| Parent → Enfant | `@Input()` et la syntaxe `[propriete]="valeur"` | `@Input() trajet!: Trajet;` |
| Enfant → Parent | `@Output()` + `EventEmitter` et la syntaxe `(evenement)="methode($event)"` | `@Output() supprimer = new EventEmitter<number>();` puis `this.supprimer.emit(this.trajet.id)` |
| Contenu projeté | `<ng-content />` dans l'enfant | `<app-erreur-champ>Texte ici</app-erreur-champ>` |

2ᵉ exemple : le tableau de bord `mes-reservations` (parent) charge **mes trajets** et **les réservations reçues**, puis donne à chaque enfant `liste-passagers` les passagers d'**un seul** trajet :

```html
@for (trajet of mesTrajets(); track trajet.id) {
  <app-liste-passagers [passagers]="passagersDe(trajet)" />
}
```

### ♻️ 4.3 Réutilisabilité des composants
| Composant | Réutilisé dans | Ce qui change grâce aux `@Input` |
|---|---|---|
| `trajet-carte` | Trajets, Mon profil | `trajet`, `modifiable` (true si c'est mon trajet → boutons ✏️/🗑️) |
| `erreur-champ` | Inscription, Connexion, Proposer/Modifier, Réserver | `afficher` + le texte (avec `ng-content`) |
| `message-vide` | Trajets, Mes réservations (2 fois), Mon profil | `texte`, `icone`, `lien`, `texteLien` |
| `liste-passagers` | Mes réservations (une fois par trajet que j'ai proposé) | `passagers` |
| `trajet-form` | `/proposer` **et** `/modifier/:id` | Le mode est choisi selon la présence d'un `id` dans l'URL |

La carte est **« bête »** : elle ne sait pas qui est connecté et ne supprime rien elle-même. C'est le **parent** qui décide (`[modifiable]`) et qui agit (`(supprimer)`). C'est pour ça qu'on peut la réutiliser partout.

### 💉 4.4 Injection de dépendances
Angular **crée lui-même** les services et les **donne** aux classes qui en ont besoin. Il y a deux façons de les recevoir :

```ts
// 1) Par le CONSTRUCTEUR (dans les composants et les services)
constructor(private trajetService: TrajetService, public auth: AuthService) {}

// 2) Avec la fonction inject() (dans auth.guard.ts, qui est une fonction et n'a pas de constructeur)
const auth = inject(AuthService);
```

- `private` : utilisable seulement dans le TypeScript
- `public` : utilisable aussi dans le HTML (par exemple `auth.estConnecte()` dans la navbar)
- Un **service peut injecter un autre service** : `ReservationService` reçoit `AuthService` pour connaître l'utilisateur connecté.

### 🛠️ 4.5 Services
`@Injectable({ providedIn: 'root' })` crée **une seule instance (singleton)** pour toute l'application. Tous les composants partagent donc **les mêmes données**.

| Service | Rôle | Partagé entre |
|---|---|---|
| `AuthService` | inscription, connexion, déconnexion, utilisateur connecté (`signal`) | navbar, guard, toutes les pages 🔒 |
| `TrajetService` | CRUD HTTP des trajets | 6 composants |
| `ReservationService` | HTTP des réservations + compteur `nombreReservations$` (`BehaviorSubject`) | navbar (badge), réserver, mes réservations, connexion |
| `NotificationService` | messages toast | toutes les pages → composant `notification` |

**Requêtes HTTP (JSON Server) :**

| Méthode | Requête |
|---|---|
| `getTrajets()` | `GET /trajets?_sort=date&_order=asc` |
| `getTrajetsConducteur(id)` | `GET /trajets?conducteurId=1` |
| `getTrajet(id)` | `GET /trajets/1` |
| `ajouterTrajet()` | `POST /trajets` |
| `modifierTrajet()` | `PUT /trajets/1` |
| `changerPlacesReservees()` | `PATCH /trajets/1` |
| `supprimerTrajet()` | `DELETE /trajets/1?_dependent=reservations` (supprime aussi les réservations du trajet) |
| `connexion()` | `GET /utilisateurs?email=...&motDePasse=...` |
| `inscription()` | `GET /utilisateurs?email=...` (vérifie que l'email est libre) puis `POST /utilisateurs` |
| `getReservationsFaites(id)` | `GET /reservations?utilisateurId=5` (je suis passager) |
| `getReservationsRecues(id)` | `GET /reservations?conducteurId=1` (je suis conducteur) |

### 🧭 4.6 Routes
- `app.routes.ts` : **11 routes**, dont des routes avec **paramètre** (`trajets/:id`), des routes **protégées** (`canActivate: [authGuard]`) et la route joker `**` pour la page 404
- `routerLink="/trajets"` ou `[routerLink]="['/trajets', trajet.id]"` dans le HTML
- `routerLinkActive="text-amber-300"` : le lien de la page active s'affiche en jaune
- Lire un paramètre : `this.route.snapshot.paramMap.get('id')`
- Lire un query param : `this.route.snapshot.queryParamMap.get('retour')`
- Naviguer depuis le code : `this.router.navigate(['/trajets'])`

**Les guards** sont des fonctions appelées **avant** d'ouvrir la page. Il y en a deux :
- `guards/proprietaire.guard.ts` charge le trajet (il renvoie un **Observable**, donc Angular attend la réponse HTTP) et laisse passer seulement l'auteur du trajet.

`guards/auth.guard.ts` :
- elle renvoie `true` si l'utilisateur est connecté, et la page s'ouvre
- sinon elle renvoie `router.createUrlTree(['/connexion'], { queryParams: { retour: state.url } })`, ce qui redirige vers la connexion

### 📝 4.7 Formulaires (les 2 types)

| | Réactif | Template-driven |
|---|---|---|
| Où il est défini | dans le **TypeScript** (`FormBuilder`, `FormGroup`) | dans le **HTML** (`[(ngModel)]`) |
| Module importé | `ReactiveFormsModule` | `FormsModule` |
| Liaison d'un champ | `formControlName="nom"` | `name="nom" [(ngModel)]="objet.nom"` |
| Validateurs | `Validators.required`, `Validators.email`... | attributs `required`, `email`, `minlength`, `pattern`... |
| Dans le projet | **Inscription**, **Proposer/Modifier** | **Connexion**, **Réserver** |
| À utiliser pour | les gros formulaires, les validations complexes | les petits formulaires simples |

**Validateurs personnalisés** (`validators/validators.ts`) : une fonction qui renvoie `null` si la valeur est valide, sinon un objet d'erreur.

| Validateur | Type | Erreur renvoyée |
|---|---|---|
| `dateFutureValidator` | sur un champ | `{ dateFuture: true }` |
| `villesDifferentesValidator` | sur le **groupe** | `{ memesVilles: true }` |
| `motsDePasseIdentiquesValidator` | sur le **groupe** | `{ motsDePasseDifferents: true }` |

Les erreurs s'affichent si le champ est `invalid` **et** `touched` (l'utilisateur l'a quitté). Le bouton reste désactivé avec `[disabled]="form.invalid"`. Une erreur de groupe se lit dans `form.errors`, pas sur un champ.

### 🔧 4.8 Directives
**Prédéfinies** : `[ngClass]` (couleur de la notification), `[ngStyle]` (largeur de la barre de remplissage), `[(ngModel)]`, `routerLink`, `routerLinkActive`, `[class.hidden]`, et les blocs `@if`, `@else`, `@for`, `@empty` (la nouvelle syntaxe qui remplace `*ngIf` et `*ngFor`).

**Personnalisées** (directives d'attribut) :

| Directive | Utilisation | Comment elle marche |
|---|---|---|
| `appComplet` | `<div [appComplet]="estComplet">` | `host: { '[class.opacity-50]': 'appComplet' }` ajoute des classes si la valeur est `true` |
| `appSurbrillance` | `<div appSurbrillance couleur="#10b981">` | `@HostListener('mouseenter')` / `('mouseleave')` change la bordure, `ElementRef` donne accès à l'élément |

### 🔤 4.9 Pipes
**Prédéfinis** : `date` (`'EEEE dd/MM/yyyy à HH:mm'`), `uppercase`, `titlecase`, `currency: 'TND'`, `async`.

**Personnalisés** tous testés dans les fichiers `.spec.ts`) :
(
| Pipe | Entrée → Sortie | Utilisé dans |
|---|---|---|
| `placesRestantes` | `trajet` → « 2 places restantes » / « Complet » | carte, détail, mes réservations |
| `tempsAvant` | `"2027-01-15T08:00"` → « Dans 5 jours » / « Demain » | carte, détail |
| `initiales` | `"Amine Ben Salah"` → « AB » | navbar, profil, liste des passagers |

```ts
@Pipe({ name: 'initiales' })
export class InitialesPipe implements PipeTransform {
  transform(nom: string): string { ... }   // reçoit la valeur, renvoie le texte affiché
}
```

### 🎨 4.10 Design
- Tailwind CSS. Palette : **vert émeraude** (couleur principale, écologie), **ambre** (accent), **gris ardoise** (textes)
- Responsive avec menu hamburger sur mobile, et un menu différent selon que l'utilisateur est connecté ou non
- Retours visuels : notifications toast, bordures rouges et messages d'erreur, trajets complets grisés, effet au survol, écrans vides

---

## 5. Scénario de démonstration (environ 5 minutes)
1. **Sans être connecté** : Accueil, puis Trajets → la liste est vide (message « Aucun trajet »).
2. Cliquer sur **Proposer** → le guard redirige vers **Connexion**.
3. **Inscription** : montrer les erreurs (email invalide, mots de passe différents), essayer `amine@etudiant.tn` → « email déjà utilisé », puis créer le compte.
4. **Proposer un trajet** : erreurs « même ville » et « date passée », puis publier → la carte apparaît avec les boutons ✏️/🗑️.
5. **Mes réservations** → partie « reçues » : « Aucun passager pour le moment ».
6. **Déconnexion**, connexion avec `mohamed@etudiant.tn` → **pas de bouton ✏️/🗑️** sur ce trajet, et `/modifier/1` le renvoie vers la liste. **Réserver** 2 places → champs pré-remplis → « 1 réservation faite ».
7. **Déconnexion**, reconnexion avec le compte créé à l'étape 3 → badge à 1 → **Mes réservations** : « 1 réservation reçue », Mohamed Jlassi (2 places), trajet « 2/3 ».
8. **Mon profil** → avatar (pipe `initiales`), mes trajets (carte réutilisée). Taper une URL inexistante → page 404. Lancer `npm test` → 18 tests passent.

---

## 6. Questions de cours possibles (avec réponses)

**Composant standalone ?** Un composant qui n'a pas besoin de `NgModule` : il déclare lui-même ses dépendances dans `imports: [...]`. C'est le mode par défaut depuis Angular 19.

**Les 4 types de data binding ?** Interpolation `{{ x }}`, property binding `[x]="y"`, event binding `(click)="f()"`, two-way binding `[(ngModel)]="x"`.

**Rôle de `@Input` / `@Output` ?** `@Input` reçoit une donnée du parent. `@Output` envoie un événement au parent avec un `EventEmitter`.

**`ng-content` ?** La projection de contenu : le parent met du HTML entre les balises de l'enfant, et ce HTML s'affiche à l'endroit du `<ng-content />`.

**Pourquoi utiliser des services ?** Pour ne pas répéter le code (appels HTTP) et pour **partager des données** entre composants qui ne sont pas parent et enfant (par exemple la navbar et la page Réserver).

**`providedIn: 'root'` ?** Une seule instance du service pour toute l'application (singleton).

**Constructeur ou `inject()` ?** Les deux font de l'injection de dépendances. `inject()` s'utilise dans les fonctions (guards) et peut aussi remplacer le constructeur dans les classes.

**Qu'est-ce qu'un guard ?** Une fonction (`CanActivateFn`) exécutée avant l'ouverture d'une route. Elle autorise l'accès (`true`) ou redirige (`UrlTree`).

**Observable / subscribe ?** `HttpClient` renvoie un `Observable` : la requête ne part qu'au `.subscribe()`. On récupère le résultat dans `next` et l'erreur dans `error`.

**`switchMap`, `map`, `tap`, `forkJoin` ?** `map` transforme la réponse. `switchMap` enchaîne une 2ᵉ requête (inscription : vérifier l'email puis créer le compte). `tap` fait une action en plus sans modifier la réponse (rafraîchir le compteur). `forkJoin` attend que plusieurs requêtes soient terminées.

**BehaviorSubject ?** Un Observable qui garde la dernière valeur. On la change avec `.next()`, et tous les abonnés (la navbar avec le pipe `async`) sont prévenus.

**Signal / computed ?** `signal(v)` est une valeur réactive : on la lit avec `x()` et on la change avec `x.set(...)`, ce qui met l'écran à jour. `computed()` calcule une valeur à partir d'autres signals (exemple : `estConnecte`, `trajetsFiltres`).

**Pourquoi le localStorage ?** Pour rester connecté après un rafraîchissement de la page (F5). On n'y garde **jamais** le mot de passe.

**Directive d'attribut ou structurelle ?** Une directive d'attribut change l'apparence ou le comportement d'un élément (`ngClass`, `appSurbrillance`). Une directive structurelle ajoute ou retire des éléments du DOM (`*ngIf`, `*ngFor` → `@if`, `@for`).

**`@HostListener` / `ElementRef` ?** `@HostListener` écoute un événement sur l'élément qui porte la directive. `ElementRef` donne accès à cet élément HTML.

**Pipe pur ?** C'est le cas par défaut : le pipe n'est recalculé que si sa valeur d'entrée change, donc il est performant.

**`touched` / `dirty` / `pristine` ?** `touched` : le champ a été quitté. `dirty` : sa valeur a été modifiée. `pristine` : il n'a jamais été modifié.

**`ngOnInit` ou constructeur ?** Le constructeur sert à injecter les services. `ngOnInit` sert à charger les données au démarrage du composant.

**Pourquoi `**` en dernier ?** Les routes sont testées dans l'ordre, et `**` correspond à n'importe quelle URL.

**PUT ou PATCH ?** `PUT` remplace tout l'objet (modifier un trajet). `PATCH` ne modifie qu'une partie (`placesReservees`).

**Le site est-il sécurisé ?** Non, et il faut le dire honnêtement : c'est un **projet pédagogique**. JSON Server stocke les mots de passe en clair et n'a pas de vraie authentification. Dans une vraie application, il faudrait un backend (Node, Spring…) qui hache les mots de passe (bcrypt), envoie un **token JWT** et vérifie les droits côté serveur. Le guard ne protège que l'**interface**, pas les données.
