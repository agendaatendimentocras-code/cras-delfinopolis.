import { useUIStore } from '../../stores/ui-store';
import { Button } from './Button';
import { Modal } from './Modal';

export function ConfirmDialog() {
  const { confirmDialog, closeConfirm } = useUIStore();
  const { open, title, message, onConfirm } = confirmDialog;

  const handleConfirm = () => {
    onConfirm?.();
    closeConfirm();
  };

  return (
    <Modal open={open} onClose={closeConfirm} title={title} size="sm">
      <p className="text-sm text-gray-600 mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={closeConfirm}>
          Cancelar
        </Button>
        <Button variant="danger" onClick={handleConfirm}>
          Confirmar
        </Button>
      </div>
    </Modal>
  );
}
