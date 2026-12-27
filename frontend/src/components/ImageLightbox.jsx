export default function ImageLightbox({ imageUrl, onClose }) {
  if (!imageUrl) return null;
  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <img
        src={imageUrl}
        alt="Full preview"
        className="lightbox-img"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
