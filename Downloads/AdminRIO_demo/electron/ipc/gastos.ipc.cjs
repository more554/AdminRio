const { ipcMain, dialog } = require('electron');
const fs = require('fs');
const gastos = require('../database/repositories/gastos.repository.cjs');
const proveedores = require('../database/repositories/proveedores.repository.cjs');
const empleados = require('../database/repositories/empleados.repository.cjs');
const db = require('../database/connection.cjs');
const fechaValida = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
function parseCSV(texto) {
  const filas=[]; let fila=[], campo='', dentro=false;
  for (let i=0;i<texto.length;i++) { const c=texto[i]; if (c==='"' && dentro && texto[i+1]==='"') { campo+='"'; i++; } else if(c==='"') dentro=!dentro; else if(c===',' && !dentro) { fila.push(campo); campo=''; } else if((c==='\n'||c==='\r')&&!dentro) { if(c==='\r'&&texto[i+1]==='\n')i++; fila.push(campo); if(fila.some(x=>x.trim()))filas.push(fila); fila=[]; campo=''; } else campo+=c; }
  fila.push(campo); if(fila.some(x=>x.trim()))filas.push(fila); return filas;
}
function registrarGastosHandlers() {
  ipcMain.handle('gastos:listar', (_, filtros) => ({ ok:true, gastos:gastos.listar(filtros||{}) }));
  ipcMain.handle('gastos:guardar', (_, d) => {
    if (!d || typeof d.descripcion!=='string' || !d.descripcion.trim()) throw new Error('La descripción es obligatoria.');
    if (typeof d.categoria!=='string' || !d.categoria.trim()) throw new Error('Seleccioná una categoría.');
    if (!Number.isFinite(d.monto)||d.monto<=0) throw new Error('El importe debe ser mayor a cero.');
    const proveedor_id=d.proveedor_id?Number(d.proveedor_id):null, empleado_id=d.empleado_id?Number(d.empleado_id):null;
    if (proveedor_id && !proveedores.obtenerPorId(proveedor_id)) throw new Error('El proveedor no existe.');
    if (empleado_id && !empleados.obtenerPorId(empleado_id)) throw new Error('El empleado no existe.');
    if (d.categoria==='Proveedor'&&!proveedor_id) throw new Error('Seleccioná el proveedor de este gasto.');
    if (!fechaValida(d.fecha)) throw new Error('La fecha no es válida.');
    return { ok:true, id:Number(gastos.crear({ proveedor_id, empleado_id, descripcion:d.descripcion.trim(), categoria:d.categoria.trim(), monto:d.monto, fecha:d.fecha }).lastInsertRowid) };
  });
  ipcMain.handle('gastos:resumen-proveedor', (_, id) => gastos.obtenerResumenPorProveedor(id));
  ipcMain.handle('gastos:proveedor', (_, id) => gastos.obtenerPorProveedor(id));
  ipcMain.handle('gastos:importar-csv', async () => {
    const seleccion=await dialog.showOpenDialog({ title:'Importar gastos CSV', properties:['openFile'], filters:[{name:'CSV',extensions:['csv']}] });
    if(seleccion.canceled||!seleccion.filePaths.length)return {cancelado:true};
    const filas=parseCSV(fs.readFileSync(seleccion.filePaths[0],'utf8').replace(/^\uFEFF/,''));
    if(filas.length<2)throw new Error('El archivo no contiene registros.');
    const cabeceras=filas[0].map(x=>x.trim().toLowerCase());
    const indice=k=>cabeceras.indexOf(k);
    for(const k of ['fecha','descripcion','categoria','monto']) if(indice(k)<0) throw new Error(`Falta la columna obligatoria: ${k}`);
    const insertar=db.prepare('INSERT INTO gastos (fecha,descripcion,categoria,monto,proveedor_id,empleado_id) VALUES (?,?,?,?,?,?)');
    const tx=db.transaction(()=>{ let total=0; for(const f of filas.slice(1)) { const fecha=f[indice('fecha')]?.trim(), descripcion=f[indice('descripcion')]?.trim(), categoria=f[indice('categoria')]?.trim(), monto=Number(String(f[indice('monto')]||'').replace(',','.')); const p=indice('proveedor_id')>=0&&f[indice('proveedor_id')]?Number(f[indice('proveedor_id')]):null; const e=indice('empleado_id')>=0&&f[indice('empleado_id')]?Number(f[indice('empleado_id')]):null; if(!fechaValida(fecha)||!descripcion||!categoria||!Number.isFinite(monto)||monto<=0)throw new Error(`Registro inválido en la fila ${total+2}.`); if(p&&!proveedores.obtenerPorId(p))throw new Error(`Proveedor inexistente en la fila ${total+2}.`); if(e&&!empleados.obtenerPorId(e))throw new Error(`Empleado inexistente en la fila ${total+2}.`); insertar.run(fecha,descripcion,categoria,monto,p,e); total++; } return total; });
    return {cancelado:false,importados:tx()};
  });
}
module.exports={registrarGastosHandlers};
