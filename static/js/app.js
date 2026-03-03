function activeMenuOption(href) {
    $("#appMenu .nav-link")
    .removeClass("active")
    .removeAttr('aria-current')

    $(`[href="${(href ? href : "#/")}"]`)
    .addClass("active")
    .attr("aria-current", "page")
}
function disableAll() {
    const elements = document.querySelectorAll(".while-waiting")
    elements.forEach(function (el, index) {
        el.setAttribute("disabled", "true")
        el.classList.add("disabled")
    })
}
function enableAll() {
    const elements = document.querySelectorAll(".while-waiting")
    elements.forEach(function (el, index) {
        el.removeAttribute("disabled")
        el.classList.remove("disabled")
    })
}
function debounce(fun, delay) {
    let timer
    return function (...args) {
        clearTimeout(timer)
        timer = setTimeout(function () {
            fun.apply(this, args)
        }, delay)
    }
}

const DateTime = luxon.DateTime
let lxFechaHora
let diffMs = 0
const configFechaHora = {
    locale: "es",
    weekNumbers: true,
    // enableTime: true,
    minuteIncrement: 15,
    altInput: true,
    altFormat: "d/F/Y",
    dateFormat: "Y-m-d",
    // time_24hr: false
}

const app = angular.module("angularjsApp", ["ngRoute"])

class FormMediator {
    constructor() {
        this.components = {};
        this.validations = {};
        this.errors = {};
    }

    register(componentName, component) {
        this.components[componentName] = component;
        this.validations[componentName] = [];
        this.errors[componentName] = [];
    }

    addValidation(componentName, validationFn, errorMessage) {
        if (!this.validations[componentName]) {
            this.validations[componentName] = [];
        }
        this.validations[componentName].push({
            validate: validationFn,
            message: errorMessage
        });
    }

    validateComponent(componentName) {
        const component = this.components[componentName];
        const validations = this.validations[componentName] || [];
        this.errors[componentName] = [];

        for (let validation of validations) {
            if (!validation.validate(component.value)) {
                this.errors[componentName].push(validation.message);
                return false;
            }
        }
        return true;
    }

    // Validar todos los componentes
    validateAll() {
        let isValid = true;
        this.clearAllErrors();

        for (let componentName in this.components) {
            if (!this.validateComponent(componentName)) {
                isValid = false;
                this.showError(componentName, this.errors[componentName].join(', '));
            }
        }

        return isValid;
    }

   
    showError(componentName, message) {
        const component = this.components[componentName];
        let errorElement = document.getElementById(`error-${componentName}`);
        
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.id = `error-${componentName}`;
            errorElement.className = 'text-danger small mt-1';
            component.parentNode.appendChild(errorElement);
        }
        
        errorElement.textContent = message;
        component.classList.add('is-invalid');
    }

   
    clearAllErrors() {
        for (let componentName in this.components) {
            const component = this.components[componentName];
            const errorElement = document.getElementById(`error-${componentName}`);
            
            if (errorElement) {
                errorElement.remove();
            }
            
            component.classList.remove('is-invalid');
        }
        this.errors = {};
    }

 
    getFormData() {
        const data = {};
        for (let componentName in this.components) {
            data[componentName] = this.components[componentName].value;
        }
        return data;
    }

   
    submitForm() {
        if (this.validateAll()) {
            const formData = this.getFormData();
            this.onSubmit(formData);
            return true;
        }
        return false;
    }

   
    onSubmit(formData) {
        console.log('Datos válidos:', formData);
        
    }
}

app.service("SesionService", function () {
    this.nombre = null
    this.correo  = null

    this.setNombre = function (nombre) {
        this.nombre = nombre
    }
    this.getNombre = function () {
        return this.nombre
    }

    this.setCorreo = function (correo) {
        this.correo = correo
    }
    this.getCorreo = function () {
        return this.correo
    }
})
app.factory("ProveedorFactory", function () {
    function Proveedor(nombreSuministro, suministros) {
        this.nombreSuministro = nombreSuministro
        this.suministros = suministros
    }

    Proveedor.prototype.getInfo = function () {
        return {
            nombreSuministro: this.nombreSuministro,
            suministros: this.suministros
        }
    }

    return {
        create: function (nombreSuministro, suministros) {
            return new Proveedor(nombreSuministro, suministros)
        }
    }
})
app.service("MensajesService", function () {
    this.modal = modal
    this.pop   = pop
    this.toast = toast
})

app.config(function ($routeProvider, $locationProvider) {
    $locationProvider.hashPrefix("")

    $routeProvider
    .when("/", {
        templateUrl: "login",
        controller: "loginCtrl"
    })
    .when("/suministros", {
        templateUrl: "suministros",
        controller: "suministrosCtrl"
    })
    .when("/dashboard", {
        templateUrl: "dashboard",
        controller: "suministrosCtrl"
    })
    .when("/usuarios", {
        templateUrl: "usuarios",
        controller: "usuariosCtrl"
    })
    .when("/registros", {
        templateUrl: "registros",
        controller: "registrosCtrl"
    })
    .when("/reportes", {
        templateUrl: "reportes",
        controller: "reportesCtrl"
    })
    .when("/proveedores", {
        templateUrl: "proveedores",
        controller: "proveedoresCtrl"
    })
    .when("/listaDeSuministros", {
    templateUrl: "listaDeSuministros",
    controller: "suministrosCtrl" 
    })

    .otherwise({
        redirectTo: "/"
    })
})




