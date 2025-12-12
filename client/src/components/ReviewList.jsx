import React from 'react';
import { Star, User } from 'lucide-react';

const ReviewList = ({ reviews }) => {
    if (!reviews || reviews.length === 0) {
        return (
            <div className="text-center py-8 bg-gray-50 rounded-xl">
                <p className="text-gray-500">No reviews yet. Be the first to review!</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {reviews.map((review) => (
                <div key={review._id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                            <div className="bg-gray-100 p-2 rounded-full">
                                <User className="w-4 h-4 text-gray-500" />
                            </div>
                            <div>
                                <p className="font-bold text-sm text-dark">{review.user ? review.user.name : 'Unknown User'}</p>
                                <p className="text-xs text-gray-400">{new Date(review.date).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <div className="flex">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    className={`w-4 h-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                                />
                            ))}
                        </div>
                    </div>
                    <p className="text-gray-600 text-sm">{review.comment}</p>
                </div>
            ))}
        </div>
    );
};

export default ReviewList;
