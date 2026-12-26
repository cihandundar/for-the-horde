import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'react-toastify';

export interface FavoriteProduct {
    id: string;
    name: string;
    price: number;
    image: string;
}

interface FavoriteState {
    favorites: FavoriteProduct[];
    loading: boolean;
    error: string | null;
}

const initialState: FavoriteState = {
    favorites: [],
    loading: false,
    error: null,
};

const favoriteSlice = createSlice({
    name: 'favorites',
    initialState,
    reducers: {
        addToFavorites: (state, action: PayloadAction<FavoriteProduct>) => {
            const existingProduct = state.favorites.find(product => product.id === action.payload.id);
            if (!existingProduct) {
                state.favorites.push(action.payload);
                toast.success(`${action.payload.name} favorilere eklendi`);
            } else {
                toast.info(`${action.payload.name} zaten favorilerde`);
            }
        },
        removeFromFavorites: (state, action: PayloadAction<string>) => {
            const removed = state.favorites.find(product => product.id === action.payload);
            state.favorites = state.favorites.filter(product => product.id !== action.payload);
            if (removed) {
                toast.error(`${removed.name} favorilerden çıkarıldı`);
            }
        },
        toggleFavorite: (state, action: PayloadAction<FavoriteProduct>) => {
            const existingProduct = state.favorites.find(product => product.id === action.payload.id);
            if (existingProduct) {
                state.favorites = state.favorites.filter(product => product.id !== action.payload.id);
                toast.error(`${action.payload.name} favorilerden çıkarıldı`);
            } else {
                state.favorites.push(action.payload);
                toast.success(`${action.payload.name} favorilere eklendi`);
            }
        },
        clearFavorites: (state) => {
            state.favorites = [];
            toast.info("Tüm favoriler temizlendi");
        },
        setFavorites: (state, action: PayloadAction<FavoriteProduct[]>) => {
            state.favorites = action.payload;
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
    },
});

export const {
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    clearFavorites,
    setFavorites,
    setLoading,
    setError,
} = favoriteSlice.actions;

export default favoriteSlice.reducer;
