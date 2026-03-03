

from functools import wraps
from flask import Flask, render_template, request, jsonify, make_response, session
import re
import smtplib
from email.message import EmailMessage
import re

from flask_cors import CORS, cross_origin

import json
import pusher
import pytz
import datetime





app = Flask(__name__)
app.secret_key = "RichiRealNoFake#/"
CORS(app)


#Patron memento en reportes
# Memento Pattern Implementation

class ReporteMemento:
    def __init__(self, estado):
        self._estado = estado.copy()  # Copia del estado
    
    def get_estado(self):
        return self._estado.copy()

class ReporteOriginator:
    def __init__(self):
        self._estado = {}
    
    def set_estado(self, estado):
        self._estado = estado.copy()
    
    def get_estado(self):
        return self._estado.copy()
    
    def guardar_memento(self):
        return ReporteMemento(self._estado)
    
    def restaurar_memento(self, memento):
        self._estado = memento.get_estado()


class ReporteCareTaker:
    def __init__(self):
        self._mementos = []
    
    def agregar_memento(self, memento):
        self._mementos.append(memento)
    
    def get_memento(self, index):
        if 0 <= index < len(self._mementos):
            return self._mementos[index]
        return None
    
    def get_ultimo_memento(self):
        if self._mementos:
            return self._mementos[-1]
        return None


def pusherReportes():    
    
    pusher_client = pusher.Pusher(
        app_id='2073281',
        key='47662ea49e1d953ca0ca',
        secret='2a4256d62370ac8e68d0',
        cluster='mt1',
        ssl=True
        )

    pusher_client.trigger('canalReportes', 'eventoReportes', {'message': 'Holaaaaaaaaaaaaa :)'})
    return make_response(jsonify({}))

def pusherUsuarios():    
    pusher_client = pusher.Pusher(
      app_id='2073281',
      key='47662ea49e1d953ca0ca',
      secret='2a4256d62370ac8e68d0',
      cluster='mt1',
      ssl=True
    )

    pusher_client.trigger('canalUsuarios', 'eventoUsuarios', {'message': 'Holaaaaaaaaaaaaa :)'})
    return make_response(jsonify({}))

def login(fun):
    @wraps(fun)
    def decorador(*args, **kwargs):
        if not session.get("login"):
            return jsonify({
                "estado": "error",
                "respuesta": "No has iniciado sesión"
            }), 401
        return fun(*args, **kwargs)
    return decorador


@app.route("/")
def landingPage():
    return render_template("landing-page.html")

@app.route("/base")
def base():
    return render_template("base.html")
    
@app.route("/login")
def appLogin():
    return render_template("login.html")

@app.route("/listaDeSuministros")
def listaDeSuministros():
    return render_template("listaDeSuministros.html")

@app.route("/iniciarSesion", methods=["POST"])
def iniciarSesion():
    correoElectronico = request.form.get("correoElectronico", "").strip()
    contrasena = request.form.get("contrasena", "").strip()

    if not correoElectronico and not contrasena:
        return jsonify({"estado": "error", "mensaje": "Debes ingresar el correo y la contraseña"})

    if not correoElectronico:
        return jsonify({"estado": "error", "mensaje": "Debes ingresar tu correo electrónico"})

    if not contrasena:
        return jsonify({"estado": "error", "mensaje": "Debes ingresar tu contraseña"})

    if len(contrasena) < 6:
        return jsonify({"estado": "error", "mensaje": "La contraseña debe tener al menos 6 caracteres"})

    patron_correo = r"^[\w\.-]+@[\w\.-]+\.\w+$"
    if not re.match(patron_correo, correoElectronico):
        return jsonify({"estado": "error", "mensaje": "El correo electrónico no es válido"})

    #DAO suministros
    registros = UsuariosDAO.iniciar_sesion(correoElectronico, contrasena)
    

    session["login"] = False
    session["login-usr"] = None
    session["login-tipo"] = 0

    if registros:
        usuario = registros[0]
        session["login"] = True
        session["login-usr"] = usuario["nombreUsuario"]
        session["login-tipo"] = usuario["tipoUsuario"]

        return jsonify({"estado": "ok", "data": registros})

    
    return jsonify({"estado": "error", "mensaje": "Usuario y/o contraseña incorrecto(s)"})

