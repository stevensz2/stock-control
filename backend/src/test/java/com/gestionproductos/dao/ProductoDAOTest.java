package com.gestionproductos.dao;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.gestionproductos.model.Producto;

/**
 * Pruebas de integración de ProductoDAO contra MySQL (base stock_control).
 * El servicio de MySQL debe estar iniciado.
 */
class ProductoDAOTest {

    private static final String CODIGO = "TEST001";
    private ProductoDAO dao;

    private Producto nuevoProducto() {
        Producto p = new Producto();
        p.setCodigo(CODIGO);
        p.setNombre("Producto de prueba");
        p.setDescripcion("Creado por JUnit");
        p.setPrecioCompra(10.00);
        p.setPrecioVenta(15.00);
        p.setStockActual(10);
        p.setStockMinimo(5);
        return p;
    }

    private void borrarSiExiste() {
        Producto existente = dao.buscarPorCodigo(CODIGO);
        if (existente != null) {
            dao.eliminar(existente.getIdProducto());
        }
    }

    @BeforeEach
    void setUp() {
        dao = new ProductoDAO();
        borrarSiExiste();
    }

    @AfterEach
    void tearDown() {
        borrarSiExiste();
    }

    @Test
    void cp01_guardarProductoValido() {
        dao.guardar(nuevoProducto());
        Producto guardado = dao.buscarPorCodigo(CODIGO);
        assertNotNull(guardado);
        assertNotNull(guardado.getIdProducto());
    }

    @Test
    void cp02_buscarPorCodigoExistente() {
        dao.guardar(nuevoProducto());
        assertEquals("Producto de prueba", dao.buscarPorCodigo(CODIGO).getNombre());
    }

    @Test
    void cp03_buscarPorCodigoInexistente() {
        assertNull(dao.buscarPorCodigo("NOEXISTE999"));
    }

    @Test
    void cp04_guardarCodigoDuplicado() {
        dao.guardar(nuevoProducto());
        dao.guardar(nuevoProducto()); // el DAO rechaza el duplicado internamente
        long cantidad = dao.listarTodos().stream()
                .filter(p -> CODIGO.equals(p.getCodigo()))
                .count();
        assertEquals(1, cantidad);
    }

    @Test
    void cp05_actualizarStock() {
        dao.guardar(nuevoProducto());
        Producto p = dao.buscarPorCodigo(CODIGO);
        p.setStockActual(25);
        dao.actualizar(p);
        assertEquals(25, dao.buscarPorCodigo(CODIGO).getStockActual());
    }

    @Test
    void cp06_listarProductos() {
        dao.guardar(nuevoProducto());
        List<Producto> lista = dao.listarTodos();
        assertNotNull(lista);
        assertFalse(lista.isEmpty());
    }

    @Test
    void cp07_eliminarProducto() {
        dao.guardar(nuevoProducto());
        Producto p = dao.buscarPorCodigo(CODIGO);
        dao.eliminar(p.getIdProducto());
        assertNull(dao.buscarPorCodigo(CODIGO));
    }
}