app.run(host="0.0.0.0", port=5000, debug=True ["$rootScope", "$location", "$timeout", "SesionService", function($rootScope, $location, $timeout, SesionService) {
    $rootScope.slide             = ""
    $rootScope.spinnerGrow       = false
    $rootScope.sendingRequest    = false
    $rootScope.incompleteRequest = false
    $rootScope.completeRequest   = false
    $rootScope.login             = localStorage.getItem("login")
    const defaultRouteAuth       = "#/suministros"
    let timesChangesSuccessRoute = 0


    function actualizarFechaHora() {
        lxFechaHora = DateTime.now().plus({
            milliseconds: diffMs
        })

        $rootScope.angularjsHora = lxFechaHora.setLocale("es").toFormat("hh:mm:ss a")
        $timeout(actualizarFechaHora, 500)
    }
    actualizarFechaHora()


    let preferencias = localStorage.getItem("preferencias")
    try {
        preferencias = (preferencias ? JSON.parse(preferencias) :  {})
    }
    catch (error) {
        preferencias = {}
    }
    $rootScope.preferencias = preferencias
    SesionService.setNombre(preferencias.usr)
    SesionService.setCorreo(preferencias.correo)


    $rootScope.$on("$routeChangeSuccess", function (event, current, previous) {
        $rootScope.spinnerGrow = false
        const path             = current.$$route.originalPath


        // AJAX Setup
        $.ajaxSetup({
            beforeSend: function (xhr) {
                // $rootScope.sendingRequest = true
            },
            headers: {
                Authorization: `Bearer ${localStorage.getItem("JWT")}`
            },
            error: function (error) {
                $rootScope.sendingRequest    = false
                $rootScope.incompleteRequest = false
                $rootScope.completeRequest   = true

                const status = error.status
                enableAll()

                if (status) {
                    const respuesta = error.responseText
                    console.log("error", respuesta)

                    if (status == 401) {
                        cerrarSesion()
                        return
                    }

                    modal(respuesta, "Error", [
                        {html: "Aceptar", class: "btn btn-lg btn-secondary", defaultButton: true, dismiss: true}
                    ])
                }
                else {
                    toast("Error en la petici&oacute;n.")
                    $rootScope.sendingRequest    = false
                    $rootScope.incompleteRequest = true
                    $rootScope.completeRequest   = false
                }
            },
            statusCode: {
                200: function (respuesta) {
                    $rootScope.sendingRequest    = false
                    $rootScope.incompleteRequest = false
                    $rootScope.completeRequest   = true
                },
                401: function (respuesta) {
                    cerrarSesion()
                },
            }
        })

        // solo hacer si se carga una ruta existente que no sea el splash
        if (path.indexOf("splash") == -1) {
            // validar login
            function validarRedireccionamiento() {
                const login = localStorage.getItem("login")

                if (login) {
                    if (path == "/") {
                        window.location = defaultRouteAuth
                        return
                    }

                    $(".btn-cerrar-sesion").click(function (event) {
                        $.post("cerrarSesion")
                        $timeout(function () {
                            cerrarSesion()
                        }, 500)
                    })
                }
                else if ((path != "/")
                    &&  (path.indexOf("emailToken") == -1)
                    &&  (path.indexOf("resetPassToken") == -1)) {
                    window.location = "#/"
                }
            }
            function cerrarSesion() {
                localStorage.removeItem("JWT")
                localStorage.removeItem("login")
                localStorage.removeItem("preferencias")

                const login      = localStorage.getItem("login")
                let preferencias = localStorage.getItem("preferencias")

                try {
                    preferencias = (preferencias ? JSON.parse(preferencias) :  {})
                }
                catch (error) {
                    preferencias = {}
                }

                $rootScope.redireccionar(login, preferencias)
            }
            $rootScope.redireccionar = function (login, preferencias) {
                $rootScope.login        = login
                $rootScope.preferencias = preferencias

                validarRedireccionamiento()
            }
            validarRedireccionamiento()


            // animate.css
            const active = $("#appMenu .nav-link.active").parent().index()
            const click  = $(`[href^="#${path}"]`).parent().index()

            if ((active <= 0)
            ||  (click  <= 0)
            ||  (active == click)) {
                $rootScope.slide = "animate__animated animate__faster animate__bounceIn"
            }
            else if (active != click) {
                $rootScope.slide  = "animate__animated animate__faster animate__slideIn"
                $rootScope.slide += ((active > click) ? "Left" : "Right")
            }


            // swipe
            if (path.indexOf("productos") != -1) {
                $rootScope.leftView      = ""
                $rootScope.rightView     = "Ventas"
                $rootScope.leftViewLink  = ""
                $rootScope.rightViewLink = "#/ventas"
            }
            else if (path.indexOf("ventas") != -1) {
                $rootScope.leftView      = "Productos"
                $rootScope.rightView     = "Notificaciones"
                $rootScope.leftViewLink  = "#/productos"
                $rootScope.rightViewLink = "#/notificaciones"
            }
            else {
                $rootScope.leftView      = ""
                $rootScope.rightView     = ""
                $rootScope.leftViewLink  = ""
                $rootScope.rightViewLink = ""
            }

            let offsetX
            let threshold
            let startX = 0
            let startY = 0
            let currentX = 0
            let isDragging = false
            let isScrolling = false
            let moved = false
            let minDrag = 5

            function resetDrag() {
                offsetX = -window.innerWidth
                threshold = window.innerWidth / 4
                $("#appSwipeWrapper").get(0).style.transition = "transform 0s ease"
                $("#appSwipeWrapper").get(0).style.transform = `translateX(${offsetX}px)`
            }
            function startDrag(event) {
                if (isScrolling && isPartiallyVisible($("#appContent").get(0))) {
                    resetDrag()
                }

                isDragging  = true
                moved       = false
                isScrolling = false

                startX = getX(event)
                startY = getY(event)

                $("#appSwipeWrapper").get(0).style.transition = "none"
                document.body.style.userSelect = "none"
            }
            function onDrag(event) {
                if (!isDragging
                ||  $(event.target).parents("table").length
                ||  $(event.target).parents("button").length
                ||  $(event.target).parents("span").length
                ||   (event.target.nodeName == "BUTTON")
                ||   (event.target.nodeName == "SPAN")
                || $(event.target).parents(".plotly-grafica").length
                || $(event.target).hasClass("plotly-grafica")) {
                    return
                }

                let x = getX(event)
                let y = getY(event)

                let deltaX = x - startX
                let deltaY = y - startY
                
                if (isScrolling) {
                    if (isPartiallyVisible($("#appContent").get(0))) {
                        resetDrag()
                    }
                    return
                }

                if (!moved) {
                    if (Math.abs(deltaY) > Math.abs(deltaX)) {
                        isScrolling = true
                        return
                    }
                }

                if (Math.abs(deltaX) > minDrag) {
                    moved = true
                }

                currentX = offsetX + deltaX
                $("#appSwipeWrapper").get(0).style.transform = `translateX(${currentX}px)`
                $("#appSwipeWrapper").get(0).style.cursor = "grabbing"

                event.preventDefault()
            }
            function isVisible(element) {
                const rect = element.getBoundingClientRect()
                return rect.left >= 0 && rect.right <= window.innerWidth
            }
            function isPartiallyVisible(element) {
                const rect = element.getBoundingClientRect()
                return rect.right > 0 && rect.left < window.innerWidth
            }
            function endDrag() {
                if (!isDragging) {
                    return
                }
                $("#appSwipeWrapper").get(0).style.cursor = "grab"
                isDragging = false
                document.body.style.userSelect = ""
                if (isScrolling) {
                    if (isPartiallyVisible($("#appContent").get(0))) {
                        resetDrag()
                    }
                    return
                }

                if (!moved) {
                    $("#appSwipeWrapper").get(0).style.transition = "transform 0.3s ease"
                    $("#appSwipeWrapper").get(0).style.transform = `translateX(${offsetX}px)`
                    return
                }

                let delta = currentX - offsetX
                let finalX = offsetX

                let href, visible

                if (delta > threshold && offsetX < 0) {
                    finalX = offsetX + window.innerWidth
                    $("#appContentLeft").css("visibility", "visible")
                    $("#appContentRight").css("visibility", "hidden")
                    href = $("#appContentLeft").children("div").eq(0).attr("data-href")
                    visible = isPartiallyVisible($("#appContentLeft").get(0))
                } else if (delta < -threshold && offsetX > -2 * window.innerWidth) {
                    finalX = offsetX - window.innerWidth
                    $("#appContentLeft").css("visibility", "hidden")
                    $("#appContentRight").css("visibility", "visible")
                    href = $("#appContentRight").children("div").eq(0).attr("data-href")
                    visible = isPartiallyVisible($("#appContentRight").get(0))
                }

                if (href && visible) {
                    resetDrag()
                    $timeout(function () {
                        window.location = href
                    }, 100)
                } else if (!href) {
                    resetDrag()
                    return
                }

                $("#appSwipeWrapper").get(0).style.transition = "transform 0.3s ease"
                $("#appSwipeWrapper").get(0).style.transform = `translateX(${finalX}px)`
                offsetX = finalX
            }
            function getX(event) {
                return event.touches ? event.touches[0].clientX : event.clientX
            }
            function getY(event) {
                return event.touches ? event.touches[0].clientY : event.clientY
            }
            function completeScreen() {
                $(".div-to-complete-screen").css("height", 0)
                const altoHtml    = document.documentElement.getBoundingClientRect().height
                const altoVisible = document.documentElement.clientHeight
                $(".div-to-complete-screen").css("height", ((altoHtml < altoVisible)
                ? (altoVisible - altoHtml)
                : 0) + (16 * 4))
            }

            $(document).off("mousedown touchstart mousemove touchmove click", "#appSwipeWrapper")

            $(document).on("mousedown",  "#appSwipeWrapper", startDrag)
            $(document).on("touchstart", "#appSwipeWrapper", startDrag)
            $(document).on("mousemove",  "#appSwipeWrapper", onDrag)
            // $(document).on("touchmove",  "#appSwipeWrapper", onDrag)
            document.querySelector("#appSwipeWrapper").addEventListener("touchmove", onDrag, {
                passive: false
            })
            $(document).on("mouseup",    "#appSwipeWrapper", endDrag)
            $(document).on("mouseleave", "#appSwipeWrapper", endDrag)
            $(document).on("touchend",   "#appSwipeWrapper", endDrag)
            $(document).on("click",      "#appSwipeWrapper", function (event) {
                if (moved) {
                    event.stopImmediatePropagation()
                    event.preventDefault()
                    return false
                }
            })
            $(window).on("resize", function (event) {
                resetDrag()
                completeScreen()
            })

            resetDrag()


            // solo hacer una vez cargada la animación
            $timeout(function () {
                // animate.css
                $rootScope.slide = ""


                // swipe
                completeScreen()


                // solo hacer al cargar la página por primera vez
                if (timesChangesSuccessRoute == 0) {
                    timesChangesSuccessRoute++
                    

                    // JQuery Validate
                    $.extend($.validator.messages, {
                        required: "Llena este campo",
                        number: "Solo números",
                        digits: "Solo números enteros",
                        min: $.validator.format("No valores menores a {0}"),
                        max: $.validator.format("No valores mayores a {0}"),
                        minlength: $.validator.format("Mínimo {0} caracteres"),
                        maxlength: $.validator.format("Máximo {0} caracteres"),
                        rangelength: $.validator.format("Solo {0} caracteres"),
                        equalTo: "El texto de este campo no coincide con el anterior",
                        date: "Ingresa fechas validas",
                        email: "Ingresa un correo electrónico valido"
                    })


                    // gets
                    const startTimeRequest = Date.now()
                    $.get("fechaHora", function (fechaHora) {
                        const endTimeRequest = Date.now()
                        const rtt            = endTimeRequest - startTimeRequest
                        const delay          = rtt / 2

                        const lxFechaHoraServidor = DateTime.fromFormat(fechaHora, "yyyy-MM-dd hh:mm:ss")
                        // const fecha = lxFechaHoraServidor.toFormat("dd/MM/yyyy hh:mm:ss")
                        const lxLocal = luxon.DateTime.fromMillis(endTimeRequest - delay)

                        diffMs = lxFechaHoraServidor.toMillis() - lxLocal.toMillis()
                    })

                    
                    $.get("preferencias", {
                        token: localStorage.getItem("fbt")
                    }, function (respuesta) {
                        if (typeof respuesta != "object") {
                            return
                        }

                        console.log("✅ Respuesta recibida:", respuesta)

                        const login      = "1"
                        let preferencias = respuesta

                        localStorage.setItem("login", login)
                        localStorage.setItem("preferencias", JSON.stringify(preferencias))
                        $rootScope.redireccionar(login, preferencias)
                    })
                    

                    // events
                    $(document).on("click", ".toggle-password", function (event) {
                        const prev = $(this).parent().find("input")

                        if (prev.prop("disabled")) {
                            return
                        }

                        prev.focus()

                        if ("selectionStart" in prev.get(0)){
                            $timeout(function () {
                                prev.get(0).selectionStart = prev.val().length
                                prev.get(0).selectionEnd   = prev.val().length
                            }, 0)
                        }

                        if (prev.attr("type") == "password") {
                            $(this).children().first()
                            .removeClass("bi-eye")
                            .addClass("bi-eye-slash")
                            prev.attr({
                                "type": "text",
                                "autocomplete": "off",
                                "data-autocomplete": prev.attr("autocomplete")
                            })
                            return
                        }

                        $(this).children().first()
                        .addClass("bi-eye")
                        .removeClass("bi-eye-slash")
                        prev.attr({
                            "type": "password",
                            "autocomplete": prev.attr("data-autocomplete")
                        })
                    })
                }
            }, 500)

            activeMenuOption(`#${path}`)
        }
    })
}])