@app.route("/registros", methods=["GET", "POST"])
def Registrar():
    if request.method == "GET":
       
        return render_template('registros.html')

    elif request.method == "POST":
        try:
          
            nombreUsuario = request.form.get("nombreUsuario", "").strip()
            correoElectronico = request.form.get("correoElectronico", "").strip()
            contrasena = request.form.get("contrasena", "").strip()
            tipoUsuario = '0' 

    
            if not nombreUsuario or not correoElectronico or not contrasena:
                return jsonify({"estado": "error", "mensaje": "Todos los campos son obligatorios"})

            if len(nombreUsuario) < 3:
                return jsonify({"estado": "error", "mensaje": "El nombre de usuario debe tener al menos 3 caracteres"})
            if len(contrasena) < 6:
                return jsonify({"estado": "error", "mensaje": "La contraseña debe tener al menos 6 caracteres"})

            patron_correo = r"^[\w\.-]+@[\w\.-]+\.\w+$"
            if not re.match(patron_correo, correoElectronico):
                return jsonify({"estado": "error", "mensaje": "El correo electrónico no es válido"})

     
            con = con_pool.get_connection()
            cursor = con.cursor(dictionary=True)
            cursor.execute(
                "SELECT * FROM usuarios WHERE correoElectronico = %s OR nombreUsuario = %s",
                (correoElectronico, nombreUsuario)
            )
            existente = cursor.fetchone()

            if existente:
                return jsonify({"estado": "error", "mensaje": "El usuario o correo ya existen"})

            sql = """
                INSERT INTO usuarios (nombreUsuario, contrasena, correoElectronico, tipoUsuario)
                VALUES (%s, %s, %s, %s)
            """
          
            valores = (nombreUsuario, contrasena, correoElectronico, tipoUsuario) 
            cursor.execute(sql, valores)
            con.commit()

           
            try:
                enviar_correo_aviso(nombreUsuario, correoElectronico)
            except Exception as mail_e:
                print(f"Advertencia: Falló el envío de correo a {correoElectronico}: {mail_e}")
            

            return jsonify({"estado": "ok", "mensaje": "Usuario registrado correctamente"})

        except Exception as e:
            print("Error al registrar usuario:", e)
            return jsonify({"estado": "error", "mensaje": "Error al registrar usuario"})

        finally:
            if 'cursor' in locals() and cursor:
                cursor.close()
            if 'con' in locals() and con:
                con.close()


        
@app.route("/cerrarSesion", methods=["POST"])
@login
def cerrarSesion():
    session["login"]      = False
    session["login-usr"]  = None
    session["login-tipo"] = 0
    return make_response(jsonify({}))

@app.route("/preferencias")
@login
def preferencias():
    return make_response(jsonify({
        "usr": session.get("login-usr"),
        "tipo": session.get("login-tipo", 2)
    }))

@app.route("/suministros")
def suministros():
    return render_template("suministros.html")

@app.route("/productos")
def productos():
    return render_template("productos.html")

@app.route("/nosotros")
def nosotros():
    return render_template("nosotros.html")

@app.route("/suministros/buscar", methods=["GET"])
@login
def buscarSuministros():
    busqueda = request.args.get("busqueda", "")
    registros = SuministrosDAO.buscar(busqueda)
    return jsonify(registros)

@app.route("/suministros/proveedor", methods=["GET"])
@login
def SuministrosProveedores():
    proveedor = request.args.get("proveedor", "")

    registros = SuministrosDAO.obtener_por_proveedor(proveedor)

    return make_response(jsonify(registros))

