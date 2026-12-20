const $ = selector => document.querySelector(selector);
const formato = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });
const hoyISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0,10); };
const fechaHumana = value => value ? new Date(`${value}T12:00:00`).toLocaleDateString('es-AR') : '—';
const texto = (tag, className, value) => { const el=document.createElement(tag); if(className)el.className=className; el.textContent=value ?? ''; return el; };
const celda = (fila, valor, clase='') => { const td=document.createElement('td'); td.textContent=valor ?? '—'; if(clase)td.className=clase; fila.append(td); return td; };
const mostrarError = (target, error) => { $(target).textContent=error?.message || 'Ocurrió un error.'; };
const setEmpty = (target, cols, msg) => { const tr=document.createElement('tr'); const td=texto('td','empty',msg); td.colSpan=cols; tr.append(td); $(target).replaceChildren(tr); };
let empleadosActuales=[], proveedoresActuales=[], sueldosActuales=[];



document.addEventListener("keydown", (event) => {

    if (event.key === "F2") {
        event.preventDefault();

        const inputPrecio = document.querySelector("#cobro-precio");

        if (inputPrecio) {
            inputPrecio.focus();
            inputPrecio.select();
        }
    }

});
let rubroSeleccionado = null;
const ventas = []; // Array donde se almacenan los ítems de la venta

const botonesRubros = document.querySelectorAll('.categorias button');

botonesRubros.forEach(boton => {
  boton.addEventListener('click', () => {
    // Obtiene el valor de data-rubro (o usa boton.textContent.trim() si no usas data-rubro)
    rubroSeleccionado = boton.dataset.rubro;
    console.log(`Rubro seleccionado: ${rubroSeleccionado}`); // Nota: usa comillas invertidas ``

    botonesRubros.forEach(btn => btn.classList.remove('activo'));
    boton.classList.add('activo');
  });
});

// Ejemplo de función para guardar el ítem cuando ingresas el precio
function agregarVenta(precioIngresado) {
  if (!rubroSeleccionado) {
    alert("Por favor, selecciona un rubro primero.");
    return;
  }

  const nuevaVenta = {
    descripcion: rubroSeleccionado,
    precio: Number(precioIngresado)
  };

  ventas.push(nuevaVenta);
  console.log("Ventas registradas:", ventas);
}


const titulos = {cobrar:['  ','Ingresá importes manualmente y registrá cada venta.'],inicio:['Resumen general','Actividad y movimientos del negocio.'],gastos:['Gastos','Registro e historial de egresos.'],ventas:['Ventas','Registro e historial de ventas diarias.'],proveedores:['Proveedores','Contactos, pedidos y movimientos de proveedores.'],empleados:['Empleados','Personal, datos de contacto y estado laboral.'],sueldos:['Sueldos','Pagos realizados y pendientes.'],productos:['Productos y stock','Inventario, precios y movimientos de existencias.'],estadisticas:['Estadísticas','Resumen financiero por fecha.']};
function navegar(vista) {
  if(!titulos[vista])vista='inicio';
  document.querySelectorAll('.vista').forEach(x=>x.classList.toggle('activa',x.id===`vista-${vista}`));
  document.querySelectorAll('[data-vista]').forEach(x=>x.classList.toggle('activo',x.dataset.vista===vista));
  $('#titulo-vista').textContent=titulos[vista][0]; $('#subtitulo-vista').textContent=titulos[vista][1];
  if(vista==='cobrar')iniciarCajaRapida(); if(vista==='inicio')cargarInicio(); if(vista==='gastos')cargarGastos(); if(vista==='ventas')cargarVentas(); if(vista==='proveedores')cargarProveedores(); if(vista==='empleados')cargarEmpleados(); if(vista==='sueldos')cargarSueldos(); if(vista==='productos')cargarProductos(); if(vista==='estadisticas')cargarEstadisticas();
}
$('#navegacion').addEventListener('click',e=>{const a=e.target.closest('[data-vista]');if(!a)return;e.preventDefault();location.hash=a.dataset.vista;navegar(a.dataset.vista);});
document.querySelectorAll('[data-ir]').forEach(b=>b.addEventListener('click',()=>{location.hash=b.dataset.ir;navegar(b.dataset.ir);}));
window.addEventListener('hashchange',()=>navegar(location.hash.slice(1)));
$('#fecha-hoy').textContent=new Date().toLocaleDateString('es-AR',{weekday:'short',day:'2-digit',month:'long',year:'numeric'});

