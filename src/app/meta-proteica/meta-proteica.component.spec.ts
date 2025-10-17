import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetaProteicaComponent } from './meta-proteica.component';

describe('MetaProteicaComponent', () => {
  let component: MetaProteicaComponent;
  let fixture: ComponentFixture<MetaProteicaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetaProteicaComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MetaProteicaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
