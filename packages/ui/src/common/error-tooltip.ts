import tippy, { type Placement } from 'tippy.js';

const klass = 'has-error';

type ErrorTooltip = string | { message?: string; placement: Placement };

export function error(node: HTMLElement, initialError?: ErrorTooltip) {
  const t = tippy(node, {
    placement: typeof initialError === 'object' ? initialError.placement : 'right',
    theme: 'light-red border',
    trigger: 'manual',
    hideOnClick: false,
    interactive: true,
  });

  function update(newError?: ErrorTooltip) {
    const message = typeof newError === 'object' ? newError.message : newError;
    if (message) {
      t.setContent(message);
      t.show();
      node.classList.add(klass);
    } else {
      t.hide();
      node.classList.remove(klass);
    }
  }

  update(initialError);

  return {
    update,
    destroy: t.destroy,
  };
}
