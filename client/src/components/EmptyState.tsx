import React from 'react';

const EmptyState: React.FC<{ onReset: () => void }> = ({ onReset }) => {
    return (
        <div className="empty-state">
            <div className="empty-icon">📍</div>
            <h3>No listings found</h3>
            <p>Try searching for something else or broadening your area.</p>
            <button onClick={onReset} className="reset-button">Clear Filters</button>
            <style>{`
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px;
          text-align: center;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          border: 1px dashed rgba(255, 255, 255, 0.2);
          margin-top: 20px;
        }
        .empty-icon {
          font-size: 3rem;
          margin-bottom: 10px;
        }
        .empty-state h3 {
          margin: 0;
          font-size: 1.5rem;
          color: #fff;
        }
        .empty-state p {
          color: rgba(255, 255, 255, 0.6);
          margin-bottom: 20px;
        }
        .reset-button {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: background 0.2s;
        }
        .reset-button:hover {
          background: #2563eb;
        }
      `}</style>
        </div>
    );
};

export default EmptyState;
