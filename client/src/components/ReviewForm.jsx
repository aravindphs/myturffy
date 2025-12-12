import React, { useState } from 'react';
import { Star } from 'lucide-react';
import Button from './Button';

const ReviewForm = ({ turfId, onReviewAdded }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [hover, setHover] = useState(0);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) return alert('Please select a rating');

        setLoading(true);
        const token = localStorage.getItem('token');

        try {
            const res = await fetch('http://localhost:5000/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({ turfId, rating, comment })
            });

            if (res.ok) {
                const newReview = await res.json();
                onReviewAdded(newReview);
                setRating(0);
                setComment('');
            } else {
                const data = await res.json();
                alert(data.msg || 'Failed to submit review');
            }
        } catch (err) {
            console.error(err);
            alert('Error submitting review');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-8">
            <h3 className="font-bold text-lg mb-4 text-dark">Write a Review</h3>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                <div className="flex gap-1">
                    {[...Array(5)].map((_, index) => {
                        const starValue = index + 1;
                        return (
                            <button
                                type="button"
                                key={index}
                                className={`transition-colors duration-200 ${starValue <= (hover || rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                                onClick={() => setRating(starValue)}
                                onMouseEnter={() => setHover(starValue)}
                                onMouseLeave={() => setHover(0)}
                            >
                                <Star className={`w-8 h-8 ${starValue <= (hover || rating) ? 'fill-current' : ''}`} />
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Review</label>
                <textarea
                    className="w-full border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-sans"
                    rows="3"
                    placeholder="Tell us about your experience..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                ></textarea>
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={loading}>
                    {loading ? 'Submitting...' : 'Post Review'}
                </Button>
            </div>
        </form>
    );
};

export default ReviewForm;