async function cargarEmpleadosSelectores() {
  empleadosActuales=await window.api.empleados.listar('');
  const activos=empleadosActuales.filter(e=>e.estado==='activo');
  const llenar=(selector, placeholder, value='')=>{const select=$(selector);const actual=select.value;select.replaceChildren(new Option(placeholder,''));activos.forEach(e=>select.add(new Option(`${e.nombre} ${e.apellido}`,e.id)));if(value)select.value=String(value);else if(actual)select.value=actual;};
  llenar('#empleado-gasto','Sin asignar'); llenar('#sueldo-empleado','Seleccionar empleado');
}
async function cargarProveedoresSelector() {
  proveedoresActuales=await window.api.proveedores.obtenerTodos(); const select=$('#proveedor-gasto'); const actual=select.value; select.replaceChildren(new Option('Sin proveedor asociado','')); proveedoresActuales.forEach(p=>select.add(new Option(p.nombre,p.id)));select.value=actual;
}

async function cargarInicio(){
  try{
    const fecha=hoyISO(); const [r,emp,movs]=await Promise.all([window.api.estadisticas.resumen(fecha),window.api.empleados.listar(''),window.api.estadisticas.movimientos(fecha)]);
    $('#inicio-ventas').textContent=formato.format(r.ventas.total);$('#inicio-cantidad-ventas').textContent=`${r.ventas.cantidad} registros`;
    $('#inicio-gastos').textContent=formato.format(r.gastos.total);$('#inicio-cantidad-gastos').textContent=`${r.gastos.cantidad} registros`;
    $('#inicio-balance').textContent=formato.format(r.balance);$('#inicio-empleados').textContent=emp.filter(e=>e.estado==='activo').length;
    const body=$('#inicio-movimientos');body.replaceChildren();if(!movs.length){setEmpty('#inicio-movimientos',4,'No hay movimientos registrados hoy.');return;}
    movs.forEach(m=>{const tr=document.createElement('tr');celda(tr,m.tipo);celda(tr,m.detalle);celda(tr,fechaHumana(m.fecha));celda(tr,formato.format(m.importe),'right amount');body.append(tr);});
  }catch(e){console.error(e);setEmpty('#inicio-movimientos',4,'No se pudo cargar el resumen.');}
}













$('#categoria').addEventListener('change',()=>$('#proveedor-gasto').required=$('#categoria').value==='Proveedor');
$('#form-gasto').addEventListener('submit',async e=>{
  e.preventDefault();const btn=e.submitter;btn.disabled=true;$('#estado-gasto').textContent='Guardando...';
  try{await window.api.gastos.guardarGasto({descripcion:$('#descripcion').value,categoria:$('#categoria').value,monto:Number($('#monto').value),proveedor_id:$('#proveedor-gasto').value?Number($('#proveedor-gasto').value):null,empleado_id:$('#empleado-gasto').value?Number($('#empleado-gasto').value):null,fecha:$('#fecha-gasto').value});e.target.reset();$('#fecha-gasto').value=hoyISO();await Promise.all([cargarGastos(),cargarInicio()]);$('#estado-gasto').textContent='Gasto guardado correctamente.';}
  catch(err){mostrarError('#estado-gasto',err);}finally{btn.disabled=false;}
});
async function cargarGastos(){
  try{await Promise.all([cargarProveedoresSelector(),cargarEmpleadosSelectores()]);const filtros={desde:$('#gastos-desde').value,hasta:$('#gastos-hasta').value};const r=await window.api.gastos.listarGastos(filtros);const gastos=r.gastos||[];let total=0;const body=$('#lista-gastos');body.replaceChildren();if(!gastos.length)setEmpty('#lista-gastos',6,'No hay gastos para el período seleccionado.');
    gastos.forEach(g=>{total+=Number(g.monto);const tr=document.createElement('tr');celda(tr,g.descripcion);celda(tr,g.categoria);celda(tr,g.proveedor_nombre||'—');celda(tr,g.empleado_nombre||'Sin asignar');celda(tr,fechaHumana(g.fecha));celda(tr,formato.format(g.monto),'right amount');body.append(tr);});$('#total-gastos').textContent=formato.format(total);$('#cantidad-gastos').textContent=gastos.length;
  }catch(e){console.error(e);mostrarError('#estado-gasto',e);}
}
$('#btn-recargar-gastos').addEventListener('click',cargarGastos);$('#btn-filtrar-gastos').addEventListener('click',cargarGastos);$('#btn-limpiar-filtro-gastos').addEventListener('click',()=>{$('#gastos-desde').value='';$('#gastos-hasta').value='';cargarGastos();});
$('#btn-importar-gastos').addEventListener('click',async()=>{try{const r=await window.api.gastos.importarCSV();if(!r.cancelado){$('#estado-gasto').textContent=`Se importaron ${r.importados} gastos.`;await Promise.all([cargarGastos(),cargarInicio()]);}}catch(e){mostrarError('#estado-gasto',e);}});

