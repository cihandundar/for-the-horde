
import { configureStore } from '@reduxjs/toolkit'
import blogReducer from './features/blogSlice'
import brandReducer from './features/brandSlice'
import cartReducer from './features/cardSlice'
import favoriteReducer from './features/favoriteSlice'
export const makeStore = () => {
  return configureStore({
    reducer: {
      blogs: blogReducer,
      brands: brandReducer,
      cart: cartReducer,
      favorites: favoriteReducer,
    },
  })
}

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
