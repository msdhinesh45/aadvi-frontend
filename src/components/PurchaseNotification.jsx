import React, { useEffect, useState, useRef } from "react";
import "./PurchaseNotification.css";
import { getFullImageUrl } from "../api"; // Import getFullImageUrl
import { getFallbackImage } from "../utils/imageLoader"; // Import getFallbackImage

const PurchaseNotification = ({ products, onProductClick }) => {
  const [visible, setVisible] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  // THE FIX: Initialize with a fallback to prevent empty string
  const [selectedImage, setSelectedImage] = useState(getFallbackImage());
  const pauseTimeoutRef = useRef(null);

  useEffect(() => {
    let visibleTimeout, fadeOutTimeout, delayTimeout;
    let lastIndex = -1;
    let isCancelled = false;
    let notificationActive = false;

    const showNotificationCycle = () => {
      if (isCancelled) return;
      if (notificationActive) return;
      if (!products || products.length === 0) return;

      notificationActive = true;

      let randomIndex;
      do {
        randomIndex = Math.floor(Math.random() * products.length);
      } while (randomIndex === lastIndex && products.length > 1);
      lastIndex = randomIndex;

      const product = products[randomIndex];
      setCurrentProduct(product);

      // THE FIX: Handle complex image structures and fallbacks
      let imageToUse = getFallbackImage();
      if (product.images && product.images.length > 0) {
          const firstImage = product.images[0];
          // Check if image is an object with 'url' or just a string
          const imageUrl = typeof firstImage === 'string' ? firstImage : firstImage?.url;
          imageToUse = getFullImageUrl(imageUrl) || getFallbackImage();
      }
      setSelectedImage(imageToUse);

      setVisible(true);

      visibleTimeout = setTimeout(() => {
        setVisible(false);
        fadeOutTimeout = setTimeout(() => {
          notificationActive = false;
          delayTimeout = setTimeout(() => {
            showNotificationCycle();
          }, 20000); // 20 seconds delay
        }, 2000); // 2 seconds fade out
      }, 8000); // 8 seconds visible
    };

    // Start the cycle slightly delayed
    const startTimeout = setTimeout(showNotificationCycle, 5000);

    return () => {
      isCancelled = true;
      clearTimeout(startTimeout);
      clearTimeout(visibleTimeout);
      clearTimeout(fadeOutTimeout);
      clearTimeout(delayTimeout);
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    };
  }, [products]);

  const handleClose = () => {
    setVisible(false);
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    // Pause for 10 minutes
    pauseTimeoutRef.current = setTimeout(() => {
       // It will restart on its own via the main useEffect's delay timer
    }, 10 * 60 * 1000);
  };

  if (!currentProduct || !visible) return null; // Only render if visible

  // Random minutes ago between 3 and 20
  const minutesAgo = Math.floor(Math.random() * 18) + 3;

  return (
    <div className={`purchase-notification-container ${visible ? 'visible' : ''}`} onClick={() => onProductClick(currentProduct)}>
      <img
        src={selectedImage} // This will now always have a valid value or fallback
        alt={currentProduct.name || "Product"}
        className="purchase-notification-image"
        onError={(e) => { e.target.src = getFallbackImage(); }} // Extra safety net
      />
      <div className="purchase-notification-content">
        <div className="purchase-notification-purchased-text">Someone purchased</div>
        <div className="purchase-notification-product-title">{currentProduct.name}</div>
        <div className="purchase-notification-time-ago">{minutesAgo} minutes ago</div>
      </div>
      <button className="purchase-notification-close-button" onClick={(e) => { e.stopPropagation(); handleClose(); }} aria-label="Close notification">
        &times;
      </button>
    </div>
  );
};

export default PurchaseNotification;