$('#fecha-gasto').value=hoyISO();$('#empleado-ingreso').value=hoyISO();$('#estadistica-fecha').value=hoyISO();$('#sueldo-fecha-pago').value=hoyISO();
async function cargarVentas(){try{const ventas=await window.api.ventas.listar({desde:$('#ventas-desde').value,hasta:$('#ventas-hasta').value});const body=$('#lista-ventas');body.replaceChildren();let total=0;if(!ventas.length)setEmpty('#lista-ventas',7,'No hay ventas registradas.');ventas.forEach(v=>{total+=v.importe;const tr=document.createElement('tr');celda(tr,fechaHumana(v.fecha));celda(tr,v.empleado_nombre||'Caja rápida');celda(tr,v.observaciones||'—');celda(tr,v.cantidad_lineas||'—');celda(tr,formato.format(v.importe),'right amount');celda(tr,v.recibido_centavos==null?'—':formato.format(v.recibido_centavos/100),'right');celda(tr,v.vuelto_centavos==null?'—':formato.format(v.vuelto_centavos/100),'right');body.append(tr);});$('#ventas-periodo-total').textContent=formato.format(total);const r=await window.api.ventas.resumenDia(hoyISO());$('#ventas-hoy-total').textContent=formato.format(r.total);$('#ventas-hoy-cantidad').textContent=`${r.cantidad} registros`;}catch(e){console.error(e);mostrarError('#estado-venta',e);}}
$('#btn-filtrar-ventas').addEventListener('click',cargarVentas);

// Caja rápida: los renglones son importes manuales, no productos del inventario.
let itemsCaja = [];
let itemSeleccionado = null;
let cajaInicializada = false;
const aCentavos = valor => Math.round(Number(valor) * 100);
const desdeCentavos = centavos => formato.format(centavos / 100);
const totalCajaCentavos = () => itemsCaja.reduce((suma, item) => suma + item.cantidad * item.precio_centavos, 0);

function iniciarCajaRapida() {
  if (!cajaInicializada) {
    $('#fecha-comprobante').value = hoyISO();
    cajaInicializada = true;
  }
  renderizarItemsCaja();
  $('#cobro-precio').focus();
}

function renderizarItemsCaja() {
  const body = $('#productos-venta');
  body.replaceChildren();
  itemsCaja.forEach((item, indice) => {
    const fila = document.createElement('tr');
    fila.className = indice === itemSeleccionado ? 'seleccionado' : '';
    fila.addEventListener('click', () => { itemSeleccionado = indice; renderizarItemsCaja(); });
    celda(fila, indice + 1);
    celda(fila, item.descripcion || 'Importe manual');
    celda(fila, item.cantidad);
    celda(fila, desdeCentavos(item.precio_centavos), 'right');
    celda(fila, desdeCentavos(item.cantidad * item.precio_centavos), 'right amount');
    body.append(fila);
  });
  $('#tabla-vacia').hidden = itemsCaja.length > 0;
  $('#cantidad-lineas').textContent = itemsCaja.reduce((s, item) => s + item.cantidad, 0);
  $('#total').textContent = desdeCentavos(totalCajaCentavos());
}

$('#form-item-rapido').addEventListener('submit', event => {
  event.preventDefault();
  const descripcion = $('#cobro-descripcion').value.trim();
  const cantidad = Number($('#cobro-cantidad').value);
  const precioCentavos = aCentavos($('#cobro-precio').value);
  if (!Number.isInteger(cantidad) || cantidad < 1 || !Number.isSafeInteger(precioCentavos) || precioCentavos < 1) {
    alert('Ingresá una cantidad válida y un precio mayor a cero.');
    return;
  }
  itemsCaja.push({ descripcion: descripcion || `Importe ${itemsCaja.length + 1}`, cantidad, precio_centavos: precioCentavos });
  itemSeleccionado = itemsCaja.length - 1;
  event.target.reset();
  $('#cobro-cantidad').value = '1';
  renderizarItemsCaja();
  $('#cobro-precio').focus();
});

