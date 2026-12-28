import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { TrajetService } from '../services/trajet.service';
import { NotificationService } from '../services/notification.service';

// GUARD "PROPRIÉTAIRE" : protège la route /modifier/:id.
// Il est exécuté APRÈS authGuard (on sait déjà que l'utilisateur est connecté).
//
// 1) il lit l'id du trajet dans l'URL
// 2) il charge le trajet (requête HTTP)
// 3) il laisse passer SEULEMENT si l'utilisateur connecté a publié ce trajet

export const proprietaireGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const trajetService = inject(TrajetService);
  const notification = inject(NotificationService);
  const router = inject(Router);

  const id = Number(route.paramMap.get('id'));

  return trajetService.getTrajet(id).pipe(
    map((trajet) => {
      if (auth.estProprietaire(trajet)) {
        return true; 
      }
      notification.afficher('Seul le conducteur qui a publié ce trajet peut le modifier', 'erreur');
      return router.createUrlTree(['/trajets', id]); 
    })
  );
};
