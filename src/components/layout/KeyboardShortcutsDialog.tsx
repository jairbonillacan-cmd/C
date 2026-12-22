import type { RefObject } from "react";
import { closeModal } from "devand-ui";
import { useAccessibleDialogRef } from "../../hooks/useDevandUI";

interface KeyboardShortcutsDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
}

const SHORTCUT_GROUPS: Array<{
  title: string;
  items: Array<{ keys: string; desc: string }>;
}> = [
  {
    title: "Laboratorio de Tonos (HVPT)",
    items: [
      { keys: "R", desc: "Repetir audio de la palabra actual" },
      { keys: "H", desc: "Oír solo contorno melódico F0" },
      { keys: "1 – 4", desc: "Seleccionar par tonal" },
      { keys: "Enter", desc: "Avanzar al siguiente par" },
    ],
  },
  {
    title: "SRS Multimodal (FSRS-6)",
    items: [
      { keys: "P", desc: "Mostrar pista suave de componentes/tonos antes de revelar" },
      { keys: "Espacio / Enter", desc: "Revelar respuesta de la tarjeta" },
      { keys: "R", desc: "Reproducir audio o frase contextual" },
      { keys: "1 – 4", desc: "Calificar recuperación (1 Otra vez · 2 Difícil · 3 Bien · 4 Fácil)" },
      { keys: "Z", desc: "Deshacer el último repaso (restaura estado FSRS)" },
    ],
  },
  {
    title: "Consolidación Nocturna y Global",
    items: [
      { keys: "Espacio / Enter", desc: "Revelar tarjeta nocturna" },
      { keys: "1 / 3", desc: "Repasar mañana (1) o Recordado (3)" },
      { keys: "?", desc: "Abrir o cerrar esta guía de atajos" },
      { keys: "Esc", desc: "Cerrar cualquier modal abierto" },
    ],
  },
];

export function KeyboardShortcutsDialog({ dialogRef }: KeyboardShortcutsDialogProps) {
  useAccessibleDialogRef(dialogRef);

  return (
    <dialog
      ref={dialogRef}
      className="du-dialog du-dialog--stage"
      aria-labelledby="shortcuts-modal-title"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="c-modal-card simple-container direction-column gap-12" style={{ inlineSize: "min(92dvw, 560px)" }}>
        <div className="simple-container justify-between align-center gap-12">
          <div>
            <span className="label-small primary-text">FLUJO SIN FRICCIÓN</span>
            <h1 id="shortcuts-modal-title" className="title-large" style={{ margin: 0 }}>
              Atajos de teclado
            </h1>
          </div>
          <button
            type="button"
            className="style-6 rounded"
            onClick={() => dialogRef.current && void closeModal(dialogRef.current)}
          >
            Cerrar
          </button>
        </div>

        <div className="simple-container direction-column gap-8">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="content-box surface-container padding-12 gap-6">
              <strong className="title-small">{group.title}</strong>
              <ul className="c-shortcut-list">
                {group.items.map((item) => (
                  <li key={`${group.title}-${item.keys}`} className="c-shortcut-row">
                    <span className="body-small on-surface-variant-text">{item.desc}</span>
                    <kbd className="c-kbd">{item.keys}</kbd>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </dialog>
  );
}
