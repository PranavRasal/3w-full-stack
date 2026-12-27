import { useRef, useState } from 'react';
import { ImagePlus, Link as LinkIcon, Loader2, Rocket, X } from 'lucide-react';
import { compressImageFile } from '../utils/imageHelpers';

export default function CreatePostModal({ isOpen, onClose, onSubmit }) {
  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadedImage, setUploadedImage] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isBoosted, setIsBoosted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const activePreview = uploadedImage || imageUrl.trim();

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    try {
      const dataUrl = await compressImageFile(file);
      setUploadedImage(dataUrl);
      setImageUrl('');
      setShowUrlInput(false);
    } catch (err) {
      setError(err.message);
    } finally {
      e.target.value = '';
    }
  }

  function clearImage() {
    setUploadedImage('');
    setImageUrl('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const finalText = text.trim();
    const finalImage = uploadedImage || imageUrl.trim();

    if (!finalText && !finalImage) {
      setError('Please write some text, attach an image, or both.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({ text: finalText, image: finalImage, isBoosted });
      setText('');
      setImageUrl('');
      setUploadedImage('');
      setShowUrlInput(false);
      setIsBoosted(false);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not publish post.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Create Post</h2>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="post-text">
              What&apos;s on your mind? (optional if adding an image)
            </label>
            <textarea
              id="post-text"
              className="form-textarea"
              placeholder="Share an update, thought, or question..."
              maxLength={2000}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          <div className="form-group">
            <div className="image-upload-row">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              <button
                type="button"
                className="upload-chip-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={16} />
                <span>Upload Image</span>
              </button>

              <button
                type="button"
                className="upload-chip-btn"
                onClick={() => {
                  setShowUrlInput((prev) => !prev);
                  if (uploadedImage) setUploadedImage('');
                }}
              >
                <LinkIcon size={16} />
                <span>Image URL</span>
              </button>
            </div>

            {showUrlInput && (
              <input
                type="url"
                className="form-input"
                style={{ marginTop: 10 }}
                placeholder="https://example.com/photo.jpg"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setUploadedImage('');
                }}
              />
            )}

            {activePreview && (
              <div className="preview-box">
                <img src={activePreview} alt="Upload preview" />
                <button
                  type="button"
                  className="preview-remove-btn"
                  onClick={clearImage}
                  aria-label="Remove image"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          <label className="boost-toggle">
            <span className="boost-toggle-label">
              <Rocket size={16} />
              <span>Boost this post to top of feed</span>
            </span>
            <input
              type="checkbox"
              checked={isBoosted}
              onChange={(e) => setIsBoosted(e.target.checked)}
            />
          </label>

          <button type="submit" className="primary-btn" disabled={submitting}>
            {submitting && <Loader2 size={16} className="spin" />}
            <span>Publish Post (+10 Pts)</span>
          </button>
        </form>
      </div>
    </div>
  );
}