@app.route("/suministro", methods=["POST"])
@login
def guardarSuministro():
    idSuministro = request.form["idSuministro"]
    nombreSuministro = request.form["nombreSuministro"]
    cantidad = request.form["cantidad"]
    unidadMedida = request.form["unidadMedida"]
    fechaIngreso = request.form["fechaIngreso"]
    proveedor = request.form["proveedor"]
    observaciones = request.form["observaciones"]
    # fechahora   = datetime.datetime.now(pytz.timezone("America/Matamoros"))

    exito = suministrosDAO.guardar(
        idSuministro,
        nombreSuministro,
        cantidad,
        unidadMedida,
        fechaIngreso,
        proveedor,
        observaciones
    )

    if exito:

        return jsonify({"estado": "ok"})

    return jsonify({"estado": "error", "mensaje": "No se pudo guardar"})

@app.route("/suministros/eliminar", methods=["POST"])
@login
def eliminarSuministro():
    idSuministro = request.form.get("id")

    if not idSuministro:
        return make_response(jsonify({"status": "error", "message": "Falta el ID"}))

    resultado = SuministrosDAO.eliminar(idSuministro)

    if resultado:
        return make_response(jsonify({"status": "ok"}))
    else:
        return make_response(jsonify({"status": "error", "message": "No se pudo eliminar"}), 500)


@app.route("/usuarios")
def usuarios():
    return render_template("usuarios.html")

@app.route("/usuarios/buscar", methods=["GET"])
@login
def buscarUsuarios():
    args     = request.args
    busqueda = args["busqueda"]
    busqueda = f"%{busqueda}%"
    
    try:
        con    = con_pool.get_connection()
        cursor = con.cursor(dictionary=True)
        sql = """
        SELECT idUsuario,
            nombreUsuario,
            tipoUsuario,
            contrasena,
            correoElectronico
        FROM usuarios
        WHERE nombreUsuario LIKE %s
        OR tipoUsuario LIKE %s
        OR correoElectronico LIKE %s
        ORDER BY idUsuario DESC
        LIMIT 10 OFFSET 0
        """
        val = (busqueda, busqueda, busqueda)


        cursor.execute(sql, val)
        registros = cursor.fetchall()

    except mysql.connector.errors.ProgrammingError as error:
        registros = []

    finally:
        if cursor:
            cursor.close()
        if con and con.is_connected():
            con.close()

    return make_response(jsonify(registros))

@app.route("/proveedores")
def proveedores():
    return render_template("proveedores.html")

@app.route("/proveedores/buscar", methods=["GET"])
@login
def buscarProveedores():
 
    busqueda = request.args.get("busqueda", "")
    proveedores = ProveedoresDAO.buscar(busqueda)  
    return jsonify(proveedores)  

@app.route("/reportes")
def reportes():
    return render_template("reportes.html")

@app.route("/reportes", methods=["POST"])
@login
def guardarReporte():
    idReporte   = request.form.get("idReporte")
    idUsuario   = request.form["idUsuario"]
    idProveedor = request.form["idProveedor"]
    reporte     = request.form["reporte"]
    fecha       = request.form["fecha"]
    resuelto    = request.form.get("resuelto", "no")
    solucion    = request.form.get("solucion", "")

    resultado = ReportesDAO.guardar_reporte(
        idReporte,
        idUsuario,
        idProveedor,
        reporte,
        fecha,
        resuelto,
        solucion
    )

    return jsonify(resultado)