$('#quitar-btn').addEventListener('click', () => {
  if (itemSeleccionado === null || !itemsCaja[itemSeleccionado]) return alert('Seleccioná una línea de la tabla.');
  itemsCaja.splice(itemSeleccionado, 1);
  itemSeleccionado = itemsCaja.length ? Math.min(itemSeleccionado, itemsCaja.length - 1) : null;
  renderizarItemsCaja();
});

$('#cambiar-btn').addEventListener('click', () => {
  if (itemSeleccionado === null || !itemsCaja[itemSeleccionado]) return alert('Seleccioná una línea de la tabla.');
  const actual = itemsCaja[itemSeleccionado];
  const cantidad = Number(prompt('Nueva cantidad:', String(actual.cantidad)));
  if (!Number.isInteger(cantidad) || cantidad < 1) return;
  actual.cantidad = cantidad;
  renderizarItemsCaja();
});

$('#precio-btn').addEventListener('click', () => {
  if (itemSeleccionado === null || !itemsCaja[itemSeleccionado]) return alert('Seleccioná una línea de la tabla.');
  const actual = itemsCaja[itemSeleccionado];
  const precio = prompt('Nuevo precio unitario:', (actual.precio_centavos / 100).toFixed(2));
  if (precio === null) return;
  const centavos = aCentavos(precio.replace(',', '.'));
  if (!Number.isSafeInteger(centavos) || centavos < 1) return alert('Ingresá un precio válido.');
  actual.precio_centavos = centavos;
  renderizarItemsCaja();
});

function nuevaVentaRapida() {
  if (itemsCaja.length && !confirm('¿Vaciar la venta actual? Los importes todavía no están guardados.')) return;
  itemsCaja = [];
  itemSeleccionado = null;
  $('#observaciones-venta').value = '';
  $('#numero-comprobante').value = '';
  $('#fecha-comprobante').value = hoyISO();
  renderizarItemsCaja();
  $('#cobro-precio').focus();
}
$('#limpiar-venta').addEventListener('click', nuevaVentaRapida);
$('#nueva-venta').addEventListener('click', nuevaVentaRapida);

function actualizarCalculoCobro() {
  const total = totalCajaCentavos();
  const recibido = aCentavos($('#dinero-recibido').value || 0);
  $('#cobro-total-dialogo').textContent = desdeCentavos(total);
  if (!Number.isSafeInteger(recibido) || recibido < 0) {
    $('#estado-pago').textContent = 'Ingresá un importe válido';
    $('#vuelto-cobro').textContent = desdeCentavos(0);
    $('#mensaje-cobro').textContent = '';
    $('#confirmar-cobro').disabled = true;
    return;
  }
  if (recibido < total) {
    $('#estado-pago').textContent = 'Falta recibir';
    $('#vuelto-cobro').textContent = desdeCentavos(total - recibido);
    $('#mensaje-cobro').textContent = 'El importe ingresado no alcanza para cubrir la venta.';
    $('#confirmar-cobro').disabled = true;
  } else {
    $('#estado-pago').textContent = 'Vuelto';
    $('#vuelto-cobro').textContent = desdeCentavos(recibido - total);
    $('#mensaje-cobro').textContent = 'El pago es suficiente.';
    $('#confirmar-cobro').disabled = total <= 0;
  }
}

document.addEventListener("keydown", (event) => {

    if (event.key === "F4") {
        event.preventDefault();

        const inputPrecio = document.querySelector("#cobro-precio");

        if (inputPrecio) {
            inputPrecio.focus();
            inputPrecio.select();
        }
    }

});

function abrirDialogoCobro() {
  if (!itemsCaja.length) return alert('Agregá al menos un importe antes de cobrar.');
  $('#dinero-recibido').value = '';
  actualizarCalculoCobro();
  $('#dialogo-cobro').showModal();
  $('#dinero-recibido').focus();
}
$('#cobrar-btn').addEventListener('click', abrirDialogoCobro);
$('#dinero-recibido').addEventListener('input', actualizarCalculoCobro);
$('#importe-exacto').addEventListener('click', () => {
  $('#dinero-recibido').value = (totalCajaCentavos() / 100).toFixed(2);
  actualizarCalculoCobro();
});
$('#limpiar-recibido').addEventListener('click', () => {
  $('#dinero-recibido').value = '';
  actualizarCalculoCobro();
  $('#dinero-recibido').focus();
});
document.querySelectorAll('[data-monto]').forEach(boton => boton.addEventListener('click', () => {
  const actual = aCentavos($('#dinero-recibido').value || 0);
  const suma = Math.max(0, actual) + Number(boton.dataset.monto) * 100;
  $('#dinero-recibido').value = (suma / 100).toFixed(2);
  actualizarCalculoCobro();
}));
function cerrarDialogoCobro() { $('#dialogo-cobro').close(); }
$('#cerrar-cobro').addEventListener('click', cerrarDialogoCobro);
$('#cancelar-cobro').addEventListener('click', cerrarDialogoCobro);

