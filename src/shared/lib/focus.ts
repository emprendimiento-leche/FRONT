/**
 * Lleva el foco al primer campo con error del formulario (`aria-invalid="true"`).
 * Se difiere un ciclo para que React ya haya pintado los errores.
 */
export function enfocarPrimerError(raiz: ParentNode | null | undefined): void {
  if (!raiz) return;
  setTimeout(() => {
    raiz.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, 0);
}