# Nueva ruta para restaurar mementos
@app.route("/reportes/restaurar", methods=["POST"])
@login
def restaurarReporte():
    idMemento = request.form.get("idMemento")
    
    con = con_pool.get_connection()
    cursor = con.cursor()
    
    cursor.execute("""
        SELECT idReporte, idUsuario, idProveedor, reporte, fecha, resuelto, solucion 
        FROM reportesmemento 
        WHERE idReporteMemento = %s
    """, (idMemento,))
    
    memento = cursor.fetchone()
    
    if not memento:
        return make_response(jsonify({"status": "error", "message": "Memento no encontrado"}), 404)
    
    idReporte, idUsuario, idProveedor, reporte, fecha, resuelto, solucion = memento
    
    sql_update = """
    UPDATE reportes 
    SET idUsuario = %s,
        idProveedor = %s,
        reporte = %s,
        fecha = %s,
        resuelto = %s,
        solucion = %s
    WHERE idReporte = %s
    """
    
    val_update = (idUsuario, idProveedor, reporte, fecha, resuelto, solucion, idReporte)
    cursor.execute(sql_update, val_update)
    
    sql_memento = """
    INSERT INTO reportesmemento 
    (idReporte, idUsuario, idProveedor, reporte, fecha, resuelto, solucion, accion)
    VALUES (%s, %s, %s, %s, %s, %s, %s, 'RESTORE')
    """
    val_memento = (idReporte, idUsuario, idProveedor, reporte, fecha, resuelto, solucion)
    cursor.execute(sql_memento, val_memento)
    
    con.commit()
    
    if cursor:
        cursor.close()
    if con and con.is_connected():
        con.close()
    
    return make_response(jsonify({"status": "ok"}))

@app.route("/reportes/<int:idReporte>")
@login
def obtenerReporte(idReporte):
    con = con_pool.get_connection()
    cursor = con.cursor(dictionary=True)
    
    cursor.execute("SELECT * FROM reportes WHERE idReporte = %s", (idReporte,))
    reporte = cursor.fetchone()
    
    if cursor:
        cursor.close()
    if con and con.is_connected():
        con.close()
    
    if reporte:
        return make_response(jsonify(reporte))
    else:
        return make_response(jsonify({"error": "Reporte no encontrado"}), 404)
    
@app.route("/reportes/eliminar", methods=["POST"])
@login
def eliminarReporte():
    idReporte = request.form.get("id")
    resultado = ReportesDAO.eliminar_reporte(idReporte)
    return jsonify(resultado)

# Ruta para obtener historial de mementos
@app.route("/reportes/historial/<int:idReporte>")
@login
def obtenerHistorial(idReporte):
    con = con_pool.get_connection()
    cursor = con.cursor(dictionary=True)
    
    cursor.execute("""
        SELECT idReporteMemento, idReporte, idUsuario, idProveedor, reporte, 
               fecha, resuelto, solucion, fecha_modificacion, accion
        FROM reportesmemento 
        WHERE idReporte = %s 
        ORDER BY fecha_modificacion DESC
    """, (idReporte,))
    
    historial = cursor.fetchall()
    
    if cursor:
        cursor.close()
    if con and con.is_connected():
        con.close()
    
    return make_response(jsonify(historial))


@app.route("/reportes/buscar", methods=["GET"])
@login
def buscarReportes():
    busqueda = request.args.get("busqueda", "")
    registros = ReportesDAO.buscar_reportes(busqueda)

    return jsonify(registros)

def enviar_correo_aviso(nombre, destino):
    CORREO_EMISOR = "ricardovaldes3477@gmail.com"  
    PASSWORD_EMISOR = "okfp aiww fxxa sije" 
    
    msg = EmailMessage()
    msg['Subject'] = '✅ ¡Registro Exitoso en tu Plataforma!'
    msg['From'] = CORREO_EMISOR
    msg['To'] = destino
    
    # Cuerpo del correo
    cuerpo = f"""
    Hola {nombre},
    
    ¡Tu cuenta ha sido registrada con éxito en nuestra plataforma!
    
    Puedes verificar tu cuenta para seguir.
    
    Gracias por registrarte.
    """
    msg.set_content(cuerpo)
    
    try:
        # Conectar al servidor SMTP de Gmail (o el que uses)
        with smtplib.SMTP_SSL('smtp.gmail.com', 465) as smtp:
            smtp.login(CORREO_EMISOR, PASSWORD_EMISOR)
            smtp.send_message(msg)
            print(f"Correo de aviso enviado con éxito a {destino}")
            
    except Exception as e:
        raise e

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)


















