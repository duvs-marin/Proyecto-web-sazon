import { useState, useEffect } from 'react'
import { marcaService } from '../services/marcasService'

export function useMarcas() {
  const [marcas, setMarcas] = useState([])
  const [cargandoMarcas, setCargandoMarcas] = useState(true)
  const [errorMarcas, setErrorMarcas] = useState(null)
  // ===== G1-MAR · Marca · inicio (HU 1.2 crear) =====
  const [creandoMarca, setCreandoMarca] = useState(false)
  // ===== G1-MAR · Marca · fin (HU 1.2 crear) =====

  useEffect(() => {
    let activo = true

    async function iniciarCarga() {
      try {
        setCargandoMarcas(true)
        setErrorMarcas(null)
        const data = await marcaService.listarMarcas()
        if (activo) {
          setMarcas(Array.isArray(data) ? data : [])
        }
      } catch (err) {
        if (activo) {
          setErrorMarcas(err?.message || 'No fue posible cargar las marcas corporativas.')
        }
      } finally {
        if (activo) {
          setCargandoMarcas(false)
        }
      }
    }

    iniciarCarga()

    return () => {
      activo = false
    }
  }, [])

  // ===== G1-MAR · Marca · inicio (HU 1.2 crear) =====
  async function crearMarca(nuevaMarca) {
    setCreandoMarca(true)
    try {
      const creada = await marcaService.crearMarca(nuevaMarca)
      setMarcas((actuales) => [...actuales, creada])
      return creada
    } finally {
      setCreandoMarca(false)
    }
  }

  const siguienteIdMarca =
    marcas.reduce((max, m) => Math.max(max, Number(m.idMarca) || 0), 0) + 1
  // ===== G1-MAR · Marca · fin (HU 1.2 crear) =====

  return {
    marcas,
    cargandoMarcas,
    errorMarcas,
    crearMarca,
    creandoMarca,
    siguienteIdMarca,
  }
}