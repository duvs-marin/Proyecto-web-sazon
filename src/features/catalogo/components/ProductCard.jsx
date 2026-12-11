import { Link } from 'react-router-dom'
import styles from './ProductCard.module.css'

/**
 * Tarjeta semántica de producto para la vitrina del catálogo Nutresa
 * con acciones rápidas de edición y eliminación.
 */
function ProductCard({
  id,
  nombre = '',
  marca = '',
  categoria = '',
  imagen = '',
  onEditar,
  onEliminar,
}) {
  const altText = `${nombre} de la marca ${marca}, categoría ${categoria}`

  const handleEliminarClick = () => {
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar el producto "${nombre}" del catálogo?`,
    )
    if (confirmado && onEliminar) {
      onEliminar(id)
    }
  }

  return (
    <article className={`${styles.catalogoProductoTarjeta} catalogo-producto-tarjeta`}>
      <Link to={`/catalogo/${id}`} className={styles.cardLink} aria-label={`Ver detalle de ${nombre}`}>
        <figure className={styles.mediaWrapper}>
          <img
            src={imagen}
            alt={altText}
            className={styles.productImage}
            loading="lazy"
          />
          <span className={styles.categoryBadge}>{categoria}</span>
        </figure>

        <div className={styles.cardBody}>
          <span className={styles.brandLabel}>{marca}</span>
          <h2 className={styles.productTitle}>{nombre}</h2>
          <span className={styles.detailHint}>Ver ficha detallada →</span>
        </div>
      </Link>

      {onEditar || onEliminar ? (
        <div className={styles.cardActions}>
          {onEditar ? (
            <button
              type="button"
              className={styles.editBtn}
              onClick={onEditar}
              aria-label={`Editar ${nombre}`}
            >
              Editar
            </button>
          ) : null}

          {onEliminar ? (
            <button
              type="button"
              className={styles.deleteBtn}
              onClick={handleEliminarClick}
              aria-label={`Eliminar ${nombre}`}
            >
              Eliminar
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  )
}

export default ProductCard