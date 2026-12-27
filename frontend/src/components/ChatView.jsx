import { MessageCircle, ArrowRight } from 'lucide-react';

export default function ChatView({ onGoSocial }) {
  return (
    <div className="section-page">
      <div className="empty-state" style={{ margin: 0 }}>
        <MessageCircle size={38} color="var(--accent-blue-bright)" style={{ margin: '0 auto' }} />
        <h3>Community Chat — Coming Soon</h3>
        <p style={{ maxWidth: 320, margin: '8px auto 16px' }}>
          To keep the database strictly limited to the two required MongoDB collections
          (<strong>users</strong> and <strong>posts</strong>), direct messages are reserved for a
          future release. Chat directly in post comments right now!
        </p>
        <button
          type="button"
          className="follow-btn"
          style={{ padding: '9px 18px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={onGoSocial}
        >
          <span>Join Conversations in Social</span>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
