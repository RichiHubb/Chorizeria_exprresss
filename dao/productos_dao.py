from basededatos.connection import con_pool
from mysql.connector import errors

class ProductosDAO:

    @staticmethod
    def buscar(busqueda):
        busqueda = f"%{busqueda}%"
        try:
            con = con_pool.get_connection()
            cursor = con.cursor(dictionary=True)

            sql = """
            SELECT id_producto,
                nombre,
                precio,
                imagen,
                created_at,
                updated_at
            FROM productos
            WHERE producto LIKE %s
            OR nombre LIKE %s
            OR precio LIKE %s
            ORDER BY id_producto DESC
            LIMIT 10 OFFSET 0
            """

            val = (busqueda, busqueda, busqueda)

            cursor.execute(sql, val)
            return cursor.fetchall()

        except errors.ProgrammingError:
            return []
        
        finally:
            if cursor:
                cursor.close()
            if con and con.is_connected():
                con.close()

    def guardar(self, idSuministro, nombreSuministro, cantidad, unidadMedida, fechaIngreso, proveedor, observaciones):
        con    = con_pool.get_connection()
        cursor = con.cursor()

        if idSuministro:
            sql = """
            UPDATE suministros
            SET nombreSuministro = %s,
                cantidad          = %s,
                unidadMedida     = %s,
                fechaIngreso     = %s,
                proveedor     = %s,
                observaciones     = %s
            WHERE idSuministro = %s
            """
            val = (nombreSuministro, cantidad, unidadMedida, fechaIngreso, proveedor, observaciones, idSuministro)
        else:
            sql = """
            INSERT INTO suministros (nombreSuministro, cantidad, unidadMedida, fechaIngreso, proveedor, observaciones)
            VALUES                (%s,              %s,     %s, %s, %s, %s)
            """
            val =                 (nombreSuministro, cantidad, unidadMedida, fechaIngreso, proveedor, observaciones)
        
        cursor.execute(sql, val)
        con.commit()
        if cursor:
            cursor.close()
        if con and con.is_connected():
            con.close()

    def obtener_por_proveedor(proveedor):
        try:
            con = con_pool.get_connection()
            cursor = con.cursor(dictionary=True)

            sql = """
                SELECT nombreSuministro
                FROM suministros
                WHERE proveedor = %s
                ORDER BY nombreSuministro ASC
                LIMIT 50 OFFSET 0
            """

            cursor.execute(sql, (proveedor,))
            registros = cursor.fetchall()
            return registros

        except mysql.connector.errors.ProgrammingError:
            return []

        except Exception as e:
            print("Error en DAO.obtener_por_proveedor:", e)
            return []

        finally:
            if 'cursor' in locals(): cursor.close()
            if 'con' in locals() and con.is_connected(): con.close()

    def eliminar(idSuministro):
        try:
            con = con_pool.get_connection()
            cursor = con.cursor()

            sql = "DELETE FROM suministros WHERE idSuministro = %s"
            cursor.execute(sql, (idSuministro,))
            con.commit()

            return True  # Eliminado correctamente

        except mysql.connector.Error as e:
            print("Error en DAO eliminar:", e)
            if con:
                con.rollback()
            return False

        finally:
            if cursor:
                cursor.close()
            if con:
                con.close()
