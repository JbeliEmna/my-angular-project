import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TrajetService } from '../../services/trajet.service';

@Component({
  selector: 'app-accueil',
  imports: [RouterLink],
  templateUrl: './accueil.component.html',
})
export class AccueilComponent implements OnInit {
  // signals : l'affichage se met à jour quand on appelle .set()
  nombreTrajets = signal(0);
  placesDisponibles = signal(0);

  etapes = [
    { icone: '🔍', titre: 'Cherchez', texte: 'Trouvez un trajet vers votre fac.' },
    { icone: '💺', titre: 'Réservez', texte: 'Réservez votre place en un clic.' },
    { icone: '🚗', titre: 'Voyagez', texte: 'Partagez les frais et la route !' },
  ];

  constructor(private trajetService: TrajetService) {}

  ngOnInit(): void {
    this.trajetService.getTrajets().subscribe((trajets) => {
      this.nombreTrajets.set(trajets.length);
      // reduce : additionne les places libres de tous les trajets
      this.placesDisponibles.set(trajets.reduce((total, t) => total + (t.placesTotal - t.placesReservees), 0));
    });
  }
}
