import { createContext, useState, useEffect } from "react";
import axios from "axios";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState([]);

    const loadCart = async () => {
        const res = await axios.get("http://localhost:8000/api/cart");
        setCart(res.data.data.items);
    };

    useEffect(() => {
        loadCart();
    }, []);

    return (
        <CartContext.Provider value={{ cart, setCart, loadCart }}>
            {children}
        </CartContext.Provider>
    );
};
