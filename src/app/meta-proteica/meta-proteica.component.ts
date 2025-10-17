// meta-proteica.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

interface ProteinResults {
  pesoIdeal: string;
  imcAtual: string;
  metaProteicaMin: string;
  metaProteicaMax: string;
  steps: string[];
}

@Component({
  selector: 'app-meta-proteica',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './meta-proteica.component.html',
  styleUrls: ['./meta-proteica.component.scss']
})
export class MetaProteicaComponent implements OnInit {
  proteinForm!: FormGroup;
  proteinResults: ProteinResults | null = null;
  showProteinDetails = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
    this.setupAutoCalculation();
  }

  private initForm(): void {
    this.proteinForm = this.fb.group({
      peso: ['', [Validators.required, Validators.min(0.1)]],
      altura: ['', [Validators.required, Validators.min(0.1)]]
    });
  }

  private setupAutoCalculation(): void {
    this.proteinForm.valueChanges.subscribe(() => {
      if (this.proteinForm.valid) {
        setTimeout(() => this.calculateProtein(), 500);
      }
    });
  }

  calculateProtein(): void {
    if (this.proteinForm.invalid) {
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

  private parseValue(value: string | number): number {
    if (typeof value === 'number') return value;
    return parseFloat(value.toString().replace(',', '.'));
  }

  toggleProteinDetails(): void {
    this.showProteinDetails = !this.showProteinDetails;
  }
}