import React from 'react';
import './ListingCard.css';

import { contactListing, createEscrow } from '../api';

interface ListingCardProps {
    listing: any;
    score: number;
}

const ListingCard: React.FC<ListingCardProps> = ({ listing, score }) => {
    const { id, type, location, owner, attributes } = listing;

    // Helper to extract a display title
    const getTitle = () => {
        if (attributes?.title) return attributes.title;
        if (attributes?.skills) return `Expert in ${attributes.skills.join(', ')}`;
        return type.replace('_', ' ');
    };

    const handleContact = async () => {
        try {
            const { redirectUrl } = await contactListing(id);
            window.open(redirectUrl, '_blank');
        } catch (e) {
            alert('Failed to connect. Please try again.');
            console.error(e);
        }
    };

    const handleEscrow = async () => {
        const amount = attributes?.pricing ? parseInt(attributes.pricing) : 5000;
        if (!confirm(`Securely hold NGN${amount} in Escrow for this service?`)) return;

        try {
            const res = await createEscrow(owner.id, amount, id); // using listing ID as interaction ref for now
            alert(`Escrow Created! Ref: ${res.id}\nStatus: ${res.status}`);
        } catch (e) {
            alert('Escrow failed. Ensure you are logged in.');
            console.error(e);
        }
    };

    const title = getTitle();
    const address = location?.address || 'Enugu';
    const ownerName = owner?.profile?.fullName || 'Verified Provider';

    return (
        <div className="listing-card">
            <div className="card-header">
                <h3>{title}</h3>
                <span className="score-badge">{Math.round(score)}% Match</span>
            </div>
            <p className="location">📍 {address}</p>
            <p className="owner">👤 {ownerName}</p>
            <div className="tags">
                {attributes?.skills?.map((skill: string) => (
                    <span key={skill} className="tag">{skill}</span>
                ))}
            </div>
            <div className="actions">
                <button className="contact-btn" onClick={handleContact}>
                    Chat on WhatsApp
                </button>
                <button className="escrow-btn" onClick={handleEscrow} style={{ marginLeft: '10px', backgroundColor: '#4CAF50' }}>
                    Pay Escrow
                </button>
            </div>
        </div>
    );
};


export default ListingCard;
