import { useState } from 'react'
import PresentacionesTabla from '@/features/catalogo/components/PresentacionesTabla'
// ===== G1-PRE · Presentaciones · creación y edición (HU 4.2 / HU 4.3) · inicio (imports) =====
import PresentacionForm from '@/features/catalogo/components/PresentacionForm'
import PresentacionEditarForm from '@/features/catalogo/components/PresentacionEditarForm'
import { usePresentaciones } from '@/features/catalogo/hooks/usePresentaciones'
// ===== G1-PRE · Presentaciones · creación y edición (HU 4.2 / HU 4.3) · fin (imports) =====
import ProductCard from '@/features/catalogo/components/ProductCard'
// ===== G1-PRO · Crear Producto · inicio (imports) =====
import ProductForm from '@/features/catalogo/components/ProductForm'
// ===== G1-PRO · Crear Producto · fin (imports) =====
import { useCatalogo } from '@/features/catalogo/hooks/useCatalogo'
// ===== G1-CAT · Categorías · inicio (imports) =====
import CategoriaList from '@/features/catalogo/components/CategoriaList'
import { useCategorias } from '@/features/catalogo/hooks/useCategorias'
// ===== G1-CAT · Categorías · fin (imports) =====
// ===== G1-MAR · Marca · inicio (imports) =====
import MarcaFiltro from '@/features/catalogo/components/MarcaFiltro'
import { useMarcas } from '@/features/catalogo/hooks/useMarcas'
// ===== G1-MAR · Marca · fin (imports) =====
import styles from './CatalogoPage.module.css'
import { useSearch } from '@/core/context/useSearch'

const normalizarTexto = (texto = '') =>
  String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

