import React, { useState } from 'react';
import { X, Image as ImageIcon, Plus } from 'lucide-react';

const ImageUpload = ({ images, setImages }) => {
    const [urlInput, setUrlInput] = useState('');

    const handleAdd = (e) => {
        e.preventDefault();
        if (urlInput.trim()) {
            setImages([...images, urlInput.trim()]);
            setUrlInput('');
        }
    };

    const handleRemove = (index) => {
        const newImages = images.filter((_, i) => i !== index);
        setImages(newImages);
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);

        files.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImages(prev => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
        });
    };

    return (
        <div>
            <div className="flex items-center space-x-2 mb-4">
                <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="Paste image URL here..."
                    className="flex-1 border border-gray-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                    onClick={handleAdd}
                    type="button"
                    className="bg-primary text-white p-3 rounded-xl hover:bg-green-600 transition-colors"
                >
                    <Plus className="w-5 h-5" />
                </button>
            </div>

            <div className="mb-4">
                <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-full file:border-0
                      file:text-sm file:font-semibold
                      file:bg-green-50 file:text-green-700
                      hover:file:bg-green-100
                    "
                />
                <p className="text-xs text-gray-400 mt-1">Supported: JPG, PNG (Max 5MB)</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.map((img, index) => (
                    <div key={index} className="relative group aspect-video bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                        <img src={img} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                        <button
                            type="button"
                            onClick={() => handleRemove(index)}
                            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                ))}

                {/* Empty State / Placeholder */}
                {images.length === 0 && (
                    <div className="col-span-2 md:col-span-4 flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 text-gray-400">
                        <ImageIcon className="w-8 h-8 mb-2" />
                        <span className="text-sm">No images added yet</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageUpload;
