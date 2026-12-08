import { useEffect, useState } from 'react'
import { listarProductos, crearProducto, editarProducto, eliminarProducto } from './api.js'
import VentasReportes from './VentasReportes.jsx'

const VACIO = { nombre: '', descripcion: '', precio: '', cantidad: '' }
const STOCK_BAJO = 10
const idDe = (p) => p.id ?? p.idProducto ?? p.id_producto
const moneda = (n) => Number(n).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

const estiloResumen = { display: 'flex', gap: '16px', flexWrap: 'wrap', margin: '0 0 20px' }
const estiloDato = {
  flex: '1 1 180px',
  background: '#fff',
  border: '1px solid #dde5e2',
  borderRadius: '12px',
  padding: '16px 20px',
}
const estiloNumero = { fontSize: '1.6rem', fontWeight: 700, margin: 0 }
const estiloEtiqueta = { margin: 0, color: '#5b6b66', fontSize: '0.9rem' }

export default function ProductosView() {
  const [productos, setProductos] = useState([])
  const [form, setForm] = useState(VACIO)
  const [editandoId, setEditandoId] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [busqueda, setBusqueda] = useState('')

  async function cargar() {
    try {
      setProductos(await listarProductos())
    } catch (e) {
      setAviso({ tipo: 'error', texto: e.message })
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  async function guardar(e) {
    e.preventDefault()
    setAviso(null)
    try {
      if (editandoId === null) {
        await crearProducto(form)
        setAviso({ tipo: 'ok', texto: 'Producto creado' })
      } else {
        await editarProducto(editandoId, form)
        setAviso({ tipo: 'ok', texto: 'Producto actualizado' })
      }
      setForm(VACIO)
      setEditandoId(null)
      cargar()
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message || 'No se pudo guardar' })
    }
  }

  function empezarEdicion(p) {
    setEditandoId(idDe(p))
    setForm({
      nombre: p.nombre ?? '',
      descripcion: p.descripcion ?? '',
      precio: p.precio ?? '',
      cantidad: p.cantidad ?? '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelar() {
    setEditandoId(null)
    setForm(VACIO)
  }

  async function borrar(p) {
    if (!window.confirm(`¿Eliminar "${p.nombre}"?`)) return
    try {
      await eliminarProducto(idDe(p))
      setAviso({ tipo: 'ok', texto: 'Producto eliminado' })
      cargar()
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message || 'No se pudo eliminar' })
    }
  }

  const texto = busqueda.trim().toLowerCase()
  const filtrados = productos.filter(
    (p) =>
      (p.nombre ?? '').toLowerCase().includes(texto) ||
      (p.descripcion ?? '').toLowerCase().includes(texto)
  )
  const valorTotal = productos.reduce((s, p) => s + Number(p.precio) * Number(p.cantidad), 0)
  const pocoStock = productos.filter((p) => Number(p.cantidad) < STOCK_BAJO).length

  return (
    <>
      <div style={estiloResumen}>
        <div style={estiloDato}>
          <p style={estiloNumero}>{productos.length}</p>
          <p style={estiloEtiqueta}>Productos registrados</p>
        </div>
        <div style={estiloDato}>
          <p style={estiloNumero}>{moneda(valorTotal)}</p>
          <p style={estiloEtiqueta}>Valor del inventario</p>
        </div>
        <div style={estiloDato}>
          <p style={{ ...estiloNumero, color: pocoStock > 0 ? '#b3261e' : 'inherit' }}>{pocoStock}</p>
          <p style={estiloEtiqueta}>Con stock bajo (menos de {STOCK_BAJO})</p>
        </div>
      </div>

      <section className="tarjeta">
        <h2>{editandoId === null ? 'Nuevo producto' : `Editar producto ${editandoId}`}</h2>
        <form className="rejilla" onSubmit={guardar}>
          <label>
            Nombre
            <input value={form.nombre} onChange={cambiar('nombre')} required />
          </label>
          <label>
            Descripción
            <input value={form.descripcion} onChange={cambiar('descripcion')} />
          </label>
          <label>
            Precio
            <input type="number" min="0" step="any" value={form.precio} onChange={cambiar('precio')} required />
          </label>
          <label>
            Cantidad
            <input type="number" min="0" step="1" value={form.cantidad} onChange={cambiar('cantidad')} required />
          </label>
          <div className="acciones">
            <button className="btn">{editandoId === null ? 'Guardar producto' : 'Guardar cambios'}</button>
            {editandoId !== null && (
              <button type="button" className="btn btn-claro" onClick={cancelar}>
                Cancelar
              </button>
            )}
          </div>
        </form>
        {aviso && <p className={`aviso ${aviso.tipo}`}>{aviso.texto}</p>}
      </section>

      <section className="tarjeta">
        <h2>Productos</h2>
        <input
          type="search"
          placeholder="Buscar por nombre o descripción..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          style={{ width: '100%', marginBottom: '16px', padding: '10px 12px', boxSizing: 'border-box' }}
        />
        {productos.length === 0 ? (
          <p className="vacio">Aún no hay productos. Agrega el primero con el formulario.</p>
        ) : filtrados.length === 0 ? (
          <p className="vacio">Ningún producto coincide con "{busqueda}".</p>
        ) : (
          <div className="tabla-scroll">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th className="num">Precio</th>
                  <th className="num">Cantidad</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((p) => {
                  const bajo = Number(p.cantidad) < STOCK_BAJO
                  return (
                    <tr key={idDe(p)} style={bajo ? { background: '#fdecea' } : undefined}>
                      <td>{idDe(p)}</td>
                      <td>{p.nombre}</td>
                      <td>{p.descripcion}</td>
                      <td className="num">{moneda(p.precio)}</td>
                      <td className="num" style={bajo ? { color: '#b3261e', fontWeight: 700 } : undefined}>
                        {p.cantidad}
                        {bajo ? ' ⚠' : ''}
                      </td>
                      <td className="fila-acciones">
                        <button className="btn btn-claro" onClick={() => empezarEdicion(p)}>
                          Editar
                        </button>
                        <button className="btn btn-peligro" onClick={() => borrar(p)}>
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section><VentasReportes productos={productos} onVenta={cargar} />
    </>
  )
}