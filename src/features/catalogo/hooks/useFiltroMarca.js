// ===== G1-MAR · Marca · inicio (HU 1.3 filtrar) =====
import { useEffect, useState } from 'react'
import { marcaService } from '../services/marcasService'

/**
 * HU 1.3 · Filtrado de productos por marca seleccionada (G1-MAR-F03-filtrar).
 * Cada vez que cambia la marca (idMarca) le pide al servicio el filtrado
 * y devuelve una lista nueva, para que la vitrina se actualice sin residuos.
 */
export function useFiltroMarca(productos, idMarca) {
  // Se guarda junto con el idMarca para no mostrar resultados de una marca anterior
  const [filtrado, setFiltrado] = useState({ idMarca: null, lista: [] })

  useEffect(() => {
    if (idMarca === null || idMarca === undefined) return

    let activo = true

    async function filtrar() {
      try {
        const resultado = await marcaService.filtrarProductosPorMarca(idMarca, productos)
        if (activo) setFiltrado({ idMarca, lista: resultado })
      } catch {
        if (activo) setFiltrado({ idMarca, lista: [] })
      }
    }

    filtrar()

    return () => {
      activo = false
    }
  }, [productos, idMarca])

  // Sin marca seleccionada se muestra la vitrina completa
  const sinFiltro = idMarca === null || idMarca === undefined
  if (sinFiltro) return productos || []
  return filtrado.idMarca === idMarca ? filtrado.lista : []
}
// ===== G1-MAR · Marca · fin (HU 1.3 filtrar) =====