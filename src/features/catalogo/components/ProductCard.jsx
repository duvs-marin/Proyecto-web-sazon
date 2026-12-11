import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './ProductCard.module.css'

/**
 * Tarjeta semántica de producto para la vitrina del catálogo Nutresa
 * con menú desplegable de 3 puntos para editar y eliminar.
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
  const [menuAbierto, setMenuAbierto] = useState(false)
  const menuRef = useRef(null)
  const altText = `${nombre} de la marca ${marca}, categoría ${categoria}`

  useEffect(() => {
    if (!menuAbierto) return

    const handleClickAfuera = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuAbierto(false)
      }
    }

    document.addEventListener('mousedown', handleClickAfuera)
    return () => document.removeEventListener('mousedown', handleClickAfuera)
  }, [menuAbierto])

  const handleToggleMenu = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setMenuAbierto((prev) => !prev)
  }

  const handleEditarClick = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setMenuAbierto(false)
    if (onEditar) {
      onEditar()
    }
  }

  const handleEliminarClick = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setMenuAbierto(false)
    const confirmado = window.confirm(
      `¿Seguro que deseas eliminar el producto "${nombre}" del catálogo?`,
    )
    if (confirmado && onEliminar) {
      onEliminar(id)
    }
  }

  return (
    <article className={`${styles.catalogoProductoTarjeta} catalogo-producto-tarjeta`}>
      {onEditar || onEliminar ? (
        <div className={styles.menuContainer} ref={menuRef}>
          <button
            type="button"
            className={styles.dotsBtn}
            onClick={handleToggleMenu}
            aria-haspopup="menu"
            aria-expanded={menuAbierto}
            aria-label={`Opciones para ${nombre}`}
            title="Opciones"
          >
            ⋮
          </button>

          {menuAbierto ? (
            <div className={styles.dropdownMenu} role="menu">
              {onEditar ? (
                <button
                  type="button"
                  role="menuitem"
                  className={styles.menuOption}
                  onClick={handleEditarClick}
                >
                  ✎ Editar
                </button>
              ) : null}

              {onEliminar ? (
                <button
                  type="button"
                  role="menuitem"
                  className={styles.menuOptionDanger}
                  onClick={handleEliminarClick}
                >
                  🗑 Eliminar
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      <Link
        to={`/catalogo/${id}`}
        className={styles.cardLink}
        aria-label={`Ver detalle de ${nombre}`}
      >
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
    </article>
  )
}

export default ProductCard