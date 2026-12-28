import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { proprietaireGuard } from './guards/proprietaire.guard';
import { AccueilComponent } from './pages/accueil/accueil.component';
import { TrajetListeComponent } from './pages/trajet-liste/trajet-liste.component';
import { TrajetDetailComponent } from './pages/trajet-detail/trajet-detail.component';
import { TrajetFormComponent } from './pages/trajet-form/trajet-form.component';
import { ReservationFormComponent } from './pages/reservation-form/reservation-form.component';
import { MesReservationsComponent } from './pages/mes-reservations/mes-reservations.component';
import { ConnexionComponent } from './pages/connexion/connexion.component';
import { InscriptionComponent } from './pages/inscription/inscription.component';
import { ProfilComponent } from './pages/profil/profil.component';
import { PageIntrouvableComponent } from './pages/page-introuvable/page-introuvable.component';

export const routes: Routes = [
  // --- Pages publiques (tout le monde) ---
  { path: '', component: AccueilComponent, title: 'CoVoit Fac - Accueil' },
  { path: 'trajets', component: TrajetListeComponent, title: 'Trajets' },
  { path: 'trajets/:id', component: TrajetDetailComponent, title: 'Détail du trajet' },
  { path: 'connexion', component: ConnexionComponent, title: 'Connexion' },
  { path: 'inscription', component: InscriptionComponent, title: 'Inscription' },

  // --- Pages protégées (il faut être connecté) ---
  { path: 'proposer', component: TrajetFormComponent, canActivate: [authGuard], title: 'Proposer un trajet' },
  { path: 'modifier/:id', component: TrajetFormComponent, canActivate: [authGuard, proprietaireGuard], title: 'Modifier un trajet' },
  { path: 'reserver/:id', component: ReservationFormComponent, canActivate: [authGuard], title: 'Réserver' },
  { path: 'mes-reservations', component: MesReservationsComponent, canActivate: [authGuard], title: 'Mes réservations' },
  { path: 'profil', component: ProfilComponent, canActivate: [authGuard], title: 'Mon profil' },

  // --- Page 404 : toujours en DERNIER (les routes sont testées dans l'ordre) ---
  { path: '**', component: PageIntrouvableComponent, title: 'Page introuvable' },
];
