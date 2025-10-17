// dashboard.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  sidebarOpen = true;
  
  menuItems = [
    {
      id: 'protein',
      title: 'Meta Proteica',
      description: 'Calcule sua necessidade diária',
      icon: 'protein',
      route: '/dashboard/meta-proteica',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      id: 'weight',
      title: 'Peso Meta',
      description: 'Acompanhe seu progresso',
      icon: 'weight',
      route: '/dashboard/peso-meta',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    }
  ];

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }
}