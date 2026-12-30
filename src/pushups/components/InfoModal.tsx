import { useEffect } from 'react'
import '../../styles/pushups/info-modal.css'

type InfoModalProps = {
  onClose: () => void
}

function InfoModal({ onClose }: InfoModalProps) {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="info-modal__overlay" role="presentation" onClick={onClose}>
      <div
        className="info-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="info-modal__header">
          <h2 className="info-modal__title" id="info-modal-title">
            365 Pushups Challenge
          </h2>
          <button type="button" className="info-modal__close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <ol className="info-modal__steps">
          <li>The challenge starts on January 1st, 2027, and runs for the whole year: 1 pushup on day one, growing by 1 each day, up to 365 on Dec 31st.</li>
          <li>Each day has a target shown on your dashboard — that's how many pushups you need to do today.</li>
          <li>Do your pushups, then enter the amount and hit Submit to log it.</li>
          <li>Hit the daily target to mark the day as completed.</li>
          <li>Check the leaderboard to see how you compare with everyone else doing the challenge.</li>
        </ol>

        <p className="info-modal__footer">
          Made by{' '}
          <a href="https://oskott.com" target="_blank" rel="noopener noreferrer">
            oskott
          </a>
        </p>
      </div>
    </div>
  )
}

export default InfoModal