function CatalogoPage() {
  // ===== G1-PRO · Crear Producto · inicio (estado) =====
  const { productos = [], isLoading, error, agregarProducto } = useCatalogo()
  // ===== G1-PRO · Crear Producto · fin (estado) =====
  const { terminoBusqueda = '' } = useSearch()
  const termino = normalizarTexto(terminoBusqueda)

  // ===== G1-CAT · Categorías · inicio (estado) =====
  const {
    categorias,
    isLoading: isLoadingCategorias,
    isCreating: isCreatingCategoria,
    error: errorCategorias,
    isEmpty: isEmptyCategorias,
    categoriaSeleccionadaId,
    categoriaDetalle,
    isLoadingDetalle: isLoadingDetalleCategoria,
    errorDetalle: errorDetalleCategoria,
    crearCategoria,
    consultarCategoriaPorId,
    limpiarDetalle: limpiarDetalleCategoria,
  } = useCategorias()

  const siguienteIdCategoria =
    categorias.reduce(
      (maxId, cat) => Math.max(maxId, Number(cat.idCategoria) || 0),
      0
    ) + 1

  const categoriaActual =
    categoriaDetalle ||
    (categorias || []).find(
      (c) => Number(c.idCategoria) === Number(categoriaSeleccionadaId)
    )
  // ===== G1-CAT · Categorías · fin (estado) =====

  // ===== G1-MAR · Marca · inicio (estado) =====
  const { marcas, cargandoMarcas, errorMarcas } = useMarcas()
  const [marcaSeleccionada, setMarcaSeleccionada] = useState(null)

  const marcaActual = (marcas || []).find(
    (m) => Number(m.idMarca) === Number(marcaSeleccionada)
  )

  const productosPorMarca =
    marcaSeleccionada === null
      ? productos || []
      : (productos || []).filter((p) => {
          if (p.idMarca !== undefined && p.idMarca !== null) {
            return Number(p.idMarca) === Number(marcaSeleccionada)
          }
          return (
            normalizarTexto(p.marca) ===
            normalizarTexto(marcaActual?.nombreMarca)
          )
        })
  // ===== G1-MAR · Marca · fin (estado) =====

  // ===== G1-PRE · Presentaciones · creación y edición (HU 4.2 / HU 4.3) · inicio (estado) =====
  const {
    presentaciones: listaPresentaciones,
    isLoading: isLoadingPresentaciones,
    error: errorPresentaciones,
    isEmpty: isEmptyPresentaciones,
    registrarPresentacion,
    cargarPresentacionParaEdicion,
    editarPresentacion,
  } = usePresentaciones()
  const [presentacionEnEdicion, setPresentacionEnEdicion] = useState(null)
  const [mostrarFormPresentacion, setMostrarFormPresentacion] = useState(false)
  // ===== G1-PRE · Presentaciones · creación y edición (HU 4.2 / HU 4.3) · fin (estado) =====

  // ===== G1-CAT · Categorías · inicio (filtro) =====
  const productosPorCategoria =
    categoriaSeleccionadaId === null
      ? productosPorMarca
      : productosPorMarca.filter((p) => {
          const coincidePorId =
            p.idCategoria !== undefined &&
            p.idCategoria !== null &&
            Number(p.idCategoria) === Number(categoriaSeleccionadaId)

          const nombreCategoriaProducto = normalizarTexto(
            p.categoria ?? p.nombreCategoria ?? ''
          )
          const nombreCategoriaSeleccionada = normalizarTexto(
            categoriaActual?.nombreCategoria ?? ''
          )

          const coincidePorNombre =
            Boolean(nombreCategoriaProducto) &&
            Boolean(nombreCategoriaSeleccionada) &&
            nombreCategoriaProducto === nombreCategoriaSeleccionada

          return coincidePorId || coincidePorNombre
        })
  // ===== G1-CAT · Categorías · fin (filtro) =====

  const productosFiltrados = productosPorCategoria.filter((producto) => {
    if (!termino) return true

    const coincideNombre = normalizarTexto(producto.nombre).includes(termino)
    const coincideMarca = normalizarTexto(producto.marca).includes(termino)
    const coincideCategoria = normalizarTexto(producto.categoria).includes(termino)
    const coincideDescripcion = normalizarTexto(producto.descripcion).includes(termino)

    const estadoTexto = producto.disponible
      ? 'disponible disponibles'
      : 'no disponible agotado agotados'
    const coincideDisponibilidad =
      producto.disponibilidad?.toLowerCase().includes(termino) ||
      estadoTexto.includes(termino)

    return (
      coincideNombre ||
      coincideMarca ||
      coincideCategoria ||
      coincideDescripcion ||
      coincideDisponibilidad
    )
  })

  const sinResultadosDeBusqueda = Boolean(termino) && productosFiltrados.length === 0
  const sinResultadosPorMarca =
    !termino &&
    (marcaSeleccionada !== null || categoriaSeleccionadaId !== null) &&
    productosFiltrados.length === 0
  const catalogoVacio = !termino && (!productos || productos.length === 0)

  return (
    <section className={styles.module} aria-labelledby="catalogo-titulo">
      <header className={styles.header}>
        <h1 id="catalogo-titulo">Catálogo Nutresa</h1>
        <p className={styles.subtitle}>
          Explora el portafolio oficial por marca, categoría y disponibilidad.
        </p>
      </header>

      {/* ===== G1-PRO · Crear Producto · inicio (vista) ===== */}
      <ProductForm
        marcas={marcas}
        categorias={categorias}
        onCrearProducto={agregarProducto}
      />
      {/* ===== G1-PRO · Crear Producto · fin (vista) ===== */}

      <div className={styles.filtrosSuperioresGrid}>
        {/* ===== G1-MAR · Marca · inicio (vista) ===== */}
        <MarcaFiltro
          marcas={marcas}
          marcaSeleccionada={marcaSeleccionada}
          onSeleccionarMarca={setMarcaSeleccionada}
          cargando={cargandoMarcas}
          error={errorMarcas}
        />
        {/* ===== G1-MAR · Marca · fin (vista) ===== */}

        {/* ===== G1-CAT · Categorías · inicio (vista) ===== */}
        <CategoriaList
          categorias={categorias}
          isLoading={isLoadingCategorias}
          error={errorCategorias}
          isEmpty={isEmptyCategorias}
          onCrearCategoria={crearCategoria}
          siguienteId={siguienteIdCategoria}
          isCreating={isCreatingCategoria}
          categoriaSeleccionadaId={categoriaSeleccionadaId}
          categoriaDetalle={categoriaDetalle}
          isLoadingDetalle={isLoadingDetalleCategoria}
          errorDetalle={errorDetalleCategoria}
          onSeleccionarCategoria={consultarCategoriaPorId}
          onCerrarDetalle={limpiarDetalleCategoria}
        />
        {/* ===== G1-CAT · Categorías · fin (vista) ===== */}
      </div>

      {isLoading ? (
        <article className={styles.statusCard} role="status">
          Cargando productos del catálogo...
        </article>
      ) : null}

      {error ? (
        <article className={`${styles.statusCard} ${styles.statusError}`} role="alert">
          {error}
        </article>
      ) : null}

      {!isLoading && !error && catalogoVacio ? (
        <article className={styles.statusCard}>
          No hay productos disponibles en este momento
        </article>
      ) : null}

      {!isLoading && !error && sinResultadosPorMarca ? (
        <article className={styles.statusCard} role="status">
          No hay productos para los filtros seleccionados.
        </article>
      ) : null}

      {!isLoading && !error && sinResultadosDeBusqueda ? (
        <article className={styles.statusCard} role="status">
          No se encontraron productos disponibles para "{terminoBusqueda}".
        </article>
      ) : null}

      {!isLoading && !error && productosFiltrados.length > 0 ? (
        <div className={styles.vitrinaGrid}>
          {productosFiltrados.map((producto) => (
            <ProductCard
              key={producto.id}
              id={producto.id}
              nombre={producto.nombre}
              marca={producto.marca}
              categoria={producto.categoria}
              imagen={producto.imagen}
            />
          ))}
        </div>
      ) : null}

      {/* ===== G1-PRE · Presentaciones · creación y edición (HU 4.2 / HU 4.3) · inicio (vista) ===== */}
      <PresentacionEditarForm
        presentacionSeleccionada={presentacionEnEdicion}
        onCargarPresentacion={cargarPresentacionParaEdicion}
        onGuardarPresentacion={editarPresentacion}
        onCancelar={() => setPresentacionEnEdicion(null)}
      />

      <div className={styles.presentacionesToolbar}>
        <button
          type="button"
          onClick={() => setMostrarFormPresentacion((prev) => !prev)}
          className={styles.btnAgregarPresentacion}
          aria-expanded={mostrarFormPresentacion}
        >
          {mostrarFormPresentacion ? 'Ocultar formulario' : 'Agregar presentación'}
        </button>
      </div>

      {mostrarFormPresentacion ? (
        <PresentacionForm onCrearPresentacion={registrarPresentacion} />
      ) : null}

      <PresentacionesTabla
        presentaciones={listaPresentaciones}
        isLoading={isLoadingPresentaciones}
        error={errorPresentaciones}
        isEmpty={isEmptyPresentaciones}
        onEditarPresentacion={(item) => setPresentacionEnEdicion(item)}
        presentacionEditandoId={presentacionEnEdicion?.id ?? null }
      />
      {/* ===== G1-PRE · Presentaciones · creación y edición (HU 4.2 / HU 4.3) · fin (vista) ===== */}
    </section>
  )
}

export default CatalogoPage