app.controller("loginCtrl", function ($scope, $http, $rootScope) {
    $("#frmInicioSesion").submit(function (event) {
        event.preventDefault()

        $.post("iniciarSesion", $(this).serialize(), function (respuesta) {
            enableAll();

            if (respuesta.estado === "ok") {
                const usuario = respuesta.data[0];
                localStorage.setItem("login", "1");
                localStorage.setItem("preferencias", JSON.stringify(usuario));
                $("#frmInicioSesion").get(0).reset();
                location.reload();
                return;
            }
            pop(".div-inicio-sesion", respuesta.mensaje || "Error desconocido", "danger");
        });
        disableAll()
    })
})

app.controller("registrosCtrl", function ($scope, $http, $rootScope) {
    $("#frmRegistro").submit(function (event) {
        event.preventDefault()

        const datosEnviados = $(this).serialize()
        pop(".div-registro", "🕐 Registrando usuario, espere un momento...", "primary")

        $.post("registros", datosEnviados, function (respuesta) {
            enableAll()

            console.log("⬅️ Respuesta recibida del servidor:", respuesta)

            if (respuesta.estado === "ok") {
                pop(".div-registro", "✅ Usuario registrado correctamente", "success")
                $("#frmRegistro").get(0).reset()
            } else {
                pop(".div-registro", "❌ Error: " + respuesta.mensaje, "danger")
            }
        }).fail(function (jqXHR, textStatus, errorThrown) {
            console.error("🛑 Error en la solicitud de registro:", textStatus, errorThrown)
            console.error("Respuesta completa de error:", jqXHR.responseText)
            pop(".div-registro", "⚠️ Error de conexión con el servidor", "warning")
        })

        disableAll()
    })

    // Se eliminó el segundo handler de submit redundante que estaba aquí.
})


