import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Notification {
  texte: string;
  type: 'succes' | 'erreur';
}

// Service PARTAGÉ entre composants : n'importe quelle page peut afficher
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private notification = new BehaviorSubject<Notification | null>(null);
  notification$ = this.notification.asObservable();

  afficher(texte: string, type: 'succes' | 'erreur' = 'succes'): void {
    this.notification.next({ texte, type });
    // le message disparaît automatiquement après 3 secondes
    setTimeout(() => this.fermer(), 3000);
  }

  fermer(): void {
    this.notification.next(null);
  }
}
