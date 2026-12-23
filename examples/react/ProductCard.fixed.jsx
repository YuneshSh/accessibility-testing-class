// The same card, fixed.
export function ProductCard({ plant, onAdd }) {
  return (
    <li>
      <img src={plant.image} alt={plant.description} />
      <h3>{plant.name}</h3>
      <button type="button" onClick={() => onAdd(plant.id)}>Add to cart</button>
      <a href={`/care#${plant.slug}`}>Read the {plant.name} guide</a>
      <label>Email <input type="email" /></label>
    </li>
  );
}
