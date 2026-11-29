const formulario = document.querySelector('#form-gasto');
const descripcion = document.querySelector('#descripcion');
const categoria = document.querySelector('#categoria');
const monto = document.querySelector('#monto');
const estado = document.querySelector('#estado');
const botonGuardar = document.querySelector('#btn-guardar');
const listaGastos = document.querySelector('#lista-gastos');
const totalGastos = document.querySelector('#total-gastos');
const cantidadGastos = document.querySelector('#cantidad-gastos');

const formatoMoneda = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS'
});

function mostrarGastos(gastos) {
    listaGastos.replaceChildren();

    if (gastos.length === 0) {
        const fila = document.createElement('tr');
        const celda = document.createElement('td');
        celda.colSpan = 4;
        celda.className = 'vacio';
        celda.textContent = 'Todavía no hay gastos registrados.';
        fila.append(celda);
        listaGastos.append(fila);
    } else {
        gastos.slice().reverse().forEach(gasto => {
            const fila = document.createElement('tr');
            const valores = [
                gasto.descripcion,
                gasto.categoria,
                new Date(gasto.fecha).toLocaleString('es-AR'),
                formatoMoneda.format(gasto.monto)
            ];

            valores.forEach((valor, indice) => {
                const celda = document.createElement('td');
                celda.textContent = valor;
                if (indice === 3) celda.className = 'derecha importe';
                fila.append(celda);
            });

            listaGastos.append(fila);
        });
    }

    const total = gastos.reduce((suma, gasto) => suma + gasto.monto, 0);
    totalGastos.textContent = formatoMoneda.format(total);
    cantidadGastos.textContent = gastos.length;
}

async function cargarGastos() {
    const respuesta = await window.gestion.listarGastos();
    if (respuesta.ok) mostrarGastos(respuesta.gastos);
    else estado.textContent = respuesta.mensaje;
}

formulario.addEventListener('submit', async (event) => {
    event.preventDefault();
    botonGuardar.disabled = true;
    estado.textContent = 'Guardando...';

    const datos = {
        descripcion: descripcion.value,
        categoria: categoria.value,
        monto: Number(monto.value)
    };

    try {
        const respuesta = await window.gestion.guardarGasto(datos);

        if (!respuesta.ok) {
            estado.textContent = respuesta.mensaje;
            return;
        }

        formulario.reset();
        estado.textContent = 'Gasto guardado correctamente.';
        await cargarGastos();
    } catch (error) {
        console.error(error);
        estado.textContent = 'No se pudo comunicar con Electron.';
    } finally {
        botonGuardar.disabled = false;
    }
});

document.querySelector('#btn-actualizar').addEventListener('click', cargarGastos);
cargarGastos();
