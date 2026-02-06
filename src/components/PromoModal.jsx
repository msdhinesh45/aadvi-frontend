import React, { useState, useEffect } from "react";
import { Modal, Button, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { products } from "../data";
import { toast } from "react-hot-toast";
import { AiOutlineClose, AiOutlineCopy } from "react-icons/ai";
import { loadImageWithRetry, getFallbackImage, preloadImages } from "../utils/imageLoader";
import "./PromoModal.css";

const PromoModal = ({ show, onHide }) => {
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");
  const [copyHover, setCopyHover] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState({});
  const [imagesLoading, setImagesLoading] = useState({});
  const [imageErrors, setImageErrors] = useState({});

  // Generate random 4-digit alphanumeric OTP
  useEffect(() => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 4; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setOtp(result);
  }, []);

  // Load images only when modal opens
  useEffect(() => {
    if (show) {
      loadImagesForModal();
    } else {
      // Reset states when modal closes
      setImagesLoaded({});
      setImagesLoading({});
      setImageErrors({});
    }
  }, [show]);

  const loadImagesForModal = async () => {
    const productsToLoad = products.slice(0, 6);

    // Set loading states
    const loadingStates = {};
    productsToLoad.forEach(product => {
      loadingStates[product.id] = true;
    });
    setImagesLoading(loadingStates);

    // Get image sources for preloading
    const imageSources = productsToLoad.map(product => product.image);

    // Use the existing preloadImages utility with progress tracking
    const results = await preloadImages(imageSources, {
      onProgress: (progress) => {
        console.log(`Image loading progress: ${progress.loaded}/${progress.total}`);
      }
    });

    // Update states based on results
    const loadedStates = {};
    const errorStates = {};

    results.loaded.forEach((item, index) => {
      const product = productsToLoad[index];
      loadedStates[product.id] = item.loadedSrc;
    });

    results.failed.forEach((item, index) => {
      const product = productsToLoad[index];
      errorStates[product.id] = true;
    });

    setImagesLoaded(loadedStates);
    setImagesLoading(loadingStates => {
      const newLoadingStates = { ...loadingStates };
      Object.keys(loadedStates).forEach(id => {
        delete newLoadingStates[id];
      });
      return newLoadingStates;
    });
    setImageErrors(errorStates);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(otp);
    toast.success("OTP copied to clipboard!");
  };

  const handleGrabDiscount = () => {
    onHide();
    navigate("/products");
  };

  const getImageSrc = (product) => {
    if (imageErrors[product.id]) {
      return getFallbackImage();
    }
    // Return the specific image URL for all products
    return "https://fakestoreapi.com/img/71HblAHs5xL._AC_UY879_-2.jpg";
  };

  const isImageLoading = (productId) => {
    return imagesLoading[productId];
  };

  const hasImageError = (productId) => {
    return imageErrors[productId];
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      dialogClassName="promo-modal-dialog"
      contentClassName="promo-modal-content"
    >
      <Modal.Header className="border-0 p-3">
        <Button
          variant="link"
          onClick={onHide}
          className="ms-auto p-0"
          aria-label="Close"
          style={{ fontSize: "1.5rem", color: "#82278A" }}
        >
          <AiOutlineClose />
        </Button>
      </Modal.Header>

      <Modal.Body style={{ padding: 0 }}>
        <Row className="g-0">
          {/* Left Half */}
          <Col
            md={6}
            className="d-flex flex-column justify-content-center align-items-center p-4 bg-light position-relative"
          >
            <h2 className="text-center mb-3" style={{ color: "#82278A" }}>
              Happy Ayutha Pooja
            </h2>
            <p className="text-center mb-3">Get 5% offer for your order</p>

            <div
              className="border rounded p-2 mb-3 position-relative d-inline-flex align-items-center justify-content-center"
              style={{
                fontSize: "18px",
                fontWeight: "bold",
                cursor: "pointer",
                minWidth: "80px",
              }}
              onClick={handleCopy}
              onMouseEnter={() => setCopyHover(true)}
              onMouseLeave={() => setCopyHover(false)}
            >
              {otp}
              <div
                className="copy-box d-flex align-items-center justify-content-center"
                style={{
                  position: "absolute",
                  right: "-90px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  backgroundColor: "#82278A",
                  color: "white",
                  padding: "5px 10px",
                  borderRadius: "5px",
                  opacity: copyHover ? 1 : 0,
                  pointerEvents: copyHover ? "auto" : "none",
                  transition: "opacity 0.3s ease",
                  width: "80px",
                  height: "30px",
                  fontSize: "14px",
                  userSelect: "none",
                  gap: "5px",
                }}
              >
                <AiOutlineCopy />
                Copy
              </div>
            </div>

            <p className="text-center mb-4">
              Use above code to get 5% OFF for your first order when checkout
            </p>

            <Button
              variant="primary"
              size="lg"
              onClick={handleGrabDiscount}
              style={{ backgroundColor: "#82278A", borderColor: "#82278A" }}
            >
              Grab discount
            </Button>
          </Col>

          {/* Right Half */}
          <Col
            md={6}
            className="p-4 products-section"
            style={{
              maxHeight: "70vh",
              overflowY: "auto",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            <h3 className="text-center mb-4">Recommended Products</h3>
            <div className="d-flex flex-column gap-3">
              {products.slice(0, 6).map((product) => (
                <div
                  key={product.id}
                  className="d-flex align-items-center border rounded p-2"
                >
                  <div style={{ position: "relative", width: "80px", height: "80px", marginRight: "10px" }}>
                    {isImageLoading(product.id) && (
                      <div
                        className="image-loading-spinner"
                        style={{
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          width: "20px",
                          height: "20px",
                          border: "2px solid #f3f3f3",
                          borderTop: "2px solid #82278A",
                          borderRadius: "50%",
                          animation: "spin 1s linear infinite",
                          zIndex: 1
                        }}
                      />
                    )}
                    <img
                      src={getImageSrc(product)}
                      alt={product.title}
                      style={{
                        width: "80px",
                        height: "80px",
                        objectFit: "contain",
                        backgroundColor: "#f8f9fa",
                        borderRadius: "4px",
                        opacity: isImageLoading(product.id) ? 0.3 : 1,
                        transition: "opacity 0.3s ease",
                      }}
                      loading="lazy"
                      onError={(e) => {
                        if (!hasImageError(product.id)) {
                          setImageErrors(prev => ({ ...prev, [product.id]: true }));
                          e.target.src = getFallbackImage();
                        }
                      }}
                    />
                  </div>
                  <div className="flex-grow-1">
                    <h6 className="mb-1" style={{ fontSize: "14px" }}>
                      {product.title}
                    </h6>
                    <p className="mb-0 text-success fw-bold">
                      ${product.price}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Col>
        </Row>
      </Modal.Body>
    </Modal>
  );
};

export default PromoModal;
