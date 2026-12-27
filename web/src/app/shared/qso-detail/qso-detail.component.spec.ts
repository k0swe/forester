import { TestBed } from '@angular/core/testing';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { HamlibService } from 'ngx-kel-agent';
import { vi } from 'vitest';

import { LocationService } from '../../services/location.service';
import { QsoService } from '../../services/qso.service';
import { QsoDetailComponent } from './qso-detail.component';

describe('QSO save shortcuts', () => {
  function setup() {
    TestBed.configureTestingModule({
      imports: [QsoDetailComponent],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: { qso: { mode: 'CW', freq: 7.03 } },
        },
        { provide: MatDialogRef, useValue: {} },
        { provide: QsoService, useValue: {} },
        { provide: LocationService, useValue: {} },
        { provide: HamlibService, useValue: {} },
      ],
    }).overrideComponent(QsoDetailComponent, {
      set: {
        imports: [MatButton],
        templateUrl: undefined,
        template: `
          <textarea></textarea>
          <button mat-raised-button #saveButton disabled>Save</button>
        `,
      },
    });
    const fixture = TestBed.createComponent(QsoDetailComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.save = vi.fn();
    const field = fixture.nativeElement.querySelector('textarea');
    function enter(options: KeyboardEventInit) {
      const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
        ...options,
      });
      field.dispatchEvent(event);
      return event;
    }
    return { component, enter };
  }

  it('saves on Ctrl+Enter or Cmd+Enter and leaves plain Enter alone', () => {
    const { component, enter } = setup();
    component.saveButton.disabled = false;
    expect(enter({}).defaultPrevented).toBe(false);
    expect(component.save).not.toHaveBeenCalled();
    expect(enter({ ctrlKey: true }).defaultPrevented).toBe(true);
    expect(enter({ metaKey: true }).defaultPrevented).toBe(true);
    expect(component.save).toHaveBeenCalledTimes(2);
  });

  it('ignores disabled saves, key repeats, composition and deletion', () => {
    const { component, enter } = setup();
    enter({ ctrlKey: true });
    component.saveButton.disabled = false;
    enter({ ctrlKey: true, repeat: true });
    enter({ metaKey: true, isComposing: true });
    component.startDelete = true;
    enter({ metaKey: true });
    expect(component.save).not.toHaveBeenCalled();
  });
});
