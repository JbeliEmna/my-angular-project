import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

// GUARD (garde de route) : protège les pages réservées aux utilisateurs connectés.
// Il est appelé AVANT d'ouvrir la page :
//  - return true            => on laisse passer
//  - return un UrlTree      => on redirige vers une autre page
//
// Ici on utilise inject() au lieu du constructeur, car un guard est une simple fonction
// (pas une classe), donc il n'a pas de constructeur.
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notification = inject(NotificationService);

  if (auth.estConnecte()) {
    return true;
  }

  notification.afficher('Connectez-vous pour accéder à cette page', 'erreur');
  return router.createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};