$('#form-cobro').addEventListener('submit', async event => {
  event.preventDefault();
  const recibidoCentavos = aCentavos($('#dinero-recibido').value);
  const totalCentavos = totalCajaCentavos();
  if (!itemsCaja.length || !Number.isSafeInteger(recibidoCentavos) || recibidoCentavos < totalCentavos) {
    actualizarCalculoCobro();
    return;
  }
  const boton = $('#confirmar-cobro');
  boton.disabled = true;
  boton.textContent = 'Guardando...';
  try {
    const resultado = await window.api.ventas.crearCajaRapida({
      fecha: $('#fecha-comprobante').value || hoyISO(),
      items: itemsCaja.map(item => ({
        descripcion: item.descripcion,
        cantidad: item.cantidad,
        precio_unitario_centavos: item.precio_centavos
      })),
      recibido_centavos: recibidoCentavos,
      observaciones: [$('#tipo-comprobante').value, $('#numero-comprobante').value.trim(), $('#observaciones-venta').value.trim()].filter(Boolean).join(' | ')
    });
    cerrarDialogoCobro();
    itemsCaja = [];
    itemSeleccionado = null;
    renderizarItemsCaja();
    $('#observaciones-venta').value = '';
    $('#numero-comprobante').value = '';
    alert(`Venta #${resultado.id} guardada.\nTotal: ${formato.format(resultado.importe)}\nVuelto: ${desdeCentavos(resultado.vuelto_centavos)}.\nMedio de Pago: ${medioPagoSeleccionado}`);
    await Promise.all([cargarVentas(), cargarInicio()]);
    $('#cobro-precio').focus();
  } catch (error) {
    alert(error.message || 'No se pudo registrar la venta.');
  } finally {
    boton.textContent = 'Confirmar cobro';
    actualizarCalculoCobro();
  }
});

document.addEventListener('keydown', event => {
  if (!$('#vista-cobrar').classList.contains('activa') || $('#dialogo-cobro').open) return;
  if (event.key === 'F2') { event.preventDefault(); abrirDialogoCobro(); }
  /*if (event.key === 'F4') { event.preventDefault(); nuevaVentaRapida(); }*/
});

let medioPagoSeleccionado = null;

const botonesPago = document.querySelectorAll("[data-pago]");

botonesPago.forEach(boton => {
    boton.addEventListener("click", () => {
        botonesPago.forEach(b => b.classList.remove("activo"));

        boton.classList.add("activo");
        medioPagoSeleccionado = boton.dataset.pago;

        console.log("Seleccionado:", medioPagoSeleccionado);
    });
});



