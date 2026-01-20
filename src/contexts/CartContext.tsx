import React, { createContext, useState, useContext, ReactNode } from 'react';
import { CartItem, MenuItem } from '../types';

interface CartContextType {
    items: CartItem[];
    addItem: (menuItem: MenuItem, quantity: number, selectedOptions: string[] | undefined, restaurantId: string) => void;
    removeItem: (menuItemId: string) => void;
    updateQuantity: (menuItemId: string, quantity: number) => void;
    clearCart: () => void;
    getTotal: () => number;
    getItemCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [items, setItems] = useState<CartItem[]>([]);

    const addItem = (menuItem: MenuItem, quantity: number, selectedOptions: string[] = [], restaurantId: string) => {
        setItems((prev) => {
            // Check if adding from a different restaurant
            if (prev.length > 0 && prev[0].restaurantId !== restaurantId) {
                // For now, let's just clear the cart if it's a different restaurant
                // Ideally we'd ask the user, but this is a quick fix
                return [{ menuItem, quantity, selectedOptions, restaurantId }];
            }

            const existingIndex = prev.findIndex(
                (item) => item.menuItem.id === menuItem.id
            );

            if (existingIndex > -1) {
                const updated = [...prev];
                updated[existingIndex].quantity += quantity;
                return updated;
            }

            return [...prev, { menuItem, quantity, selectedOptions, restaurantId }];
        });
    };

    const removeItem = (menuItemId: string) => {
        setItems((prev) => prev.filter((item) => item.menuItem.id !== menuItemId));
    };

    const updateQuantity = (menuItemId: string, quantity: number) => {
        if (quantity <= 0) {
            removeItem(menuItemId);
            return;
        }

        setItems((prev) =>
            prev.map((item) =>
                item.menuItem.id === menuItemId ? { ...item, quantity } : item
            )
        );
    };

    const clearCart = () => {
        setItems([]);
    };

    const getTotal = () => {
        return items.reduce((sum, item) => {
            const optionsPrice = item.selectedOptions.reduce((optSum, optId) => {
                const option = item.menuItem.options?.find((o) => o.id === optId);
                return optSum + (option?.price || 0);
            }, 0);
            return sum + (Number(item.menuItem.price) + optionsPrice) * item.quantity;
        }, 0);
    };

    const getItemCount = () => {
        return items.reduce((sum, item) => sum + item.quantity, 0);
    };

    return (
        <CartContext.Provider
            value={{
                items,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
                getTotal,
                getItemCount,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within CartProvider');
    }
    return context;
};
