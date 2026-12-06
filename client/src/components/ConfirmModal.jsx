import Modal from './Modal'

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'Confirm Delete'} maxWidth="max-w-md">
      <p className="font-mono text-xs text-[#8F9E94] leading-relaxed mb-6">
        {message || 'Are you sure? This action cannot be undone.'}
      </p>
      <div className="flex justify-end gap-3 font-mono text-xs">
        <button
          onClick={onClose}
          className="px-4 py-2 text-[#8F9E94] hover:text-[#EAEFEA] bg-[#161B18] border border-[#242E28] rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 text-[#EAEFEA] font-semibold bg-[#A85A4A] hover:bg-[#b86757] rounded-lg transition-colors"
        >
          Delete
        </button>
      </div>
    </Modal>
  )
}