function limpiarEmpleado(){ $('#form-empleado').reset();$('#empleado-id').value='';$('#empleado-ingreso').value=hoyISO();$('#titulo-form-empleado').textContent='Registrar empleado';$('#btn-guardar-empleado').textContent='Guardar empleado';$('#btn-cancelar-empleado').hidden=true; }
$('#form-empleado').addEventListener('submit',async e=>{e.preventDefault();const id=$('#empleado-id').value;const d={nombre:$('#empleado-nombre').value,apellido:$('#empleado-apellido').value,telefono:$('#empleado-telefono').value,email:$('#empleado-email').value,direccion:$('#empleado-direccion').value,fecha_ingreso:$('#empleado-ingreso').value,puesto:$('#empleado-puesto').value,estado:$('#empleado-estado').value};try{if(id)await window.api.empleados.actualizar({id:Number(id),...d});else await window.api.empleados.crear(d);limpiarEmpleado();$('#estado-empleado').textContent='Empleado guardado.';await Promise.all([cargarEmpleados(),cargarEmpleadosSelectores()]);}catch(err){mostrarError('#estado-empleado',err);}});
$('#btn-cancelar-empleado').addEventListener('click',limpiarEmpleado);$('#buscar-empleado').addEventListener('input',cargarEmpleados);
async function cargarEmpleados(){try{const lista=await window.api.empleados.listar($('#buscar-empleado').value);const cont=$('#lista-empleados');cont.replaceChildren();if(!lista.length){cont.append(texto('p','empty','No hay empleados registrados.'));return;}lista.forEach(emp=>{const card=texto('article','employee-card');card.append(texto('h3', '',`${emp.nombre} ${emp.apellido}`),texto('p','',emp.puesto),texto('p','',`Teléfono: ${emp.telefono||'—'}`),texto('p','',`Email: ${emp.email||'—'}`),texto('p','',`Ingreso: ${fechaHumana(emp.fecha_ingreso)}`),texto('span',`tag ${emp.estado==='activo'?'ok':''}`,emp.estado==='activo'?'ACTIVO':'INACTIVO'));const actions=texto('div','card-actions');const edit=texto('button','','Editar');edit.type='button';edit.addEventListener('click',()=>{ $('#empleado-id').value=emp.id;$('#empleado-nombre').value=emp.nombre;$('#empleado-apellido').value=emp.apellido;$('#empleado-telefono').value=emp.telefono||'';$('#empleado-email').value=emp.email||'';$('#empleado-direccion').value=emp.direccion||'';$('#empleado-ingreso').value=emp.fecha_ingreso;$('#empleado-puesto').value=emp.puesto;$('#empleado-estado').value=emp.estado;$('#titulo-form-empleado').textContent='Editar empleado';$('#btn-guardar-empleado').textContent='Guardar cambios';$('#btn-cancelar-empleado').hidden=false;window.scrollTo({top:0,behavior:'smooth'});});const del=texto('button','danger','Eliminar');del.type='button';del.addEventListener('click',async()=>{if(!confirm(`¿Eliminar a ${emp.nombre} ${emp.apellido}?`))return;try{await window.api.empleados.eliminar(emp.id);await Promise.all([cargarEmpleados(),cargarEmpleadosSelectores()]);}catch(err){alert(err.message);}});actions.append(edit,del);card.append(actions);cont.append(card);});}catch(e){console.error(e);$('#lista-empleados').textContent='No se pudieron cargar los empleados.';}}

$('#form-sueldo').addEventListener('submit',async e=>{e.preventDefault();try{await window.api.sueldos.crear({empleado_id:Number($('#sueldo-empleado').value),periodo:$('#sueldo-periodo').value,monto:Number($('#sueldo-monto').value),estado:$('#sueldo-estado').value,fecha_pago:$('#sueldo-fecha-pago').value,observaciones:$('#sueldo-observaciones').value});e.target.reset();$('#sueldo-fecha-pago').value=hoyISO();$('#estado-sueldo').textContent='Registro de sueldo guardado.';await cargarSueldos();}catch(err){mostrarError('#estado-sueldo',err);}});
async function cargarSueldos(){try{await cargarEmpleadosSelectores();sueldosActuales=await window.api.sueldos.listar();const body=$('#lista-sueldos');body.replaceChildren();if(!sueldosActuales.length)setEmpty('#lista-sueldos',6,'Todavía no hay sueldos registrados.');sueldosActuales.forEach(s=>{const tr=document.createElement('tr');celda(tr,s.empleado_nombre);celda(tr,s.periodo);celda(tr,fechaHumana(s.fecha_pago));const status=celda(tr,s.estado==='pagado'?'Pagado':'Pendiente');status.className=s.estado==='pagado'?'badge-positive':'badge-negative';celda(tr,formato.format(s.monto),'right amount');const td=document.createElement('td');if(s.estado==='pendiente'){const b=texto('button','','Marcar pagado');b.addEventListener('click',async()=>{const fecha=prompt('Fecha de pago (AAAA-MM-DD):',hoyISO());if(!fecha)return;try{await window.api.sueldos.actualizarEstado({id:s.id,estado:'pagado',fecha_pago:fecha});cargarSueldos();}catch(e){alert(e.message);}});td.append(b);}else td.textContent='—';tr.append(td);body.append(tr);});}catch(e){console.error(e);mostrarError('#estado-sueldo',e);}}

