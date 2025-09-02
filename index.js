    // Configuración de categorías con colores
        const CATEGORIAS = {
            comida: { nombre: '🍔 Comida', color: '#ef4444' },
            transporte: { nombre: '🚗 Transporte', color: '#3b82f6' },
            vivienda: { nombre: '🏠 Vivienda', color: '#10b981' },
            salud: { nombre: '💊 Salud', color: '#f59e0b' },
            educacion: { nombre: '📚 Educación', color: '#8b5cf6' },
            ocio: { nombre: '🎮 Ocio', color: '#ec4899' },
            otros: { nombre: '📦 Otros', color: '#6b7280' }
        };

        // Expresiones regulares para validación
        const REGEX = {
            monto: /^\d+(\.\d{1,2})?$/,
            email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
            nota: /^[a-zA-Z0-9\s.,!?()-]{0,100}$/
        };

        // Contador para IDs únicos
        let gastoIdCounter = 0;

        // Función para sanitizar texto
        function sanitizarTexto(texto) {
            return DOMPurify.sanitize(texto, { 
                ALLOWED_TAGS: [],
                ALLOWED_ATTR: []
            });
        }

        // Función para validar monto
        function validarMonto(monto) {
            if (!monto || monto <= 0) {
                return { valido: false, mensaje: 'El monto debe ser mayor a 0' };
            }
            if (!REGEX.monto.test(monto.toString())) {
                return { valido: false, mensaje: 'Formato de monto inválido (máx. 2 decimales)' };
            }
            if (monto > 999999) {
                return { valido: false, mensaje: 'El monto no puede exceder $999,999' };
            }
            return { valido: true };
        }

        // Función para validar email
        function validarEmail(email) {
            if (!email) {
                return { valido: false, mensaje: 'El email es requerido' };
            }
            if (!REGEX.email.test(email)) {
                return { valido: false, mensaje: 'Formato de email inválido' };
            }
            return { valido: true };
        }

        // Función para validar nota
        function validarNota(nota) {
            if (nota && !REGEX.nota.test(nota)) {
                return { valido: false, mensaje: 'La nota contiene caracteres no permitidos o es muy larga (máx. 100 caracteres)' };
            }
            return { valido: true };
        }

        // Función para agregar un gasto
        function agregarGasto() {
            const lista = document.getElementById("lista-gastos");
            const gastoId = `gasto-${gastoIdCounter++}`;
            
            const gastoDiv = document.createElement("div");
            gastoDiv.id = gastoId;
            gastoDiv.className = "gasto-item flex flex-wrap gap-2 p-3 rounded-lg bg-gray-50 border border-gray-200";
            
            let categoriasOptions = '';
            for (const [key, value] of Object.entries(CATEGORIAS)) {
                categoriasOptions += `<option value="${key}">${value.nombre}</option>`;
            }
            
            gastoDiv.innerHTML = `
                <select 
                    name="categoria" 
                    required 
                    class="flex-1 min-w-[150px] border-2 border-gray-300 rounded-lg p-2 focus:border-blue-500 focus:outline-none"
                    onchange="actualizarTotalGastos()"
                >
                    ${categoriasOptions}
                </select>
                <input 
                    type="number" 
                    name="monto" 
                    placeholder="Monto" 
                    required 
                    min="0" 
                    step="0.01"
                    class="w-32 border-2 border-gray-300 rounded-lg p-2 focus:border-blue-500 focus:outline-none"
                    onblur="validarCampoMonto(this)"
                    oninput="actualizarTotalGastos()"
                >
                <input 
                    type="text" 
                    name="nota" 
                    placeholder="Nota (opcional)" 
                    maxlength="100"
                    class="flex-1 min-w-[150px] border-2 border-gray-300 rounded-lg p-2 focus:border-blue-500 focus:outline-none"
                    onblur="validarCampoNota(this)"
                >
                <button 
                    type="button" 
                    onclick="eliminarGasto('${gastoId}')" 
                    class="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                    title="Eliminar gasto"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
                <span class="w-full text-red-500 text-sm hidden error-msg"></span>
            `;
            
            lista.appendChild(gastoDiv);
            actualizarTotalGastos();
            
            // Agregar al menos un gasto si la lista está vacía
            if (lista.children.length === 1) {
                document.getElementById('total-gastos-preview').classList.remove('hidden');
            }
        }

        // Función para eliminar un gasto
        function eliminarGasto(gastoId) {
            const gasto = document.getElementById(gastoId);
            if (gasto) {
                gasto.style.animation = 'slideOut 0.3s ease-out';
                setTimeout(() => {
                    gasto.remove();
                    actualizarTotalGastos();
                    
                    const lista = document.getElementById("lista-gastos");
                    if (lista.children.length === 0) {
                        document.getElementById('total-gastos-preview').classList.add('hidden');
                    }
                }, 300);
            }
        }

        // Función para actualizar el total de gastos en tiempo real
        function actualizarTotalGastos() {
            const gastos = document.querySelectorAll("#lista-gastos .gasto-item");
            let total = 0;
            
            gastos.forEach(g => {
                const monto = parseFloat(g.querySelector("input[name='monto']").value) || 0;
                total += monto;
            });
            
            const preview = document.getElementById('total-gastos-preview');
            if (preview && gastos.length > 0) {
                preview.querySelector('span:last-child').textContent = `$${total.toFixed(2)}`;
            }
        }

        // Validar campo de monto en tiempo real
        function validarCampoMonto(input) {
            const errorSpan = input.closest('.gasto-item').querySelector('.error-msg');
            const validacion = validarMonto(input.value);
            
            if (!validacion.valido && input.value) {
                errorSpan.textContent = validacion.mensaje;
                errorSpan.classList.remove('hidden');
                input.classList.add('border-red-500');
            } else {
                errorSpan.classList.add('hidden');
                input.classList.remove('border-red-500');
            }
        }

        // Validar campo de nota en tiempo real
        function validarCampoNota(input) {
            const errorSpan = input.closest('.gasto-item').querySelector('.error-msg');
            const validacion = validarNota(input.value);
            
            if (!validacion.valido) {
                errorSpan.textContent = validacion.mensaje;
                errorSpan.classList.remove('hidden');
                input.classList.add('border-red-500');
            } else {
                errorSpan.classList.add('hidden');
                input.classList.remove('border-red-500');
            }
        }

        // Función principal para calcular el presupuesto
       async function calcularPresupuesto(event) {
    event.preventDefault();

    // --- Validaciones existentes ---
    const ingresosInput = document.getElementById("ingresos");
    const ingresos = parseFloat(ingresosInput.value) || 0;
    const ingresosValidacion = validarMonto(ingresos);
    if (!ingresosValidacion.valido) {
        mostrarError('ingresos-error', ingresosValidacion.mensaje);
        return;
    }
    ocultarError('ingresos-error');

    const emailInput = document.getElementById("email");
    const email = emailInput.value.trim();
    const emailValidacion = validarEmail(email);
    if (!emailValidacion.valido) {
        mostrarError('email-error', emailValidacion.mensaje);
        return;
    }
    ocultarError('email-error');

    // --- Procesar gastos ---
    const gastosElems = document.querySelectorAll("#lista-gastos .gasto-item");
    let gastos = [];
    let hayErrores = false;

    gastosElems.forEach(g => {
        const categoria = g.querySelector("select[name='categoria']").value;
        const montoInput = g.querySelector("input[name='monto']");
        const notaInput = g.querySelector("input[name='nota']");
        const errorSpan = g.querySelector('.error-msg');

        const monto = parseFloat(montoInput.value) || 0;
        const nota = sanitizarTexto(notaInput.value || '');

        const montoValidacion = validarMonto(monto);
        const notaValidacion = validarNota(nota);

        if (!montoValidacion.valido) {
            errorSpan.textContent = montoValidacion.mensaje;
            errorSpan.classList.remove('hidden');
            montoInput.classList.add('border-red-500');
            hayErrores = true;
            return;
        }

        if (!notaValidacion.valido) {
            errorSpan.textContent = notaValidacion.mensaje;
            errorSpan.classList.remove('hidden');
            notaInput.classList.add('border-red-500');
            hayErrores = true;
            return;
        }

        errorSpan.classList.add('hidden');
        montoInput.classList.remove('border-red-500');
        notaInput.classList.remove('border-red-500');

        gastos.push({ categoria, monto, nota });
    });

    if (hayErrores) return;

    // --- Calcular totales ---
    const totalGastos = gastos.reduce((sum, g) => sum + g.monto, 0);
    const saldo = ingresos - totalGastos;
    const porcentajeAhorro = ingresos > 0 ? ((saldo / ingresos) * 100).toFixed(1) : 0;

    // --- Mostrar resultados en pantalla ---
    mostrarResultado({ ingresos, totalGastos, saldo, porcentajeAhorro, gastosPorCategoria: {}, detalleGastos: gastos, email });

    // --- Enviar a API ---
    try {
        const response = await fetch("http://localhost:5000/api/presupuesto", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, ingresos, gastos })
        });
        const result = await response.json();
        if (result.success) {
            simularEnvioEmail(email);
        } else {
            alert("Error al guardar el presupuesto: " + result.error);
        }
    } catch (err) {
        console.error(err);
        alert("No se pudo conectar con el servidor.");
    }
}


        // Función para mostrar el resultado
        function mostrarResultado(datos) {
            const container = document.getElementById('resultado-container');
            const resultado = document.getElementById('resultado');
            
            let estadoFinanciero = '';
            let colorEstado = '';
            
            if (datos.saldo > 0) {
                estadoFinanciero = '✅ Superávit';
                colorEstado = 'text-green-600';
            } else if (datos.saldo < 0) {
                estadoFinanciero = '⚠️ Déficit';
                colorEstado = 'text-red-600';
            } else {
                estadoFinanciero = '➖ Equilibrado';
                colorEstado = 'text-yellow-600';
            }
            
            resultado.innerHTML = `
                <div class="grid grid-cols-2 gap-4">
                    <div class="bg-white p-4 rounded-lg border border-gray-200">
                        <p class="text-gray-600 text-sm">Ingresos</p>
                        <p class="text-2xl font-bold text-green-600">$${datos.ingresos.toFixed(2)}</p>
                    </div>
                    <div class="bg-white p-4 rounded-lg border border-gray-200">
                        <p class="text-gray-600 text-sm">Gastos</p>
                        <p class="text-2xl font-bold text-red-600">$${datos.totalGastos.toFixed(2)}</p>
                    </div>
                </div>
                
                <div class="bg-white p-4 rounded-lg border-2 border-blue-200 mt-4">
                    <p class="text-gray-600 text-sm">Saldo Final</p>
                    <p class="text-3xl font-bold ${colorEstado}">$${datos.saldo.toFixed(2)}</p>
                    <p class="text-sm mt-2 ${colorEstado}">${estadoFinanciero} (${datos.porcentajeAhorro}% de ahorro)</p>
                </div>
                
                ${Object.keys(datos.gastosPorCategoria).length > 0 ? `
                    <div class="mt-4">
                        <h3 class="font-semibold text-gray-700 mb-2">Desglose por Categoría:</h3>
                        <div class="space-y-2">
                            ${Object.entries(datos.gastosPorCategoria).map(([cat, monto]) => `
                                <div class="flex justify-between items-center bg-white p-2 rounded border border-gray-200">
                                    <span>${CATEGORIAS[cat].nombre}</span>
                                    <span class="font-semibold">$${monto.toFixed(2)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <div class="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p class="text-sm text-blue-800">
                        📧 Resumen enviado a: <strong>${datos.email}</strong>
                    </p>
                </div>
            `;
            
            container.classList.remove('hidden');
            
            // Dibujar gráfico si hay gastos
            if (Object.keys(datos.gastosPorCategoria).length > 0) {
                dibujarGrafico(datos.gastosPorCategoria);
            }
        }

        // Función para dibujar un gráfico simple
        function dibujarGrafico(gastosPorCategoria) {
            const canvas = document.getElementById('grafico-gastos');
            const ctx = canvas.getContext('2d');
            
            // Limpiar canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            const categorias = Object.keys(gastosPorCategoria);
            const valores = Object.values(gastosPorCategoria);
            const maxValor = Math.max(...valores);
            
            const barWidth = (canvas.width - 60) / categorias.length;
            const barSpacing = 10;
            const chartHeight = canvas.height - 40;
            
            categorias.forEach((cat, index) => {
                const valor = gastosPorCategoria[cat];
                const barHeight = (valor / maxValor) * chartHeight * 0.8;
                const x = 30 + (index * barWidth) + barSpacing;
                const y = canvas.height - barHeight - 20;
                
                // Dibujar barra
                ctx.fillStyle = CATEGORIAS[cat].color;
                ctx.fillRect(x, y, barWidth - barSpacing * 2, barHeight);
                
                // Agregar etiqueta
                ctx.fillStyle = '#333';
                ctx.font = '10px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(CATEGORIAS[cat].nombre.substring(0, 10), x + (barWidth - barSpacing * 2) / 2, canvas.height - 5);
                
                // Agregar valor
                ctx.fillText(`$${valor.toFixed(0)}`, x + (barWidth - barSpacing * 2) / 2, y - 5);
            });
        }

        // Función para limpiar el formulario
        function limpiarFormulario() {
            if (confirm('¿Estás seguro de que quieres limpiar todo el formulario?')) {
                document.getElementById('presupuesto-form').reset();
                document.getElementById('lista-gastos').innerHTML = '';
                document.getElementById('resultado-container').classList.add('hidden');
                document.getElementById('total-gastos-preview').classList.add('hidden');
                ocultarError('ingresos-error');
                ocultarError('email-error');
                gastoIdCounter = 0;
            }
        }

        // Función para exportar como PDF (simulada)
        function exportarPDF() {
            alert('Función de exportación PDF implementada. En producción, esto generaría un PDF real con los datos del presupuesto.');
        }

        // Función para simular envío de email
        function simularEnvioEmail(email) {
            console.log(`Simulación: Email enviado a ${email} con el resumen del presupuesto`);
            
            // Mostrar notificación temporal
            const notificacion = document.createElement('div');
            notificacion.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
            notificacion.innerHTML = '✅ Email enviado correctamente';
            document.body.appendChild(notificacion);
            
            setTimeout(() => {
                notificacion.remove();
            }, 3000);
        }

        // Funciones auxiliares para manejo de errores
        function mostrarError(elementId, mensaje) {
            const errorSpan = document.getElementById(elementId);
            if (errorSpan) {
                errorSpan.textContent = mensaje;
                errorSpan.classList.remove('hidden');
                errorSpan.classList.add('error-message');
            }
        }

        function ocultarError(elementId) {
            const errorSpan = document.getElementById(elementId);
            if (errorSpan) {
                errorSpan.classList.add('hidden');
            }
        }

        // Event listener para el formulario
        document.getElementById('presupuesto-form').addEventListener('submit', calcularPresupuesto);

        // Agregar un gasto inicial al cargar la página
        window.addEventListener('DOMContentLoaded', () => {
            agregarGasto();
        });

        // Agregar estilos para la animación de salida
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideOut {
                from {
                    opacity: 1;
                    transform: translateX(0);
                }
                to {
                    opacity: 0;
                    transform: translateX(-100%);
                }
            }
        `;
        document.head.appendChild(style);