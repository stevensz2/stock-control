import { useState } from 'react'
import { editarProducto } from './api.js'

const CLAVE = 'stockcontrol_ventas'
const idDe = (p) => p.id ?? p.idProducto ?? p.id_producto
const moneda = (n) => Number(n).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

function leerVentas() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || []
  } catch {
    return []
  }
}

export default function VentasReportes({ productos, onVenta }) {
  const [ventas, setVentas] = useState(leerVentas)
  const [productoId, setProductoId] = useState('')
  const [unidades, setUnidades] = useState('')
  const [aviso, setAviso] = useState(null)
  const [enviando, setEnviando] = useState(false)

  async function vender(e) {
    e.preventDefault()
    const p = productos.find((x) => String(idDe(x)) === productoId)
    const n = Number(unidades)
    if (!p || !Number.isInteger(n) || n < 1) {
      setAviso({ tipo: 'error', texto: 'Elige un producto y una cantidad válida' })
      return
    }
    if (n > Number(p.cantidad)) {
      setAviso({ tipo: 'error', texto: `Solo hay ${p.cantidad} unidades` })
      return
    }
    setEnviando(true)
    try {
      await editarProducto(idDe(p), {
        nombre: p.nombre,
        descripcion: p.descripcion ?? '',
        precio: p.precio,
        cantidad: Number(p.cantidad) - n,
      })
      const venta = { fecha: new Date().toLocaleString('es-CO'), nombre: p.nombre, unidades: n, total: n * Number(p.precio) }
      const nuevas = [venta, ...ventas]
      setVentas(nuevas)
      localStorage.setItem(CLAVE, JSON.stringify(nuevas))
      setUnidades('')
      setAviso({ tipo: 'ok', texto: 'Venta registrada' })
      await onVenta()
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message || 'No se pudo registrar la venta' })
    } finally {
      setEnviando(false)
    }
  }

  const ingresos = ventas.reduce((s, v) => s + v.total, 0)
  const vendidas = ventas.reduce((s, v) => s + v.unidades, 0)

  return (
    <>
      <section className="tarjeta">
        <h2>Registrar venta</h2>
        <form className="rejilla" onSubmit={vender}>
          <label>
            Producto
            <select value={productoId} onChange={(e) => setProductoId(e.target.value)} required>
              <option value="">Selecciona...</option>
              {productos.map((p) => (
                <option key={idDe(p)} value={idDe(p)}>
                  {p.nombre} (hay {p.cantidad})
                </option>
              ))}
            </select>
          </label>
          <label>
            Unidades
            <input type="number" min="1" step="1" value={unidades} onChange={(e) => setUnidades(e.target.value)} required />
          </label>
          <div className="acciones">
            <button className="btn" disabled={enviando}>Vender</button>
          </div>
        </form>
        {aviso && <p className={`aviso ${aviso.tipo}`}>{aviso.texto}</p>}
      </section>

      <section className="tarjeta">
        <h2>Reporte de ventas</h2>
        <p>
          Ventas: <strong>{ventas.length}</strong> · Unidades: <strong>{vendidas}</strong> · Ingresos: <strong>{moneda(ingresos)}</strong>
        </p>
        {ventas.length === 0 ? (
          <p className="vacio">Aún no hay ventas.</p>
        ) : (
          <div className="tabla-scroll">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th className="num">Unidades</th>
                  <th className="num">Total</th>
                </tr>
              </thead>
              <tbody>
                {ventas.map((v, i) => (
                  <tr key={i}>
                    <td>{v.fecha}</td>
                    <td>{v.nombre}</td>
                    <td className="num">{v.unidades}</td>
                    <td className="num">{moneda(v.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}