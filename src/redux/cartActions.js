// Re-export thunks from cartSlice for backward compatibility

export {
  fetchUserCart,
  addProductToCart,
  removeProductFromCart,
  updateCartItemQuantity,
  clearUserCart
} from './cartSlice';
