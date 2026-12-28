import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, throwError } from 'rxjs';
import { Utilisateur } from '../models/utilisateur.model';
import { Trajet } from '../models/trajet.model';

const CLE_STOCKAGE = 'covoit-utilisateur';

// SERVICE D'AUTHENTIFICATION (partagé par toute l'application)
// - inscription / connexion / déconnexion

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:3000/utilisateurs';

 
  utilisateur = signal<Utilisateur | null>(this.lireStockage());

  // computed : vaut true dès qu'un utilisateur est connecté
  estConnecte = computed(() => this.utilisateur() !== null);

  constructor(private http: HttpClient) {}

  // INSCRIPTION
  inscription(nouvel: Utilisateur): Observable<Utilisateur> {
    return this.http.get<Utilisateur[]>(`${this.apiUrl}?email=${nouvel.email}`).pipe(
      // switchMap : enchaîne une 2e requête HTTP après la 1re
      switchMap((existants) => {
        if (existants.length > 0) {
          return throwError(() => new Error('Cet email est déjà utilisé.'));
        }
        return this.http.post<Utilisateur>(this.apiUrl, nouvel);
      }),
      map((cree) => this.enregistrerSession(cree))
    );
  }

  // CONNEXION :
  connexion(email: string, motDePasse: string): Observable<Utilisateur> {
    return this.http
      .get<Utilisateur[]>(`${this.apiUrl}?email=${email}&motDePasse=${motDePasse}`)
      .pipe(
        map((resultats) => {
          if (resultats.length === 0) {
            throw new Error('Email ou mot de passe incorrect.');
          }
          return this.enregistrerSession(resultats[0]);
        })
      );
  }

  // DÉCONNEXION : 
  deconnexion(): void {
    localStorage.removeItem(CLE_STOCKAGE);
    this.utilisateur.set(null);
  }
  get idUtilisateur(): number | null {
    return this.utilisateur()?.id ?? null;
  }

  // RÈGLE UNIQUE DES DROITS (utilisée partout dans l'application) :
  // true seulement si l'utilisateur connecté est celui qui a PUBLIÉ le trajet.


  estProprietaire(trajet: Trajet | null | undefined): boolean {
    const id = this.idUtilisateur;
    if (!trajet || id === null) return false; 
    return Number(trajet.conducteurId) === Number(id);
  }

  // Sauvegarde l'utilisateur (SANS le mot de passe) dans le signal et le localStorage
  private enregistrerSession(utilisateur: Utilisateur): Utilisateur {
    const { motDePasse, ...sansMotDePasse } = utilisateur;
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(sansMotDePasse));
    this.utilisateur.set(sansMotDePasse);
    return sansMotDePasse;
  }

  private lireStockage(): Utilisateur | null {
    const texte = localStorage.getItem(CLE_STOCKAGE);
    return texte ? JSON.parse(texte) : null;
  }
}
