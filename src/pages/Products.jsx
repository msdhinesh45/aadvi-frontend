import { useState } from "react";
import SimpleCards from "../components/SimpleCards";
import ProductModal from "../components/ProductModal";
import "./Products.css";

const Products = () => {
  // State for search query and modal
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Handle product click to open modal
  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  return (
    <div className="products-page">
      <div className="products-header">
        <h2 className="products-title">Browse Products</h2>
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="products-search"
        />
      </div>
      <SimpleCards searchQuery={searchQuery} onProductClick={handleProductClick} />
      {selectedProduct && (
        <ProductModal
          post={selectedProduct}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
};

export default Products;
