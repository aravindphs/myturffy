import React, { useEffect } from 'react';

const SocialLogin = ({ onSuccess, onError }) => {

    useEffect(() => {
        const handleCredentialResponse = (response) => {
            console.log("Encoded JWT ID token: " + response.credential);
            if (response.credential) {
                onSuccess('google', { token: response.credential });
            }
        };

        const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

        if (window.google && clientId) {
            window.google.accounts.id.initialize({
                client_id: clientId,
                callback: handleCredentialResponse
            });

            const parentDiv = document.getElementById("googleSignInDiv");
            if (parentDiv) {
                window.google.accounts.id.renderButton(
                    parentDiv,
                    { theme: "outline", size: "large", width: "100%" }
                );
            }
        }
    }, [onSuccess]);

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    return (
        <div className="space-y-4 mt-6">
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">Or continue with</span>
                </div>
            </div>

            <div className="flex justify-center w-full">
                <div id="googleSignInDiv" className="w-full min-h-[40px]"></div>
            </div>

            {!clientId && (
                <p className="text-center text-xs text-red-500">
                    Google Client ID missing in .env
                </p>
            )}
        </div>
    );
};

export default SocialLogin;
