import React from 'react';

interface ImageViewerModalProps {
  imageSrc: string | null;
  onClose: () => void;
}

export const ImageViewerModal: React.FC<ImageViewerModalProps> = ({ imageSrc, onClose }) => {
  if (!imageSrc) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn cursor-pointer"
    >
      <button
        onClick={onClose}
        className="absolute top-6 right-6 w-10 h-10 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-white flex items-center justify-center transition-colors z-10"
      >
        <i className="fas fa-times text-xl"></i>
      </button>

      <img
        src={imageSrc}
        alt="Movie Preview"
        className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl border border-neutral-800"
      />
    </div>
  );
};
