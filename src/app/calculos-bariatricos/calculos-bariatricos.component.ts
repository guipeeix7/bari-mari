// calculos-bariatricos.component.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

interface ProteinResults {
  pesoIdeal: string;
  imcAtual: string;
  metaProteicaMin: string;
  metaProteicaMax: string;
  steps: string[];
}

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
  selector: 'app-calculos-bariatricos',
  templateUrl: './calculos-bariatricos.component.html',
  styleUrls: ['./calculos-bariatricos.component.scss'],
  standalone: true,
  imports:[ ReactiveFormsModule, CommonModule]
})
export class CalculosBariatricosComponent implements OnInit {
  proteinForm!: FormGroup;
  weightForm!: FormGroup;
  
  proteinResults: ProteinResults | null = null;
  weightResults: WeightResults | null = null;
  
  showProteinDetails = false;
  showWeightDetails = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForms();
    this.setupAutoCalculation();
  }

  private initForms(): void {
    this.proteinForm = this.fb.group({
      peso: ['', [Validators.required, Validators.min(0.1)]],
      altura: ['', [Validators.required, Validators.min(0.1)]]
    });

    this.weightForm = this.fb.group({
      pesoPreOp: ['', [Validators.required, Validators.min(0.1)]],
      pesoAtual: ['', [Validators.required, Validators.min(0.1)]],
      altura: ['', [Validators.required, Validators.min(0.1)]]
    });
  }

  private setupAutoCalculation(): void {
    this.proteinForm.valueChanges.subscribe(() => {
      if (this.proteinForm.valid) {
        setTimeout(() => this.calculateProtein(), 500);
      }
    });

    this.weightForm.valueChanges.subscribe(() => {
      if (this.weightForm.valid) {
        setTimeout(() => this.calculateWeight(), 500);
      }
    });
  }

  calculateProtein(): void {
    if (this.proteinForm.invalid) {
      alert('Por favor, preencha todos os campos corretamente.');
      return;
    }

    const peso = this.parseValue(this.proteinForm.value.peso);
    const altura = this.parseValue(this.proteinForm.value.altura);

    if (!peso || !altura || peso <= 0 || altura <= 0) {
      return;
    }

    const pesoIdealBase = 25 * altura * altura;
    const imcAtual = peso / (altura * altura);
    const pesoIdeal = imcAtual <= 25 ? peso : pesoIdealBase;
    const metaProteicaMin = 1.5 * pesoIdeal;
    const metaProteicaMax = 2.0 * pesoIdeal;

    this.proteinResults = {
      pesoIdeal: pesoIdeal.toFixed(1),
      imcAtual: imcAtual.toFixed(1),
      metaProteicaMin: metaProteicaMin.toFixed(1),
      metaProteicaMax: metaProteicaMax.toFixed(1),
      steps: [
        `Peso ideal base = 25 × ${altura.toFixed(2)} × ${altura.toFixed(2)} = ${pesoIdealBase.toFixed(1)} kg`,
        `IMC atual = ${peso.toFixed(1)} / (${altura.toFixed(2)} × ${altura.toFixed(2)}) = ${imcAtual.toFixed(1)}`,
        imcAtual <= 25 
          ? `IMC ≤ 25, então peso ideal = peso atual = ${peso.toFixed(1)} kg`
          : `IMC > 25, então peso ideal = ${pesoIdealBase.toFixed(1)} kg`,
        `Meta proteica mínima = 1,5 × ${pesoIdeal.toFixed(1)} = ${metaProteicaMin.toFixed(1)} g`,
        `Meta proteica máxima = 2,0 × ${pesoIdeal.toFixed(1)} = ${metaProteicaMax.toFixed(1)} g`
      ]
    };
  }

  calculateWeight(): void {
    if (this.weightForm.invalid) {
      alert('Por favor, preencha todos os campos corretamente.');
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

  toggleProteinDetails(): void {
    this.showProteinDetails = !this.showProteinDetails;
  }

  toggleWeightDetails(): void {
    this.showWeightDetails = !this.showWeightDetails;
  }
}