"use client";

import { useState } from 'react';
import { toast } from 'react-toastify';

interface ProfileImageUploadProps {
    currentImageUrl?: string | null;
    onImageChange: (imageUrl: string) => void;
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    alt?: string;
}

export default function ProfileImageUpload({
    currentImageUrl,
    onImageChange,
    size = 'md',
    disabled = false,
    alt = "Profil önizlemesi"
}: ProfileImageUploadProps) {
    const [isUploading, setIsUploading] = useState(false);

    const sizeClasses = {
        sm: 'w-16 h-16',
        md: 'w-20 h-20',
        lg: 'w-24 h-24'
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }

        setIsUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();

            if (data.imageUrl) {
                onImageChange(data.imageUrl);
            } else {
                toast.error(data.error || 'Görsel yüklenemedi');
            }
        } catch (error) {
            console.error('Error uploading file:', error);
            toast.error('Görsel yüklenemedi');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="flex items-center gap-4">
            <div className="relative">
                {currentImageUrl ? (
                    <img
                        src={currentImageUrl}
                        alt={alt}
                        className={`${sizeClasses[size]} rounded-full border-2 border-gray-300 object-cover`}
                    />
                ) : (
                    <div className={`${sizeClasses[size]} rounded-full border-2 border-gray-300 bg-gray-100 flex items-center justify-center`}>
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>
                )}
                {isUploading && (
                    <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    </div>
                )}
            </div>
            <div className="flex-1">
                <input
                    aria-label="Profil görseli"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={handleFileUpload}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-surface file:text-ink cursor-pointer hover:file:bg-line disabled:opacity-50"
                    disabled={disabled || isUploading}
                />
                <p className="text-xs text-gray-500 mt-1">
                    JPG, PNG, GIF, WebP en fazla 5 MB
                </p>
            </div>
        </div>
    );
} 