import { useMemo, useRef, useState, useCallback, useEffect } from "react";
import ProductItem from "../shared/ProductItem.jsx";

export default function Products() {
  const [prixMin, setPrixMin] = useState(0);
  const [produits, setProduits] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);
  const champRef = useRef(null);

  useEffect(() => {
    const fetchProduits = async () => {
      try {
        setChargement(true);
        const response = await fetch('https://fakestoreapi.com/products');
        const data = await response.json();
        
        
        const produitsTransformes = data.map(produit => ({
          id: produit.id,
          nom: produit.title,
          prix: Math.round(produit.price * 10), 
          image: produit.image,
          categorie: produit.category
        }));
        
        setProduits(produitsTransformes);
        setErreur(null);
      } catch (err) {
        setErreur("Erreur lors du chargement des produits");
        console.error("Erreur API:", err);
      } finally {
        setChargement(false);
      }
    };

    fetchProduits();
  }, []);

  
  const produitsFiltres = useMemo(() => {
    if (!produits.length) return [];
    
    const tries = [...produits].sort((a, b) => a.prix - b.prix);
    return tries.filter((p) => p.prix >= prixMin);
  }, [produits, prixMin]);

  const gererSelection = useCallback((id) => {
    const produitSelectionne = produits.find(p => p.id === id);
    alert(`Produit sélectionné : ${produitSelectionne?.nom} - ${produitSelectionne?.prix}€`);
  }, [produits]);

  if (chargement) {
    return (
      <div>
        <h1>Liste des produits</h1>
        <p>Chargement des produits...</p>
      </div>
    );
  }

  if (erreur) {
    return (
      <div>
        <h1>Liste des produits</h1>
        <p style={{ color: "red" }}>{erreur}</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Liste des produits</h1>
      <label>
        Prix minimum :{" "}
        <input
          ref={champRef}
          type="number"
          value={prixMin}
          onChange={(e) => setPrixMin(Number(e.target.value || 0))}
        />
      </label>
      <button
        onClick={() => champRef.current && champRef.current.focus()}
        style={{ marginLeft: 8 }}
      >
        Focus sur le champ
      </button>
      
      <ul style={{ listStyle: "none", padding: 0, marginTop: 12 }}>
        {produitsFiltres.map((p) => (
          <ProductItem key={p.id} produit={p} onSelect={gererSelection} />
        ))}
      </ul>
      
      {produitsFiltres.length === 0 && produits.length > 0 && (
        <p>Aucun produit ne correspond au filtre de prix minimum.</p>
      )}
      
      <p>Nombre d'articles affichés : {produitsFiltres.length}</p>
    </div>
  );
}