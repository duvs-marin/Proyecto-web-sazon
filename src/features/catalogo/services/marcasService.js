import { MARCAS_SEMILLA } from '../data/marcas'
import { PRODUCTOS_SEMILLA } from '../data/productos'
import { normalizarNFC, normalizarBusquedaNFD } from '../utils/normalizarTexto'

const STORAGE_KEY = 'sazon_g1_marcas_session'

function obtenerMarcasAlmacenadas() {
  const guardado = sessionStorage.getItem(STORAGE_KEY)
  if (guardado) {
    try {
      const parsed = JSON.parse(guardado)
      if (Array.isArray(parsed)) return parsed
    } catch {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }
  const iniciales = MARCAS_SEMILLA.map((m) => ({
    idMarca: Number(m.idMarca),
    nombreMarca: normalizarNFC(m.nombreMarca),
  }))
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(iniciales))
  return iniciales
}

export const marcaValidacion = {
  validarMarca({ idMarca, nombreMarca }, marcasExistentes = []) {
    const idNumerico = Number(idMarca)
    const nombreLimpio = normalizarNFC(nombreMarca)

    if (!idMarca || Number.isNaN(idNumerico) || idNumerico <= 0) {
      throw new Error('El ID de la marca debe ser un número entero positivo.')
    }
    if (!nombreLimpio) {
      throw new Error('El nombre de la marca es obligatorio.')
    }
    const idRepetido = marcasExistentes.some((m) => Number(m.idMarca) === idNumerico)
    if (idRepetido) {
      throw new Error(`Ya existe una marca registrada con el ID ${idNumerico}.`)
    }
    const nombreRepetido = marcasExistentes.some(
      (m) => normalizarBusquedaNFD(m.nombreMarca) === normalizarBusquedaNFD(nombreLimpio)
    )
    if (nombreRepetido) {
      throw new Error(`La marca "${nombreLimpio}" ya se encuentra registrada.`)
    }

    return {
      idMarca: idNumerico,
      nombreMarca: nombreLimpio,
    }
  },
}

export const marcaService = {
  async listarMarcas() {
    const marcas = obtenerMarcasAlmacenadas()
    return marcas.map((marca) => ({
      ...marca,
      nombreMarca: normalizarNFC(marca.nombreMarca),
    }))
  },

  async crearMarca(nuevaMarca) {
    const actuales = obtenerMarcasAlmacenadas()
    const marcaValidada = marcaValidacion.validarMarca(nuevaMarca, actuales)
    const actualizadas = [...actuales, marcaValidada]
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(actualizadas))
    return marcaValidada
  },

  async filtrarProductosPorMarca(idMarca, productos = PRODUCTOS_SEMILLA) {
    const lista = Array.isArray(productos) ? productos : PRODUCTOS_SEMILLA
    if (!idMarca) {
      return [...lista]
    }
    const marcas = obtenerMarcasAlmacenadas()
    const marcaEncontrada = marcas.find((m) => Number(m.idMarca) === Number(idMarca))
    if (!marcaEncontrada) {
      return []
    }
    // Comparación por id si el producto lo trae; si no, por nombre ignorando tildes y mayúsculas (NFD)
    const objetivo = normalizarBusquedaNFD(marcaEncontrada.nombreMarca)
    return lista.filter((producto) => {
      if (producto.idMarca !== undefined && producto.idMarca !== null) {
        return Number(producto.idMarca) === Number(idMarca)
      }
      return normalizarBusquedaNFD(producto.marca) === objetivo
    })
  },
}