import axiosClient from '@/core/api/axiosClient'
import { PRODUCTOS_SEMILLA } from '../data/productos'

let productosLocales = [...PRODUCTOS_SEMILLA]

const RECETAS_RELACIONADAS_FALLBACK = [
  {
    id: 'rec-101',
    productoId: 1,
    titulo: 'Tiramisú Clásico con Café Sello Rojo',
    tiempoPreparacion: '35 min',
    dificultad: 'Media',
  },
  {
    id: 'rec-102',
    productoId: 2,
    titulo: 'Brownies Melcochudos de Chocolatina Jet',
    tiempoPreparacion: '40 min',
    dificultad: 'Fácil',
  },
  {
    id: 'rec-103',
    productoId: 3,
    titulo: 'Cheesecake Frío de Fresa y Galletas Festival',
    tiempoPreparacion: '25 min',
    dificultad: 'Fácil',
  },
  {
    id: 'rec-104',
    productoId: 4,
    titulo: 'Spaghetti Doria a la Boloñesa Tradicional',
    tiempoPreparacion: '30 min',
    dificultad: 'Fácil',
  },
  {
    id: 'rec-105',
    productoId: 5,
    titulo: 'Arroz Paisa Rápido con Salchicha Zenú',
    tiempoPreparacion: '25 min',
    dificultad: 'Fácil',
  },
  {
    id: 'rec-106',
    productoId: 6,
    titulo: 'Carlota Cremosa con Colección de postres con piña',
    tiempoPreparacion: '30 min',
    dificultad: 'Fácil',
  },
]

export const catalogoService = {
  async listarTodos(params = {}) {
    try {
      const response = await axiosClient.get('/catalogo', { params })
      const data = response.data
      return Array.isArray(data) && data.length > 0 ? data : [...productosLocales]
    } catch (error) {
      console.warn('Usando catálogo local de productos:', error.message)
      return [...productosLocales]
    }
  },

  async buscarPorId(id) {
    try {
      const response = await axiosClient.get(`/catalogo/${id}`)
      if (response.data && response.data.id) {
        return response.data
      }
    } catch (error) {
      console.warn(`Consultando producto ${id} desde catálogo local:`, error.message)
    }

    const productoEncontrado = productosLocales.find(
      (producto) => String(producto.id) === String(id),
    )

    if (!productoEncontrado) {
      throw new Error(`No se encontró el producto con ID ${id}.`)
    }

    return productoEncontrado
  },

  async crearProducto(nuevoProducto) {
    const siguienteId =
      productosLocales.reduce((maxId, item) => Math.max(maxId, Number(item.id) || 0), 0) + 1

    const payload = {
      id: siguienteId,
      nombre: String(nuevoProducto.nombre || '').trim(),
      idMarca: Number(nuevoProducto.idMarca),
      marca: String(nuevoProducto.marca || '').trim(),
      idCategoria: Number(nuevoProducto.idCategoria),
      categoria: String(nuevoProducto.categoria || '').trim(),
      presentacionGramos: Number(nuevoProducto.presentacionGramos),
      descripcion: String(nuevoProducto.descripcion || '').trim(),
      imagen:
        String(nuevoProducto.imagen || '').trim() ||
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
      disponible: Boolean(nuevoProducto.disponible ?? true),
    }

    try {
      const response = await axiosClient.post('/catalogo', payload)
      if (response.data && response.data.id) {
        productosLocales = [response.data, ...productosLocales]
        return response.data
      }
    } catch (error) {
      console.warn('Registrando producto en catálogo local:', error.message)
    }

    productosLocales = [payload, ...productosLocales]
    return payload
  },

  async actualizarProducto(id, datosActualizados) {
    const actual = productosLocales.find((p) => String(p.id) === String(id)) || {}

    const payload = {
      ...actual,
      id: actual.id ?? id,
      nombre: String(datosActualizados.nombre || '').trim(),
      idMarca: Number(datosActualizados.idMarca),
      marca: String(datosActualizados.marca || '').trim(),
      idCategoria: Number(datosActualizados.idCategoria),
      categoria: String(datosActualizados.categoria || '').trim(),
      presentacionGramos: Number(datosActualizados.presentacionGramos),
      descripcion: String(datosActualizados.descripcion || '').trim(),
      imagen:
        String(datosActualizados.imagen || '').trim() ||
        actual.imagen ||
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
      disponible: Boolean(datosActualizados.disponible ?? actual.disponible ?? true),
    }

    try {
      const response = await axiosClient.put(`/catalogo/${id}`, payload)
      if (response.data && response.data.id) {
        productosLocales = productosLocales.map((p) =>
          String(p.id) === String(id) ? response.data : p,
        )
        return response.data
      }
    } catch (error) {
      console.warn(`Actualizando producto ${id} en catálogo local:`, error.message)
    }

    productosLocales = productosLocales.map((p) =>
      String(p.id) === String(id) ? payload : p,
    )
    return payload
  },

  async eliminarProducto(id) {
    try {
      await axiosClient.delete(`/catalogo/${id}`)
    } catch (error) {
      console.warn(`Eliminando producto ${id} en catálogo local:`, error.message)
    }

    productosLocales = productosLocales.filter((p) => String(p.id) !== String(id))
    return true
  },

  async listarRecetasPorProducto(productoId) {
    try {
      const response = await axiosClient.get('/recetario', {
        params: { productoId },
      })
      if (Array.isArray(response.data)) {
        return response.data
      }
    } catch (error) {
      console.warn(
        `Usando recetas de respaldo para producto ${productoId}:`,
        error.message,
      )
    }

    return RECETAS_RELACIONADAS_FALLBACK.filter(
      (receta) => String(receta.productoId) === String(productoId),
    )
  },

  async getCatalogo(params = {}) {
    return this.listarTodos(params)
  },
}