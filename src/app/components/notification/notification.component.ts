import { Component } from '@angular/core';
import { AsyncPipe, NgClass } from '@angular/common';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-notification',
  imports: [AsyncPipe, NgClass],
  templateUrl: './notification.component.html',
})
export class NotificationComponent {
  notification$;


  constructor(public notificationService: NotificationService) {
    this.notification$ = this.notificationService.notification$;
  }
}
