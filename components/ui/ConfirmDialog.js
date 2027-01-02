"use client";

import Button from "./Button";
import Modal from "./Modal";

export default function ConfirmDialog({ open, title, message, onConfirm, onClose, busy }) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <p className="text-sm">{message}</p>
      <div className="mt-5 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} disabled={busy}>Confirm</Button>
      </div>
    </Modal>
  );
}
