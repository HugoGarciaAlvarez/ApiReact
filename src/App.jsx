import React, { useEffect, useMemo, useState } from "react";
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { Provider, useDispatch, useSelector } from "react-redux";
import "./App.css";

// --- REDUX: Almacenamos solo los datos de texto y números ---
const dataSlice = createSlice({
  name: "apiData",
  initialState: { items: [] },
  reducers: {
    saveData: (state, action) => {
      state.items = action.payload;
    },
  },
});

const { saveData } = dataSlice.actions;
const store = configureStore({
  reducer: { data: dataSlice.reducer },
});

// --- COMPONENTE DE LA APP ---
function MainApp() {
  const dispatch = useDispatch();
  const productos = useSelector((state) => state.data.items);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("https://jsonplaceholder.typicode.com/photos?_limit=8")
      .then((res) => res.json())
      .then((datos) => {
        dispatch(saveData(datos));
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error de conexión:", err);
        setError("No se pudo conectar con la API.");
        setLoading(false);
      });
  }, [dispatch]);

  const stats = useMemo(() => {
    if (!productos.length) {
      return {
        total: 0,
        albums: 0,
        avgPrice: 0,
      };
    }

    const albumSet = new Set(productos.map((item) => item.albumId));
    const precios = productos.map((item) => item.id + 100);
    const avg = precios.reduce((acc, val) => acc + val, 0) / precios.length;

    return {
      total: productos.length,
      albums: albumSet.size,
      avgPrice: avg,
    };
  }, [productos]);

  if (loading) return <div className="loader">Conectando con la API...</div>;

  if (error) {
    return (
      <div className="container">
        <div className="error">{error}</div>
      </div>
    );
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1 className="title">Dashboard de Productos</h1>
          <p className="subtitle">Visión rápida con métricas en tiempo real.</p>
        </div>
      </header>

      <section className="stats">
        <div className="stat-card">
          <span className="stat-label">Productos</span>
          <strong className="stat-value">{stats.total}</strong>
          <span className="stat-meta">Total de productos disponibles</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Álbumes</span>
          <strong className="stat-value">{stats.albums}</strong>
          <span className="stat-meta">Categorías distintas</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Precio medio</span>
          <strong className="stat-value">{stats.avgPrice.toFixed(1)}€</strong>
          <span className="stat-meta">Promedio de catálogo</span>
        </div>
      </section>

      <section className="results">
        <div className="results-header">
          <h2>Productos</h2>
          <span className="results-meta">{productos.length} productos</span>
        </div>
        <div className="grid">
          {productos.map((item) => (
            <div key={item.id} className="card">
              <img
                src={`https://picsum.photos/seed/${item.id}/200/200`}
                alt={item.title}
                className="card-image"
              />
              <div className="card-content">
                <h3 className="card-title">{item.title.substring(0, 28)}</h3>
                <p className="card-id">Referencia: #{item.id}</p>
                <p className="card-price">Precio: {item.id + 100}€</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// --- PROVIDER ---
export default function App() {
  return (
    <Provider store={store}>
      <MainApp />
    </Provider>
  );
}
