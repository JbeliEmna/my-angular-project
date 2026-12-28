import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Point d'entrée : on démarre l'application avec le composant racine "App"
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
