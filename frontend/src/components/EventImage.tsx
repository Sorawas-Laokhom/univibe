import { useState } from 'react';
import { categoryArt } from '../lib/categories';

interface Props {
  imageUrl: string | null;
  category: string;
  alt?: string;
  className?: string;
}

export default function EventImage({ imageUrl, category, alt = '', className = '' }: Props) {
  const [failed, setFailed] = useState(false);

  if (imageUrl && !failed) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`w-full bg-neutral-100 object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`flex items-center justify-center bg-linear-to-br from-brand-50 to-brand-100 p-3 ${className}`}>
      <img src={categoryArt(category)} alt="" loading="lazy" className="max-h-full w-full object-contain" />
    </div>
  );
}