function limpiarProveedor(){$('#form-proveedor').reset();$('#proveedor-id').value='';$('#titulo-form-proveedor').textContent='Registrar proveedor';$('#btn-cancelar-proveedor').hidden=true;}
$('#form-proveedor').addEventListener('submit',async e=>{e.preventDefault();const id=$('#proveedor-id').value;const d={nombre:$('#proveedor-nombre').value,telefono:$('#proveedor-telefono').value,email:$('#proveedor-email').value,direccion:$('#proveedor-direccion').value};try{if(id)await window.api.proveedores.actualizar({id:Number(id),...d});else await window.api.proveedores.crear(d);limpiarProveedor();$('#estado-proveedor').textContent='Proveedor guardado.';await Promise.all([cargarProveedores(),cargarProveedoresSelector()]);}catch(err){mostrarError('#estado-proveedor',err);}});
$('#btn-cancelar-proveedor').addEventListener('click',limpiarProveedor);$('#buscar-proveedor').addEventListener('input',cargarProveedores);
async function cargarProveedores(){try{proveedoresActuales=await window.api.proveedores.obtenerTodos();const q=$('#buscar-proveedor').value.trim().toLocaleLowerCase('es-AR');const lista=proveedoresActuales.filter(p=>[p.nombre,p.telefono,p.email].join(' ').toLocaleLowerCase('es-AR').includes(q));const cont=$('#lista-proveedores');cont.replaceChildren();if(!lista.length){cont.append(texto('p','empty','No se encontraron proveedores.'));return;}for(const p of lista){const card=texto('article','supplier-card');const top=texto('div','supplier-top');const logo=document.createElement('img');logo.className='supplier-logo';logo.alt=`Logo de ${p.nombre}`;logo.hidden=true;const initials=texto('span','supplier-initial',p.nombre.trim().charAt(0).toUpperCase());top.append(logo,initials,texto('h3','',p.nombre));card.append(top,texto('p','',`Teléfono: ${p.telefono||'—'}`),texto('p','',`Email: ${p.email||'—'}`),texto('p','',`Dirección: ${p.direccion||'—'}`));window.api.proveedores.obtenerImagen(p.id).then(src=>{if(src){logo.src=src;logo.hidden=false;initials.hidden=true;}}).catch(()=>{});const actions=texto('div','card-actions');const imageBtn=texto('button','secondary',p.logo_path?'Cambiar imagen':'Agregar imagen');imageBtn.addEventListener('click',async()=>{try{const result=await window.api.proveedores.seleccionarImagen(p.id);if(!result.cancelado)cargarProveedores();}catch(err){alert(err.message);}});actions.append(imageBtn);const edit=texto('button','secondary','Editar');edit.addEventListener('click',()=>{$('#proveedor-id').value=p.id;$('#proveedor-nombre').value=p.nombre;$('#proveedor-telefono').value=p.telefono||'';$('#proveedor-email').value=p.email||'';$('#proveedor-direccion').value=p.direccion||'';$('#titulo-form-proveedor').textContent='Editar proveedor';$('#btn-cancelar-proveedor').hidden=false;window.scrollTo({top:0,behavior:'smooth'});});const del=texto('button','danger','Eliminar');del.addEventListener('click',async()=>{if(!confirm(`¿Eliminar al proveedor ${p.nombre}? Sus gastos asociados se conservarán sin proveedor y sus pedidos se eliminarán.`))return;try{await window.api.proveedores.eliminar(p.id);await Promise.all([cargarProveedores(),cargarProveedoresSelector()]);}catch(err){alert(err.message);}});actions.append(edit,del);card.append(actions);
    const orders=texto('div','supplier-orders');orders.append(texto('strong','','Pedidos'));try{const [resumen,pedidos]=await Promise.all([window.api.pedidos.obtenerResumen(p.id),window.api.pedidos.obtenerPorProveedor(p.id)]);orders.append(texto('p','',`${resumen.pendientes||0} pendientes · ${resumen.recibidos||0} recibidos · Comprado: ${formato.format(resumen.total_comprado||0)}`));pedidos.forEach(o=>{const line=texto('div','order-line');line.append(texto('span','',`${o.descripcion} · ${fechaHumana(o.fecha)} · ${formato.format(o.importe)}`));const controls=texto('div','order-controls');const status=document.createElement('select');[['pendiente','Pendiente'],['recibido','Recibido'],['cancelado','Cancelado']].forEach(([v,t])=>status.add(new Option(t,v)));status.value=o.estado;status.addEventListener('change',async()=>{try{await window.api.pedidos.actualizarEstado({id:o.id,estado:status.value});await cargarProveedores();}catch(err){alert(err.message);}});const remove=texto('button','danger','Eliminar');remove.addEventListener('click',async()=>{if(!confirm('¿Eliminar este pedido?'))return;try{await window.api.pedidos.eliminar(o.id);await cargarProveedores();}catch(err){alert(err.message);}});controls.append(status,remove);line.append(controls);orders.append(line);});}catch(err){orders.append(texto('p','','No se pudo cargar el historial de pedidos.'));}
    const form=texto('form','order-form');const desc=document.createElement('input');desc.placeholder='Descripción del pedido';desc.required=true;const date=document.createElement('input');date.type='date';date.value=hoyISO();date.required=true;const amount=document.createElement('input');amount.type='number';amount.min='0';amount.step='.01';amount.placeholder='Importe';amount.required=true;const state=document.createElement('select');[['pendiente','Pendiente'],['recibido','Recibido'],['cancelado','Cancelado']].forEach(([v,t])=>state.add(new Option(t,v)));const submit=texto('button','','Registrar pedido');submit.type='submit';form.append(desc,date,amount,state,submit);form.addEventListener('submit',async ev=>{ev.preventDefault();try{await window.api.pedidos.crear({proveedor_id:p.id,descripcion:desc.value,fecha:date.value,importe:Number(amount.value),estado:state.value});await cargarProveedores();}catch(err){alert(err.message);}});orders.append(form);card.append(orders);cont.append(card);}
  }catch(e){console.error(e);mostrarError('#estado-proveedor',e);}}

