import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingCart, Heart, Share2, Star, Minus, Plus, Truck, Shield, RotateCcw, ChevronRight } from 'lucide-react'
import { useProduct, categoryFallbackImages } from "../../hooks/useProducts"
import { useCartStore } from '../../stores/cartStore'
import { useWishlistStore } from '../../stores/wishlistStore'
import { formatPrice } from '../../lib/utils'
import LoadingScreen from '../../components/LoadingScreen'
import ProductImage from '../../components/ProductImage'

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { data: product, isLoading } = useProduct(slug || '')
  const [quantity, setQuantity] = useState(1)
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null)
  const [activeImage, setActiveImage] = useState(0)
  const addItem = useCartStore((state) => state.addItem)
  const { isWishlisted, toggleItem } = useWishlistStore()
  const liked = product ? isWishlisted(product.id) : false

  const wishlistItem = product
    ? {
        id: product.id,
        productId: product.id,
        name: product.name,
        nameAr: product.nameAr,
        slug: product.slug,
        image: product.images?.[0]?.url || '',
        basePrice: product.basePrice,
        salePrice: product.salePrice,
      }
    : null

  if (isLoading) return <LoadingScreen />
  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold mb-2">Product Not Found</h1>
        <p className="text-muted-foreground mb-6">The product you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/products')}
          className="px-6 py-3 bg-primary text-white rounded-full font-medium"
        >
          Browse Products
        </button>
      </div>
    )
  }

  const currentPrice = product.salePrice || product.basePrice
  const selectedVariantData = product.variants?.find((v) => v.id === selectedVariant)
  const finalPrice = selectedVariantData 
    ? currentPrice + selectedVariantData.priceAdjustment 
    : currentPrice

  const handleAddToCart = () => {
    addItem({
      id: selectedVariant || product.id,
      productId: product.id,
      name: product.name,
      nameAr: product.nameAr,
      image: product.images?.[0]?.url || '',
      price: finalPrice,
      variant: selectedVariantData || undefined,
    })
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="hover:text-foreground cursor-pointer" onClick={() => navigate('/')}>Home</span>
          <ChevronRight className="w-3 h-3" />
          <span className="hover:text-foreground cursor-pointer" onClick={() => navigate('/products')}>Products</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground truncate max-w-[200px]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-muted rounded-2xl overflow-hidden">
              <ProductImage
                src={product.images?.[activeImage]?.url}
                alt={product.nameAr || product.name}
                fallbackSrc={categoryFallbackImages[product.category?.slug || ''] || categoryFallbackImages.groceries}
                className="w-full h-full object-cover"
                containerClassName="w-full h-full"
                aspectRatio="square"
                loading="eager"
              />
            </div>
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((img, index) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImage(index)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-colors ${
                      activeImage === index ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img src={img.url} alt={img.alt || ''} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded-full">
                  {product.category?.name || 'Product'}
                </span>
                {product.isNew && (
                  <span className="px-2 py-0.5 bg-success/10 text-success text-xs font-medium rounded-full">
                    New
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold">{product.name}</h1>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.round(product.averageRating)
                          ? 'fill-warning text-warning'
                          : 'text-muted-foreground'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {product.averageRating} ({product.reviewCount} reviews)
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-primary">{formatPrice(finalPrice)}</span>
              {product.salePrice && (
                <span className="text-xl text-muted-foreground line-through">
                  {formatPrice(product.basePrice)}
                </span>
              )}
            </div>

            <p className="text-muted-foreground leading-relaxed">{product.description}</p>

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
              <div>
                <h3 className="font-medium mb-2">Select Variant</h3>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant.id)}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                        selectedVariant === variant.id
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {variant.name}
                      {variant.priceAdjustment > 0 && ` +${formatPrice(variant.priceAdjustment)}`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-border rounded-xl">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 hover:bg-muted rounded-l-xl transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3 hover:bg-muted rounded-r-xl transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-glow"
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </button>
              <button
                onClick={() => wishlistItem && toggleItem(wishlistItem)}
                className={`p-3 border border-border rounded-xl hover:bg-muted transition-colors ${liked ? 'text-red-500 bg-red-50 border-red-200' : ''}`}
              >
                <Heart className={`w-5 h-5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
              <button className="p-3 border border-border rounded-xl hover:bg-muted transition-colors">
                <Share2 className="w-5 h-5" />
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 py-4 border-t border-border">
              <div className="text-center">
                <Truck className="w-5 h-5 text-primary mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">Free Delivery</p>
              </div>
              <div className="text-center">
                <Shield className="w-5 h-5 text-primary mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">Quality Assured</p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-5 h-5 text-primary mx-auto mb-1" />
                <p className="text-xs text-muted-foreground">Easy Returns</p>
              </div>
            </div>

            {/* Nutrition Info */}
            {product.nutritionFacts && Object.keys(product.nutritionFacts).length > 0 && (
              <div className="bg-muted/50 rounded-xl p-4">
                <h3 className="font-medium mb-3">Nutrition Information</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.entries(product.nutritionFacts).map(([key, value]) => (
                    <div key={key} className="text-sm">
                      <span className="text-muted-foreground capitalize">{key.replace(/_/g, ' ')}</span>
                      <p className="font-medium">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