app.controller("suministrosCtrl", function ($scope, $http, $rootScope, SesionService, ProveedorFactory, MensajesService) {
    function buscarSuministros() {
        $("#tbodySuministros").html(`<tr>
            <th colspan="5" class="text-center">
                <div class="spinner-border" style="width: 3rem; height: 3rem;" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
            </th>
        </tr>`)
        $.get("suministros/buscar", {
            busqueda: ""
        }, function (suministros) {
            enableAll()
            $("#tbodySuministros").html("")
            for (let x in suministros) {
                const suministro = suministros[x]

                $("#tbodySuministros").append(`<tr>
                    <td>${suministro.idSuministro}</td>
                    <td>${suministro.nombreSuministro}</td>
                    <td>${suministro.cantidad}</td>
                    <td>${suministro.unidadMedida}</td>
                    <td>${suministro.fechaIngreso}</td>
                    <td>${suministro.proveedor}</td>
                    <td>${suministro.observaciones}</td>
                    <td>
                        <button class="btn btn-warning btn-editar-suministro me-1 mb-1 while-waiting" data-id="${suministro.idSuministro}">Editar</button>
                        <button class="btn btn-danger btn-eliminar-suministro while-waiting" data-id="${suministro.idSuministro}">Eliminar</button>
                    </td>
                </tr>`)
            }
        })
        disableAll()
    }

    buscarSuministros()
    
    let preferencias = $rootScope.preferencias
    $scope.SesionService = SesionService

    $.get("suministros/proveedor", {
        proveedor: "Utnc"
    }, function (utnc) {
        const proveedorUtnc = ProveedorFactory.create("Utnc",utnc)
        console.log("Untc Factory", proveedorUtnc.getInfo())
        $scope.proveedorUtnc = proveedorUtnc
    })

    
    
    Pusher.logToConsole = true

    const pusher = new Pusher("12cb9c6b5319b2989000", {
        cluster: "us2"
    })
    const channel = pusher.subscribe("canalSuministro")

    $(document).on("submit", "#frmSuministro", function (event) {
        event.preventDefault()

        $.post("suministro", {
            idSuministro: "",
            nombreSuministro: $("#txtnombreSuministro").val(),
            cantidad: $("#txtcantidad").val(),
            unidadMedida: $("#txtunidadMedida").val(),
            fechaIngreso: $("#datefechaIngreso").val(),
            proveedor: $("#txtproveedor").val(),
            observaciones: $("#txtobservaciones").val(),
        }, function (respuesta) {
            enableAll()
        })
        disableAll()
    })

    $(document).on("click", "#chkActualizarAutoTbodySuministros", function (event) {
        if (this.checked) {
            channel.bind("eventoSuministros", function(data) {
                // alert(JSON.stringify(data))
                buscarSuministros()
            })
            return
        }

        channel.unbind("eventoSuministros")
    })


function cargarSuministroParaEditar(idSuministro) {
    $.get(`suministros/${idSuministro}`, function(s) {

        if (s.error) {
            alert("Error: " + s.error);
            return;
        }

        $("#txtIdSuministro").val(s.idSuministro);
        $("#txtnombreSuministro").val(s.nombreSuministro);
        $("#txtcantidad").val(s.cantidad);
        $("#txtunidadMedida").val(s.unidadMedida);
        $("#datefechaIngreso").val(s.fechaIngreso);
        $("#txtproveedor").val(s.proveedor);
        $("#txtobservaciones").val(s.observaciones);

        $("#btnGuardar").text("Actualizar");
        $("#btnCancelar").show();
    }).fail(function () {
        alert("Error al cargar el suministro para editar");
    });
}

function resetForm() {
    document.getElementById("frmSuministro").reset();
    $("#txtIdSuministro").val("");
    $("#btnGuardar").text("Guardar");
    $("#btnCancelar").hide();
}




  
  
    $(document).on("click", ".btn-editar", function () {
        const id = $(this).data("id");
        cargarSuministroParaEditar(id);
    });

    $(document).on("click", ".btn-eliminar-suministro", function () {
        const id = $(this).data("id");

        modal("¿Eliminar este suministro?", "Confirmación", [
            { html: "No", class: "btn btn-secondary", dismiss: true },

            { html: "Sí", class: "btn btn-danger while-waiting", defaultButton: true, fun: function () {

                $.post(`suministros/eliminar`, { id: id }, function (respuesta) {
                    enableAll();
                    closeModal();
                    buscarSuministros();
                    resetForm();
                }).fail(function () {
                    enableAll();
                    closeModal();
                });

                disableAll();
            }}
        ]);
    });

    $(document).on("submit", "#frmSuministro", function (event) {
        event.preventDefault();

        const datos = {
            idSuministro: $("#txtIdSuministro").val() || "",
            nombreSuministro: $("#txtnombreSuministro").val(),
            cantidad: $("#txtcantidad").val(),
            unidadMedida: $("#txtunidadMedida").val(),
            fechaIngreso: $("#datefechaIngreso").val(),
            proveedor: $("#txtproveedor").val(),
            observaciones: $("#txtobservaciones").val(),
        };

        $.post("suministro", datos, function (respuesta) {
            enableAll();
            buscarSuministros();
            resetForm();
        }).fail(function () {
            enableAll();
            alert("Error al guardar suministro");
        });

        disableAll();
    });

    $("#btnCancelar").click(function () {
        resetForm();
    });


    $(document).ready(function() {
        buscarSuministros();
        $("#btnCancelar").hide();
    });

    
})