$('#form-producto').addEventListener('submit',async e=>{e.preventDefault();try{await window.api.productos.crear({nombre:$('#producto-nombre').value,categoria:$('#producto-categoria').value,codigo:$('#producto-codigo').value,precio_compra:Number($('#producto-compra').value),precio_venta:Number($('#producto-venta').value),stock:Number($('#producto-stock').value),stock_minimo:Number($('#producto-minimo').value)});e.target.reset();$('#producto-compra').value='0';$('#producto-venta').value='0';$('#producto-stock').value='0';$('#producto-minimo').value='0';$('#estado-producto').textContent='Producto registrado.';cargarProductos();}catch(err){mostrarError('#estado-producto',err);}});
async function cargarProductos(){try{const lista=await window.api.productos.listar();const body=$('#lista-productos');body.replaceChildren();if(!lista.length)setEmpty('#lista-productos',6,'No hay productos registrados.');lista.forEach(p=>{const tr=document.createElement('tr');celda(tr,p.nombre);celda(tr,p.categoria||'—');const stock=celda(tr,p.stock,p.stock<=p.stock_minimo?'low-stock':'');celda(tr,p.stock_minimo);celda(tr,formato.format(p.precio_venta),'amount');const td=document.createElement('td');const btn=texto('button','secondary','Ajustar');btn.addEventListener('click',async()=>{const tipo=prompt('Movimiento: entrada, salida o ajuste','entrada');if(!['entrada','salida','ajuste'].includes(tipo))return;const cantidad=Number(prompt(tipo==='ajuste'?'Nuevo stock':'Cantidad', '1'));if(!Number.isFinite(cantidad)||cantidad<=0)return;try{await window.api.productos.moverStock({producto_id:p.id,tipo,cantidad,motivo:'Ajuste desde inventario',fecha:hoyISO()});cargarProductos();}catch(err){alert(err.message);}});td.append(btn);tr.append(td);body.append(tr);});}catch(e){console.error(e);$('#lista-productos').textContent='No se pudo cargar el inventario.';}}

async function cargarEstadisticas(){try{const fecha=$('#estadistica-fecha').value||hoyISO();const [r,movs]=await Promise.all([window.api.estadisticas.resumen(fecha),window.api.estadisticas.movimientos(fecha)]);$('#stats-ventas').textContent=formato.format(r.ventas.total);$('#stats-gastos').textContent=formato.format(r.gastos.total);$('#stats-balance').textContent=formato.format(r.balance);$('#stats-detalle').textContent=`${r.ventas.cantidad} ventas y ${r.gastos.cantidad} gastos registrados el ${fechaHumana(fecha)}.`;const body=$('#stats-movimientos');body.replaceChildren();if(!movs.length)setEmpty('#stats-movimientos',4,'No hay movimientos para esta fecha.');movs.forEach(m=>{const tr=document.createElement('tr');celda(tr,m.tipo);celda(tr,m.detalle);celda(tr,fechaHumana(m.fecha));celda(tr,formato.format(m.importe),'right amount');body.append(tr);});}catch(e){console.error(e);}}
$('#estadistica-fecha').addEventListener('change',cargarEstadisticas);
$('#btn-backup').addEventListener('click',async()=>{try{const r=await window.api.backup.exportar();if(!r.cancelado)alert('Copia de seguridad guardada correctamente.');}catch(e){alert(e.message||'No se pudo crear la copia.');}});

(async()=>{try{const estado=await window.api.sistema.obtenerEstado();if(!estado.database)throw new Error('Base de datos no disponible.');await Promise.all([cargarEmpleadosSelectores(),cargarProveedoresSelector()]);navegar(location.hash.slice(1)||'inicio');}catch(e){console.error(e);alert(`No se pudo iniciar la aplicación: ${e.message}`);}})();
