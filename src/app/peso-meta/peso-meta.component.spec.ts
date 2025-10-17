import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PesoMetaComponent } from './peso-meta.component';

describe('PesoMetaComponent', () => {
  let component: PesoMetaComponent;
  let fixture: ComponentFixture<PesoMetaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PesoMetaComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PesoMetaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