app.controller("usuariosCtrl", function ($scope, $http, $rootScope) {
    function buscarUsuarios() {
        $("#tbodyUsuarios").html(`<tr>
            <th colspan="5" class="text-center">
                <div class="spinner-border" style="width: 3rem; height: 3rem;" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
            </th>
        </tr>`)
        $.get("usuarios/buscar", {
            busqueda: ""
        }, function (usuarios) {
            enableAll()
            $("#tbodyUsuarios").html("")
            for (let x in usuarios) {
                const usuario = usuarios[x]

                $("#tbodyUsuarios").append(`<tr>
                    <td>${usuario.idUsuario}</td>
                    <td>${usuario.nombreUsuario}</td>
                    <td>${usuario.tipoUsuario}</td>
                    <td>${usuario.contrasena}</td>
                    <td>${usuario.correoElectronico}</td>
                    
                </tr>`)
            }
        })
        disableAll()
    }

    buscarUsuarios()
    
    let preferencias = $rootScope.preferencias
  

    Pusher.logToConsole = true

    const pusher = new Pusher("12cb9c6b5319b2989000", {
        cluster: "us2"
    })
    const channel = pusher.subscribe("canalUsuarios")

    $(document).on("submit", "#frmUsuario", function (event) {
        event.preventDefault()

        $.post("usuario", {
            idUsuario: "",
            nombreUsuario: $("#txtNombreUsuario").val(),
            tipoUsuario: $("#txtTipoUsuario").val(),
            contrasena: $("#txtContrasena").val(),
            correoElectronico: $("#txtCorreoElectronico").val(),
        }, function (respuesta) {
            enableAll()
        })
        disableAll()
    })

    $(document).on("click", "#chkActualizarAutoTbodyUsuarios", function (event) {
        if (this.checked) {
            channel.bind("eventoUsuarios", function(data) {
                // alert(JSON.stringify(data))
                buscarUsuarios()
            })
            return
        }

        channel.unbind("eventoUsuarios")
    })

    
    $(document).on("click", ".btn-eliminar-suministro", function (event) {
        const id = $(this).data("id")

        modal("Eliminar este producto?", 'Confirmaci&oacute;n', [
            {html: "No", class: "btn btn-secondary", dismiss: true},
            {html: "Sí", class: "btn btn-danger while-waiting", defaultButton: true, fun: function () {
                $.post(`producto/eliminar`, {
                    id: id
                }, function (respuesta) {
                    enableAll()
                    closeModal()
                })
                disableAll()
            }}
        ])
    })
})

