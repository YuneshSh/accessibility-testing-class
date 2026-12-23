// A React version of the product card with five mistakes. The linter finds them before a browser is even open.
export function ProductCard({ plant, onAdd }) {
  return (
    <li>
      <img src={plant.image} />
      <h3></h3>
      <div onClick={() => onAdd(plant.id)}>Add to cart</div>
      <a href="#">Read more</a>
      <input type="email" autoFocus />
    </li>
  );
}
