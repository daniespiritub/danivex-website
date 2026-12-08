// Texto que puede ir en mayusculas sin romper la marca: "DAiD" conserva su i
// minuscula (la clase keep-case anula el text-transform del boton o titulo).
export default function BrandText({ children }) {
  return String(children).split('DAiD').flatMap((part, index) => (
    index ? [<span className="keep-case" key={index}>DAiD</span>, part] : [part]
  ))
}
