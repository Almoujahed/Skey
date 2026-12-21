import { useState, useEffect } from 'react'
import { ImageOff } from 'lucide-react'

interface ProductImageProps {
  src?: string
  alt?: string
  className?: string
  containerClassName?: string
  fallbackSrc?: string
  loading?: 'eager' | 'lazy'
  aspectRatio?: 'square' | 'video' | 'portrait' | 'auto'
}

const defaultFallback = '/images/grocery-category.jpg'

const aspectRatioClasses: Record<string, string> = {
  square: 'aspect-square',
  video: 'aspect-video',
  portrait: 'aspect-[3/4]',
  auto: '',
}

export default function ProductImage({
  src,
  alt = '',
  className = '',
  containerClassName = '',
  fallbackSrc = defaultFallback,
  loading = 'lazy',
  aspectRatio = 'auto',
}: ProductImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc)
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const aspectClass = aspectRatioClasses[aspectRatio] || ''

  // Reset when the requested src changes.
  useEffect(() => {
    setCurrentSrc(src || fallbackSrc)
    setStatus('loading')
  }, [src, fallbackSrc])

  const isError = status === 'error'
  const isLoading = status === 'loading'

  return (
    <div className={`relative overflow-hidden bg-gray-50 ${aspectClass} ${containerClassName}`}>
      {isLoading && (
        <div className="absolute inset-0 bg-gray-100 animate-pulse flex items-center justify-center z-10">
          <ImageOff className="w-8 h-8 text-gray-300" strokeWidth={1.5} />
        </div>
      )}
      {isError && (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col items-center justify-center text-gray-400 text-xs text-center p-2 z-10">
          <ImageOff className="w-8 h-8 mb-1 text-gray-300" strokeWidth={1.5} />
          <span className="line-clamp-2">{alt || 'منتج'}</span>
        </div>
      )}
      <img
        src={currentSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        className={`${className} ${isLoading || isError ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
        onLoad={() => setStatus('loaded')}
        onError={() => {
          if (currentSrc === fallbackSrc) {
            setStatus('error')
          } else {
            setCurrentSrc(fallbackSrc)
            // Status stays 'loading' so the skeleton remains until fallback loads.
          }
        }}
      />
    </div>
  )
}
