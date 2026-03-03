from basededatos.connection import con_pool

class UsuariosDAO:

    @staticmethod
    def iniciar_sesion(correo, contrasena):

        con = con_pool.get_connection()
        cursor = con.cursor(dictionary=True)

        sql = """
            SELECT idUsuario, nombreUsuario, tipoUsuario
            FROM usuarios
            WHERE correoElectronico = %s
            AND contrasena = %s
        """
        val = (correo, contrasena)
        cursor.execute(sql, val)
        registros = cursor.fetchall()

        cursor.close()
        con.close()

        return registros
    
    def registrar_usuario(nombre, correo, contrasena, tipoUsuario):
        try:
            con = con_pool.get_connection()
            cursor = con.cursor(dictionary=True)

            # Verificar duplicados
            cursor.execute(
                "SELECT * FROM usuarios WHERE correoElectronico = %s OR nombreUsuario = %s",
                (correo, nombre)
            )
            existente = cursor.fetchone()

            if existente:
                return {"estado": "error", "mensaje": "El usuario o correo ya existen"}

            # Insertar
            sql = """
                INSERT INTO usuarios (nombreUsuario, contrasena, correoElectronico, tipoUsuario)
                VALUES (%s, %s, %s, %s)
            """
            cursor.execute(sql, (nombre, contrasena, correo, tipoUsuario))
            con.commit()

            return {"estado": "ok", "mensaje": "Usuario registrado correctamente"}

        except Exception as e:
            print("Error en DAO registrar_usuario:", e)
            return {"estado": "error", "mensaje": "Error interno en la base de datos"}

        finally:
            if 'cursor' in locals(): cursor.close()
            if 'con' in locals(): con.close()
    
