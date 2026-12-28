import { Component, Input } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { Reservation } from '../../models/reservation.model';
import { InitialesPipe } from '../../pipes/initiales.pipe';

// COMPOSANT ENFANT du tableau de bord "Mes réservations" (partie "réservations reçues").
@Component({
  selector: 'app-liste-passagers',
  imports: [TitleCasePipe, InitialesPipe],
  templateUrl: './liste-passagers.component.html',
})
export class ListePassagersComponent {
  @Input({ required: true }) passagers: Reservation[] = [];
}