app.controller("reportesCtrl", function ($scope, $http, $rootScope) {
    // Instanciar el mediator PRIMERO
    const formMediator = new FormMediator();
    let modoEdicion = false;

    function initMediator() {
        // Registrar componentes del formulario
        formMediator.register('idUsuario', document.getElementById('txtIdUsuario'));
        formMediator.register('idProveedor', document.getElementById('txtIdProveedor'));
        formMediator.register('reporte', document.getElementById('txtReporte'));
        formMediator.register('fecha', document.getElementById('dateFecha'));
        formMediator.register('resuelto', document.getElementById('selectResuelto'));
        formMediator.register('solucion', document.getElementById('txtSolucion'));

        // Agregar validaciones
        formMediator.addValidation('idUsuario', 
            value => value && value.trim() !== '', 
            'El ID de usuario es requerido'
        );
        
        formMediator.addValidation('idUsuario',
            value => /^\d+$/.test(value),
            'El ID de usuario debe ser numérico'
        );

        formMediator.addValidation('idProveedor',
            value => value && value.trim() !== '',
            'El ID de proveedor es requerido'
        );

        formMediator.addValidation('idProveedor',
            value => /^\d+$/.test(value),
            'El ID de proveedor debe ser numérico'
        );

        formMediator.addValidation('reporte',
            value => value && value.trim() !== '',
            'El reporte es requerido'
        );

        formMediator.addValidation('reporte',
            value => value && value.length >= 10,
            'El reporte debe tener al menos 10 caracteres'
        );

        formMediator.addValidation('fecha',
            value => value && value.trim() !== '',
            'La fecha es requerida'
        );

        formMediator.addValidation('fecha',
            value => {
                const selectedDate = new Date(value);
                const today = new Date();
                return selectedDate <= today;
            },
            'La fecha no puede ser futura'
        );

        formMediator.onSubmit = function(formData) {
            const idReporte = $("#txtIdReporte").val();
            
            
            $.post("reportes", {
                idReporte: idReporte || "",  
                idUsuario: formData.idUsuario,
                idProveedor: formData.idProveedor,
                reporte: formData.reporte,
                fecha: formData.fecha,
                resuelto: formData.resuelto,
                solucion: formData.solucion || ""
            }, function (respuesta) {
                console.log('✅ Respuesta del servidor:', respuesta);
                enableAll();
                formMediator.clearAllErrors();
                resetForm();
                buscarReportes();
            }).fail(function(error) {
                console.error('❌ Error en la petición:', error);
                enableAll();
                alert('Error al enviar el reporte: ' + error.responseText);
            });
            disableAll();
        };
    }

    // Función para cargar datos en el formulario para editar
    function cargarReporteParaEditar(idReporte) {
        $.get(`reportes/${idReporte}`, function(reporte) {
            if (reporte.error) {
                alert('Error: ' + reporte.error);
                return;
            }

            // Llenar el formulario con los datos del reporte
            $("#txtIdReporte").val(reporte.idReporte);
            $("#txtIdUsuario").val(reporte.idUsuario);
            $("#txtIdProveedor").val(reporte.idProveedor);
            $("#txtReporte").val(reporte.reporte);
            $("#dateFecha").val(reporte.fecha);
            $("#selectResuelto").val(reporte.resuelto);
            $("#txtSolucion").val(reporte.solucion || '');

            // Cambiar a modo edición
            modoEdicion = true;
            $("#btnGuardar").text("Actualizar");
            $("#btnCancelar").show();
            
            // Limpiar errores
            formMediator.clearAllErrors();
            
        }).fail(function(error) {
            alert('Error al cargar el reporte para editar');
        });
    }

    // Función para resetear el formulario
    function resetForm() {
        document.getElementById('frmReporte').reset();
        $("#txtIdReporte").val("");
        modoEdicion = false;
        $("#btnGuardar").text("Guardar");
        $("#btnCancelar").hide();
        formMediator.clearAllErrors();
    }

    function mostrarHistorial(idReporte) {
    try {
        // Limpiar backdrops
        $('.modal-backdrop').remove();
        $('body').removeClass('modal-open');
        
        $.get(`reportes/historial/${idReporte}`, function(historial) {
            try {
                // ✅ Siempre definir contenido
                let contenidoHTML = '';
                
                if (!historial || historial.length === 0) {
                    contenidoHTML = "<p class='text-center p-3'>No hay historial disponible</p>";
                } else {
                    contenidoHTML = '<div class="list-group">';
                    
                    historial.forEach((memento, index) => {
                        const fecha = new Date(memento.fecha_modificacion).toLocaleString();
                        const esUltimo = index === 0;
                        
                        contenidoHTML += `
                        <div class="list-group-item ${esUltimo ? 'border-primary' : ''}">
                            <div class="d-flex w-100 justify-content-between">
                                <h6 class="mb-1">Versión ${historial.length - index}</h6>
                                <small>${fecha}</small>
                            </div>
                            <p class="mb-1"><strong>Reporte:</strong> ${memento.reporte}</p>
                            <p class="mb-1"><strong>Estado:</strong> ${memento.resuelto}</p>
                            <p class="mb-1"><strong>Solución:</strong> ${memento.solucion || 'N/A'}</p>
                            <small><strong>Acción:</strong> ${memento.accion}</small>
                            ${!esUltimo ? `
                            <div class="mt-2">
                                <button class="btn btn-sm btn-warning btn-restaurar" 
                                        data-id="${memento.idReporteMemento}">
                                    Devolver a este estado
                                </button>
                            </div>
                            ` : ''}
                        </div>
                        `;
                    });
                    
                    contenidoHTML += '</div>';
                }
                
                // ✅ Usar la variable correctamente definida
                $("#contenidoHistorial").html(contenidoHTML);
                
                // Manejar el modal
                $('#modalHistorial').modal('hide');
                
                setTimeout(() => {
                    $('#modalHistorial').modal('show');
                }, 300);
                
            } catch (error) {
                console.error('Error procesando historial:', error);
                $("#contenidoHistorial").html('<p class="text-center text-danger">Error al cargar el historial</p>');
                $('#modalHistorial').modal('show');
            }
            
        }).fail(function(error) {
            console.error('Error AJAX:', error);
            $("#contenidoHistorial").html('<p class="text-center text-danger">Error al cargar el historial</p>');
            $('#modalHistorial').modal('show');
        });
        
    } catch (error) {
        console.error('Error general:', error);
        alert('Error al mostrar el historial');
    }
}
    function buscarReportes() {
        $("#tbodyReportes").html(`<tr>
            <th colspan="8" class="text-center">
                <div class="spinner-border" style="width: 3rem; height: 3rem;" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
            </th>
        </tr>`);
        
        $.get("reportes/buscar", { busqueda: "" }, function (reportes) {
            enableAll();
            $("#tbodyReportes").html("");
            
            for (let x in reportes) {
                const reporte = reportes[x];
                
                $("#tbodyReportes").append(`<tr>
                    <td>${reporte.idReporte}</td>
                    <td>${reporte.idUsuario}</td>
                    <td>${reporte.idProveedor}</td>
                    <td>${reporte.reporte}</td>
                    <td>${reporte.fecha}</td>
                    <td>${reporte.resuelto}</td>
                    <td>${reporte.solucion || 'N/A'}</td>
                    <td>
                        <button class="btn btn-sm btn-info btn-historial-reporte" 
                                data-id="${reporte.idReporte}">
                            Historial
                        </button>
                        <button class="btn btn-sm btn-warning btn-editar-reporte" 
                                data-id="${reporte.idReporte}">
                            Editar
                        </button>
                        <button class="btn btn-sm btn-danger btn-eliminar-reporte" 
                                data-id="${reporte.idReporte}">
                            Eliminar
                        </button>
                    </td>
                </tr>`);
            }
        }).fail(function(error) {
            enableAll();
            alert('Error al cargar los reportes');
        });
        disableAll();
    }

    // Eventos para los botones
    $(document).on("click", ".btn-historial", function() {
        const idReporte = $(this).data("id");
        mostrarHistorial(idReporte);
    });

    $(document).on("click", ".btn-editar", function() {
        const idReporte = $(this).data("id");
        cargarReporteParaEditar(idReporte);
    });

    $(document).on("click", "#btnCancelar", function() {
        resetForm();
    });

    $(document).on("click", ".btn-restaurar", function() {
        const idMemento = $(this).data("id");
        
        modal("¿Restaurar a este estado anterior?", 'Confirmación', [
            {html: "Cancelar", class: "btn btn-secondary", dismiss: true},
            {html: "Sí, restaurar", class: "btn btn-warning while-waiting", defaultButton: true, fun: function() {
                $.post("reportes/restaurar", { idMemento: idMemento }, function(respuesta) {
                    enableAll();
                    closeModal();
                    $("#modalHistorial").modal("hide");
                    buscarReportes(); // Actualizar la tabla
                    resetForm(); // Resetear formulario si estaba en edición
                    alert("Estado restaurado correctamente");
                }).fail(function(error) {
                    enableAll();
                    alert("Error al restaurar el estado");
                });
                disableAll();
            }}
        ]);
    });

    // Inicializar cuando el DOM esté listo
    $(document).ready(function() {
        initMediator();
        buscarReportes();
    });

    $(document).on("submit", "#frmReporte", function (event) {
        event.preventDefault();
        formMediator.submitForm(); // El mediator decide si envia o muestra errores
    });

    $(document).on("blur", ".form-control, #selectResuelto", function() {
        const fieldName = this.id.replace('txt', '').replace('date', '').replace('select', '');
        const componentName = fieldName.charAt(0).toLowerCase() + fieldName.slice(1);
        formMediator.validateComponent(componentName);
    });

    // Limpiar errores al enfocar
    $(document).on("focus", ".form-control, #selectResuelto", function() {
        const fieldName = this.id.replace('txt', '').replace('date', '').replace('select', '');
        const componentName = fieldName.charAt(0).toLowerCase() + fieldName.slice(1);
        
        if (formMediator.clearComponentError) {
            formMediator.clearComponentError(componentName);
        } else {
            formMediator.clearAllErrors();
        }
    });

    // Resto del código...
    let preferencias = $rootScope.preferencias;



    Pusher.logToConsole = true;

    var pusher = new Pusher('47662ea49e1d953ca0ca', {
      cluster: 'mt1'
    });

    var channel = pusher.subscribe('canalReportes');
    channel.bind('eventoReportes', function(data) {
      alert(JSON.stringify(data));
    });

    $(document).on("click", "#chkActualizarAutoTbodyReportes", function (event) {
        if (this.checked) {
            channel.bind("eventoReportes", function(data) {
                buscarReportes();
            });
            return;
        }
        channel.unbind("eventoReportes");
    });

    $(document).on("click", ".btn-eliminar-reporte", function (event) {
        const id = $(this).data("id");
        modal("¿Eliminar este reporte?", 'Confirmación', [
            {html: "No", class: "btn btn-secondary", dismiss: true},
            {html: "Sí", class: "btn btn-danger while-waiting", defaultButton: true, fun: function () {
                $.post(`reportes/eliminar`, {
                    id: id
                }, function (respuesta) {
                    enableAll();
                    closeModal();
                    buscarReportes();
                    resetForm(); // Resetear formulario si estaba editando el eliminado
                   
                }).fail(function(error) {
                    enableAll();
                    closeModal();
                   
                });
                disableAll();
            }}
        ]);
    });
});

