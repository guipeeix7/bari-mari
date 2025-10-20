
// peso-meta.component.ts
import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Chart, ChartConfiguration, ChartType } from 'chart.js/auto';
import { NgxMaskDirective, provideNgxMask } from 'ngx-mask';

interface WeightResults {
  pesoIdeal: string;
  excessoPeso: string;
  percPerdaExcesso: string;
  pesoMetaMin: string;
  pesoMetaMax: string;
  metasMensais: MetaMensal[];
  steps: string[];
}

interface MetaMensal {
  periodo: string;
  percentual: number;
  pesoMeta: number;
  perdaKg: number;
}

@Component({
  selector: 'app-peso-meta',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgxMaskDirective],
  providers: [provideNgxMask()],
  templateUrl: './peso-meta.component.html',
  styleUrls: ['./peso-meta.component.scss']
})
export class PesoMetaComponent implements OnInit {
  @ViewChild('progressChart') progressChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('monthlyChart') monthlyChartRef!: ElementRef<HTMLCanvasElement>;

  weightForm!: FormGroup;
  weightResults: WeightResults | null = null;
  showWeightDetails = false;
  pesoMedio = 0;

  private progressChart: Chart | null = null;
  private monthlyChart: Chart | null = null;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
    this.setupAutoCalculation();
  }

  private initForm(): void {
    this.weightForm = this.fb.group({
      pesoPreOp: ['', [Validators.required, Validators.min(0.1)]],
      pesoAtual: ['', [Validators.required, Validators.min(0.1)]],
      altura: ['', [Validators.required, Validators.min(0.1)]]
    });
  }

  private setupAutoCalculation(): void {
    this.weightForm.valueChanges.subscribe(() => {
      if (this.weightForm.valid) {
        setTimeout(() => this.calculateWeight(), 500);
      }
    });
  }

  calculateWeight(): void {
    if (this.weightForm.invalid) {
      return;
    }

    const pesoPreOp = this.parseValue(this.weightForm.value.pesoPreOp);
    const pesoAtual = this.parseValue(this.weightForm.value.pesoAtual);
    const altura = this.parseValue(this.weightForm.value.altura);

    if (!pesoPreOp || !pesoAtual || !altura || pesoPreOp <= 0 || pesoAtual <= 0 || altura <= 0) {
      return;
    }

    const pesoIdeal = 25 * altura * altura;
    const excessoPeso = pesoPreOp - pesoIdeal;
    const percPerdaExcesso = ((pesoPreOp - pesoAtual) / excessoPeso) * 100;
    const pesoMetaMin = pesoPreOp - (0.8 * excessoPeso);
    const pesoMetaMax = pesoPreOp - (0.7 * excessoPeso);
    const pesoMedio = (pesoMetaMax+pesoMetaMin)/2; 
    const perdaEsperada = Math.abs(pesoAtual-pesoMedio); 

    const metasMensaisBase = [
      { periodo: '1 mês', percentual: 20 },
      { periodo: '2 meses', percentual: 28 },
      { periodo: '3 meses', percentual: 38 },
      { periodo: '4 meses', percentual: 40 },
      { periodo: '5 meses', percentual: 48 },
      { periodo: '6 meses', percentual: 50 },
      { periodo: '7-9 meses', percentual: 60 },
      { periodo: '10-11 meses', percentual: 65 },
      { periodo: '12+ meses', percentual: 75 }
    ];

    const metasCalculadas: MetaMensal[] = metasMensaisBase.map(meta => ({
      periodo: meta.periodo,
      percentual: meta.percentual,
      pesoMeta: pesoPreOp - ((meta.percentual / 100) * excessoPeso),
      perdaKg: (meta.percentual / 100) * excessoPeso
    }));

    this.weightResults = {
      pesoIdeal: pesoIdeal.toFixed(1),
      excessoPeso: excessoPeso.toFixed(1),
      percPerdaExcesso: percPerdaExcesso.toFixed(1),
      pesoMetaMin: pesoMetaMin.toFixed(1),
      pesoMetaMax: pesoMetaMax.toFixed(1),
      metasMensais: metasCalculadas,
      steps: [
        `Peso ideal = 25 × ${altura.toFixed(2)} × ${altura.toFixed(2)} = ${pesoIdeal.toFixed(1)} kg`,
        `Excesso de peso = ${pesoPreOp.toFixed(1)} - ${pesoIdeal.toFixed(1)} = ${excessoPeso.toFixed(1)} kg`,
        `% perda do excesso = ((${pesoPreOp.toFixed(1)} - ${pesoAtual.toFixed(1)}) / ${excessoPeso.toFixed(1)}) × 100 = ${percPerdaExcesso.toFixed(1)}%`,
        `Peso meta final (70%) = ${pesoPreOp.toFixed(1)} - (0,7 × ${excessoPeso.toFixed(1)}) = ${pesoMetaMax.toFixed(1)} kg`,
        `Peso meta final (80%) = ${pesoPreOp.toFixed(1)} - (0,8 × ${excessoPeso.toFixed(1)}) = ${pesoMetaMin.toFixed(1)} kg`,
        `Peso Meta Final Médio = (${pesoMetaMax.toFixed(1)} + ${pesoMetaMin.toFixed(1)}) ÷ 2 = ${pesoMedio.toFixed(1)} kg`,
        `${((pesoAtual - pesoMedio) < 0) ? 'Perda acima do esperado' : 'Quanto falta perder'} = ${pesoAtual} - ((${pesoMetaMax.toFixed(1)} + ${pesoMetaMin.toFixed(1)}) ÷ 2) = ${perdaEsperada.toFixed(1)} kg`
      ]
    };

    // Atualizar gráficos após um pequeno delay para garantir que os elementos existam
    setTimeout(() => {
      this.createCharts(pesoPreOp, pesoAtual, parseFloat(this.weightResults!.pesoIdeal));
    }, 100);
  }

  private createCharts(pesoPreOp: number, pesoAtual: number, pesoIdeal: number): void {
    this.createProgressChart(pesoPreOp, pesoAtual, pesoIdeal);
    this.createMonthlyChart();
  }

  private createProgressChart(pesoPreOp: number, pesoAtual: number, pesoIdeal: number): void {
    if (this.progressChart) {
      this.progressChart.destroy();
    }

    if (!this.progressChartRef?.nativeElement) return;

    const ctx = this.progressChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    this.pesoMedio = ((Number(this.weightResults?.pesoMetaMax) + Number(this.weightResults?.pesoMetaMin))/2)

    this.progressChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Quanto já perdeu', (pesoAtual - this.pesoMedio) < 0 ? 'Perda acima do esperado' : 'Quanto falta perder'],
        datasets: [{
          data: [pesoPreOp - pesoAtual, Math.abs(pesoAtual - this.pesoMedio)],
          backgroundColor: [
            'rgba(240, 147, 251, 0.8)',
            (pesoAtual - this.pesoMedio) < 0 ? 'rgba(144, 238, 144, 1)' : 'rgba(255, 153, 153, 1)' 
          ],
          borderColor: [
            'rgba(240, 147, 251, 1)',
            (pesoAtual - this.pesoMedio) < 0 ? 'rgba(144, 238, 144, 1)' : 'rgba(255, 153, 153, 1)' 
            
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 15,
              font: {
                size: 12,
                weight: 'bold'
              }
            }
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                return `${context.label}: ${context.parsed.toFixed(1)} kg`;
              }
            }
          }
        }
      }
    });
  }

  private createMonthlyChart(): void {
    if (this.monthlyChart) {
      this.monthlyChart.destroy();
    }

    if (!this.monthlyChartRef?.nativeElement || !this.weightResults) return;

    const ctx = this.monthlyChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    const labels = this.weightResults.metasMensais.map(m => m.periodo);
    const pesos = this.weightResults.metasMensais.map(m => m.pesoMeta);

    this.monthlyChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Peso Meta (kg)',
          data: pesos,
          borderColor: 'rgba(102, 126, 234, 1)',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointBackgroundColor: 'rgba(102, 126, 234, 1)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(26, 32, 44, 0.95)',
            padding: 12,
            titleFont: {
              size: 14,
              weight: 'bold'
            },
            bodyFont: {
              size: 13
            },
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            },
            ticks: {
              callback: (value) => `${value} kg`
            }
          },
          x: {
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  private parseValue(value: string | number): number {
    if (typeof value === 'number') return value;
    return parseFloat(value.toString().replace(',', '.'));
  }

  toggleWeightDetails(): void {
    this.showWeightDetails = !this.showWeightDetails;
  }
}