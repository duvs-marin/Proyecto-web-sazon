// ===== G1-MAR · Marca · inicio =====
import { useState } from 'react'
import { normalizarNFC } from '@/features/catalogo/utils/normalizarTexto'
import styles from './MarcaForm.module.css'

/**
 * HU 1.2 · Creación de nueva marca corporativa (G1-MAR-F02-crear).
 * Formulario semántico que envía la marca al servicio con validación previa.
 */
export default function MarcaForm({ onCrearMarca, siguienteId = 1, creando = false }) {
  // Si el usuario no escribe un ID, se sugiere el siguiente disponible
  const [idEditado, setIdEditado] = useState(null)
  const idMarca = idEditado ?? String(siguienteId)
  const [nombreMarca, setNombreMarca] = useState('')
  const [mensajeError, setMensajeError] = useState('')
  const [mensajeExito, setMensajeExito] = useState('')

  const manejarEnvio = async (evento) => {
    evento.preventDefault()
    setMensajeError('')
    setMensajeExito('')

    const idNumerico = Number(idMarca)
    const nombreLimpio = normalizarNFC(nombreMarca)

    // Validación previa de campos obligatorios
    if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
      setMensajeError('El ID de la marca debe ser un número entero mayor a 0.')
      return
    }
    if (!nombreLimpio) {
      setMensajeError('El nombre de la marca es obligatorio.')
      return
    }

    try {
      const creada = await onCrearMarca({ idMarca: idNumerico, nombreMarca: nombreLimpio })
      setNombreMarca('')
      setIdEditado(null)
      setMensajeExito(`Marca "${creada.nombreMarca}" registrada correctamente.`)
    } catch (error) {
      setMensajeError(error?.message || 'No fue posible registrar la marca.')
    }
  }

  return (
    <form className={styles.formulario} onSubmit={manejarEnvio} noValidate>
      <fieldset className={styles.grupo} disabled={creando}>
        <legend className={styles.leyenda}>Registrar nueva marca</legend>

        <div className={styles.campo}>
          <label htmlFor="marca-id-marca" className={styles.etiqueta}>
            ID de la marca
          </label>
          <input
            id="marca-id-marca"
            name="idMarca"
            type="number"
            min="1"
            step="1"
            required
            className={styles.entrada}
            value={idMarca}
            onChange={(e) => setIdEditado(e.target.value)}
          />
        </div>

        <div className={styles.campo}>
          <label htmlFor="marca-nombre-marca" className={styles.etiqueta}>
            Nombre de la marca
          </label>
          <input
            id="marca-nombre-marca"
            name="nombreMarca"
            type="text"
            maxLength="60"
            required
            placeholder="Ej: Colcafé"
            className={styles.entrada}
            value={nombreMarca}
            onChange={(e) => setNombreMarca(e.target.value)}
          />
        </div>

        {mensajeError && (
          <p className={styles.alertaError} role="alert">
            {mensajeError}
          </p>
        )}
        {mensajeExito && (
          <p className={styles.alertaExito} role="status">
            {mensajeExito}
          </p>
        )}

        <button type="submit" className={`catalogo-marca-btn ${styles.boton}`}>
          {creando ? 'Guardando...' : 'Guardar marca'}
        </button>
      </fieldset>
    </form>
  )
}
// ===== G1-MAR · Marca · fin =====