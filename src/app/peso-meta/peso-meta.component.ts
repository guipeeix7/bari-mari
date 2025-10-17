// peso-meta.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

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
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './peso-meta.component.html',
  styleUrls: ['./peso-meta.component.scss']
})
export class PesoMetaComponent implements OnInit {
  weightForm!: FormGroup;
  weightResults: WeightResults | null = null;
  showWeightDetails = false;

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
        `Peso meta final (80%) = ${pesoPreOp.toFixed(1)} - (0,8 × ${excessoPeso.toFixed(1)}) = ${pesoMetaMin.toFixed(1)} kg`
      ]
    };
  }

  private parseValue(value: string | number): number {
    if (typeof value === 'number') return value;
    return parseFloat(value.toString().replace(',', '.'));
  }

  toggleWeightDetails(): void {
    this.showWeightDetails = !this.showWeightDetails;
  }
}