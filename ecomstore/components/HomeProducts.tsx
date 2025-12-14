import ProductCard from './ProductCard';
import Link from 'next/link';

type Product = {
  id: string;
  name: string;
  category: string,
  imageURL: string;
  price: number;
  originalPrice: number;
  brand: string
  isNew: boolean;
  isSale: boolean;
  stock: number
  rating: number;
  reviews: number;
}

const HomeProducts = (props: any) => {
  const products: Product[] = props.productData;

  return (
    <section className="py-2 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            <span className="bg-gradient-primary bg-clip-text text-black">
              Featured Products
            </span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Discover our handpicked selection of premium tech products designed to elevate your lifestyle
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-fade-in">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>

        <div className="text-center mt-12">
          <button className="bg-glass backdrop-blur-sm border border-glass hover:bg-primary hover:text-primary-foreground hover:shadow-glow px-8 py-3 rounded-full font-medium transition-all duration-300">
            <Link href={"/products?category=All&brand=All"}>
              View All Products
            </Link>
          </button>
        </div>
      </div>
    </section>
  );
};

export default HomeProducts;