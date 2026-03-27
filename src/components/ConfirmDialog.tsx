import { X } from 'lucide-react';

type Props = {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmText = '确定',
  cancelText = '取消',
  danger,
  onConfirm,
  onCancel,
}: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-on-surface/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest shadow-xl border border-outline-variant/15 p-6 relative">
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-4 right-4 rounded-lg p-1 text-on-surface-variant hover:bg-surface-container"
          aria-label="关闭"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 id="confirm-dialog-title" className="font-headline text-xl font-bold text-on-surface pr-8 mb-2">
          {title}
        </h2>
        {description && (
          <p className="text-sm text-on-surface-variant leading-relaxed mb-6">{description}</p>
        )}
        <div className="flex flex-col-reverse sm:flex-row gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-xl font-semibold text-on-surface bg-surface-container hover:bg-surface-container-high transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-5 py-2.5 rounded-xl font-bold text-white transition-colors ${
              danger
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-primary hover:bg-primary-dim'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
