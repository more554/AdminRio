const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('api', {
  sistema: { obtenerEstado: () => ipcRenderer.invoke('system:status') },
  gastos: {
    listarGastos: filtros => ipcRenderer.invoke('gastos:listar', filtros),
    guardarGasto: datos => ipcRenderer.invoke('gastos:guardar', datos),
    importarCSV: () => ipcRenderer.invoke('gastos:importar-csv'),
    obtenerResumenProveedor: id => ipcRenderer.invoke('gastos:resumen-proveedor', id),
    obtenerPorProveedor: id => ipcRenderer.invoke('gastos:proveedor', id)
  },
  proveedores: {
    obtenerTodos: () => ipcRenderer.invoke('proveedores:obtener'),
    crear: datos => ipcRenderer.invoke('proveedores:crear', datos),
    actualizar: datos => ipcRenderer.invoke('proveedores:actualizar', datos),
    eliminar: id => ipcRenderer.invoke('proveedores:eliminar', id),
    seleccionarImagen: id => ipcRenderer.invoke('proveedores:seleccionarImagen', id),
    obtenerImagen: id => ipcRenderer.invoke('proveedores:obtenerImagen', id)
  },
  pedidos: {
    obtenerPorProveedor: id => ipcRenderer.invoke('pedidos:obtener', id),
    obtenerResumen: id => ipcRenderer.invoke('pedidos:resumen', id),
    crear: datos => ipcRenderer.invoke('pedidos:crear', datos),
    actualizarEstado: datos => ipcRenderer.invoke('pedidos:actualizarEstado', datos),
    eliminar: id => ipcRenderer.invoke('pedidos:eliminar', id)
  },
  empleados: {
    listar: filtro => ipcRenderer.invoke('empleados:listar', filtro),
    crear: datos => ipcRenderer.invoke('empleados:crear', datos),
    actualizar: datos => ipcRenderer.invoke('empleados:actualizar', datos),
    eliminar: id => ipcRenderer.invoke('empleados:eliminar', id)
  },
  ventas: {
    listar: filtros => ipcRenderer.invoke('ventas:listar', filtros),
    crear: datos => ipcRenderer.invoke('ventas:crear', datos),
    crearCajaRapida: datos => ipcRenderer.invoke('ventas:crear-caja-rapida', datos),
    obtenerDetalle: id => ipcRenderer.invoke('ventas:detalle', id),
    resumenDia: fecha => ipcRenderer.invoke('ventas:resumen-dia', fecha)
  },
  sueldos: {
    listar: () => ipcRenderer.invoke('sueldos:listar'),
    crear: datos => ipcRenderer.invoke('sueldos:crear', datos),
    actualizarEstado: datos => ipcRenderer.invoke('sueldos:actualizar-estado', datos)
  },
  productos: {
    listar: () => ipcRenderer.invoke('productos:listar'),
    crear: datos => ipcRenderer.invoke('productos:crear', datos),
    moverStock: datos => ipcRenderer.invoke('productos:mover-stock', datos)
  },
  estadisticas: {
    resumen: fecha => ipcRenderer.invoke('estadisticas:resumen', fecha),
    movimientos: fecha => ipcRenderer.invoke('estadisticas:movimientos', fecha)
  },
  backup: { exportar: () => ipcRenderer.invoke('backup:exportar') }
});