app.controller("proveedoresCtrl", function ($scope, $http, $rootScope) {
    function buscarProveedores() {
        $("#tbodyProveedores").html(`<tr>
            <th colspan="5" class="text-center">
                <div class="spinner-border" style="width: 3rem; height: 3rem;" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
            </th>
        </tr>`)
        $.get("proveedores/buscar", {
            busqueda: ""
        }, function (proveedores) {
            enableAll()
            $("#tbodyProveedores").html("")
            for (let x in proveedores) {
                const proveedor = proveedores[x]

                $("#tbodyProveedores").append(`<tr>
                    <td>${proveedor.idProveedor}</td>
                    <td>${proveedor.nombreProveedor}</td>
                    <td>${proveedor.rfc}</td>
                    <td>${proveedor.telefono}</td>
                    <td>${proveedor.correoElectronico}</td>
                    <td>${proveedor.direccion}</td>
                    <td>${proveedor.materiales}</td>
                    
                </tr>`)
            }
        })
        disableAll()
    }

    buscarProveedores()
    
    let preferencias = $rootScope.preferencias
  

    Pusher.logToConsole = true

    const pusher = new Pusher("12cb9c6b5319b2989000", {
        cluster: "us2"
    })
    const channel = pusher.subscribe("canalProveedores")

    $(document).on("submit", "#frmProveedor", function (event) {
        event.preventDefault()

        $.post("proveedores", {
            idProveedor: "",
            nombreProveedor: $("#txtNombreProveedor").val(),
            rfc: $("#txtRfc").val(),
            telefono: $("#txtTelefono").val(),
            correoElectronico: $("#txtCorreoElectronico").val(),
            direccion: $("#txtDireccion").val(),
            materiales: $("#txtMateriales").val(),
        }, function (respuesta) {
            enableAll()
        })
        disableAll()
    })

    $(document).on("click", "#chkActualizarAutoTbodyProveedores", function (event) {
        if (this.checked) {
            channel.bind("eventoProveedores", function(data) {
                // alert(JSON.stringify(data))
                buscarProveedores()
            })
            return
        }

        channel.unbind("eventoProveedores")
    })

    
    $(document).on("click", ".btn-eliminar-reporte", function (event) {
        const id = $(this).data("id")

        modal("Eliminar este producto?", 'Confirmaci&oacute;n', [
            {html: "No", class: "btn btn-secondary", dismiss: true},
            {html: "Sí", class: "btn btn-danger while-waiting", defaultButton: true, fun: function () {
                $.post(`producto/eliminar`, {
                    id: id
                }, function (respuesta) {
                    enableAll()
                    closeModal()
                })
                disableAll()
            }}
        ])
    })
})

document.addEventListener("DOMContentLoaded", function (event) {
    activeMenuOption(location.hash)
})






















