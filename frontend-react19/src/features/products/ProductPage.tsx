import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, SlidersHorizontal, Grid3X3, List, ShoppingCart, Star, Heart } from 'lucide-react'
import { useProducts, useCategories, categoryFallbackImages } from '../../hooks/useProducts'
import { useCartStore } from '../../stores/cartStore'
import { useWishlistStore } from '../../stores/wishlistStore'
import { formatPrice } from '../../lib/utils'
import ProductImage from '../../components/ProductImage'

export default function ProductPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  
  const category = searchParams.get('category') || undefined
  const sortBy = searchParams.get('sortBy') || 'newest'
  const page = parseInt(searchParams.get('page') || '1')
  
  const { data, isLoading, isError, error } = useProducts({
    search: searchQuery || undefined,
    category,
    sortBy,
    page,
    limit: 24,
  })
  
  const { data: categories } = useCategories()
  const addItem = useCartStore((state) => state.addItem)
  const { isWishlisted, toggleItem } = useWishlistStore()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams(searchParams)
    if (searchQuery) {
      params.set('search', searchQuery)
    } else {
      params.delete('search')
    }
    params.set('page', '1')
    setSearchParams(params)
  }

  const handleCategoryChange = (slug: string | null) => {
    const params = new URLSearchParams(searchParams)
    if (slug) {
      params.set('category', slug)
    } else {
      params.delete('category')
    }
    params.set('page', '1')
    setSearchParams(params)
  }

  const handleSortChange = (sort: string) => {
    const params = new URLSearchParams(searchParams)
    params.set('sortBy', sort)
    setSearchParams(params)
  }

  const products = data?.items || []
  const total = data?.total || 0
  const limit = 24
  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <div className="container mx-auto px-4 py-8" dir="rtl">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Filters */}
        <motion.aside
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`lg:w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}
        >
          <div className="bg-card rounded-xl border border-border p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Filters</h3>
              <button
                onClick={() => setShowFilters(false)}
                className="lg:hidden text-muted-foreground"
              >
                ✕
              </button>
            </div>
            
            {/* Categories */}
            <div>
              <h4 className="text-sm font-medium mb-2">Categories</h4>
              <div className="space-y-1">
                <button
                  onClick={() => handleCategoryChange(null)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    !category ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
                  }`}
                >
                  All Categories
                </button>
                {categories?.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.slug)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      category === cat.slug ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
                    }`}
                  >
                    {cat.nameAr || cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.aside>

        {/* Main Content */}
        <div className="flex-1">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </form>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden p-2 bg-card border border-border rounded-lg"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
              
              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="px-3 py-2 bg-card border border-border rounded-lg text-sm focus:outline-none"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
              </select>
              
              <div className="flex bg-card border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-muted-foreground'}`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-primary text-white' : 'text-muted-foreground'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Error State */}
          {isError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 text-red-700 text-sm">
              <p className="font-medium">Failed to load products</p>
              <p className="text-red-600 mt-1">{error instanceof Error ? error.message : 'Please try again later.'}</p>
            </div>
          )}

          {/* Results Count */}
          <p className="text-sm text-muted-foreground mb-4">
            {data?.total || 0} منتج
          </p>

          {/* Skeleton for initial load */}
          {isLoading && products.length === 0 && (
            <div className={viewMode === 'grid' 
              ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4' 
              : 'space-y-3'
            }>
              {Array.from({ length: limit }).map((_, i) => (
                <div key={i} className="bg-card rounded-xl border border-border h-64 animate-pulse" />
              ))}
            </div>
          )}

          {/* Products Grid */}
          <div className={viewMode === 'grid' 
            ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4' 
            : 'space-y-3'
          }>
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.03 }}
                className={`bg-card rounded-xl border border-border overflow-hidden hover:shadow-soft transition-shadow group ${
                  viewMode === 'list' ? 'flex' : ''
                }`}
              >
                <Link to={`/products/${product.slug}`} className={viewMode === 'list' ? 'flex flex-1' : 'block'}>
                  <div className={`bg-muted flex items-center justify-center relative overflow-hidden ${
                    viewMode === 'list' ? 'w-32 h-32 flex-shrink-0' : 'aspect-square'
                  }`}>
                    <ProductImage
                      src={product.images?.[0]?.url}
                      alt={product.nameAr || product.name}
                      fallbackSrc={categoryFallbackImages[product.category?.slug || ''] || categoryFallbackImages.groceries}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      containerClassName="w-full h-full"
                      aspectRatio={viewMode === 'list' ? 'square' : 'auto'}
                    />
                    {product.salePrice && product.salePrice < product.basePrice && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 bg-destructive text-white text-xs font-bold rounded-full z-10">
                        Sale
                      </span>
                    )}
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        toggleItem({
                          id: product.id,
                          productId: product.id,
                          name: product.name,
                          nameAr: product.nameAr,
                          slug: product.slug,
                          image: product.images?.[0]?.url || '',
                          basePrice: product.basePrice,
                          salePrice: product.salePrice,
                        })
                      }}
                      className="absolute top-2 right-2 p-1.5 bg-white/90 backdrop-blur rounded-full shadow-sm hover:bg-white transition-colors"
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWishlisted(product.id) ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
                    </button>
                  </div>
                  <div className="p-3 flex-1">
                    <h3 className="font-medium text-sm truncate">{product.nameAr || product.name}</h3>
                    <p className="text-xs text-muted-foreground mb-1">{product.unit}</p>
                    <div className="flex items-center gap-1 mb-2">
                      <Star className="w-3 h-3 fill-warning text-warning" />
                      <span className="text-xs">{product.averageRating}</span>
                      <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-primary">
                          {formatPrice(product.salePrice || product.basePrice)}
                        </span>
                        {product.salePrice && product.salePrice < product.basePrice && (
                          <span className="text-xs text-muted-foreground line-through ml-1">
                            {formatPrice(product.basePrice)}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault()
                          addItem({
                            id: product.id,
                            productId: product.id,
                            name: product.name,
                            nameAr: product.nameAr,
                            image: product.images?.[0]?.url || '',
                            price: product.salePrice || product.basePrice,
                          })
                        }}
                        className="px-3 py-1.5 bg-primary text-white text-xs rounded-full hover:bg-primary-600 transition-colors"
                      >
                        <ShoppingCart className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Empty State */}
          {products.length === 0 && !isLoading && (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-sm">No products found.</p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => {
                    const params = new URLSearchParams(searchParams)
                    params.set('page', pageNum.toString())
                    setSearchParams(params)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${
                    pageNum === page
                      ? 'bg-primary text-white'
                      : 'bg-card border border-border hover:bg-muted'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
