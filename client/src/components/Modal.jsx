import { X } from 'lucide-react'

export default function Modal({ isOpen, onClose, title, maxWidth = 'max-w-lg', children }) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/75" onClick={onClose} />
      <div
        className={`relative bg-[#121614] border border-[#242E28] rounded-xl w-full ${maxWidth} p-6 max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#242E28]">
          <h2 className="text-lg font-brand font-bold uppercase tracking-wider text-[#EAEFEA]">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-[#8F9E94] hover:text-[#EAEFEA] p-1 rounded hover:bg-[#161B18] transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
