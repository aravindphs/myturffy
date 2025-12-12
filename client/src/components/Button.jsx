import React from 'react';

const Button = ({ children, onClick, variant = 'primary', className = '' }) => {
    const baseStyle = "px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 transform active:scale-95 flex items-center justify-center";

    const variants = {
        primary: "bg-primary text-white hover:bg-green-600 shadow-md shadow-green-200 hover:shadow-lg hover:shadow-green-300",
        secondary: "bg-gray-100 text-dark hover:bg-gray-200",
        outline: "border-2 border-primary text-primary hover:bg-primary hover:text-white"
    };

    return (
        <button
            onClick={onClick}
            className={`${baseStyle} ${variants[variant]} ${className}`}
        >
            {children}
        </button>
    );
};

export default Button;
