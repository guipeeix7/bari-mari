import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalculosBariatricosComponent } from './calculos-bariatricos.component';

describe('CalculosBariatricosComponent', () => {
  let component: CalculosBariatricosComponent;
  let fixture: ComponentFixture<CalculosBariatricosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalculosBariatricosComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CalculosBariatricosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
