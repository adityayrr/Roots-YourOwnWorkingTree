import Modal from './Modal'

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'Confirm Delete'}>
      <p className="text-textSecondary mb-6">{message || 'Are you sure? This action cannot be undone.'}</p>
      <div className="flex justify-end gap-3">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm text-textSecondary hover:text-textPrimary border border-border rounded-md transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 text-sm text-white bg-priorityHigh hover:bg-red-600 rounded-md transition-colors"
        >
          Delete
        </button>
      </div>
    </Modal>
  )
}
