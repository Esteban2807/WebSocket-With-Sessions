
<?php
include_once("basedatos.php");

class cajero extends basedatos
{
    public $id;
    public $nombres;
    public $apellidos;
    public $ciudad;
    public $telefono;
    public $ranking;

    function __construct($id = NULL, $nombres = NULL, $apellidos = NULL, $ciudad = NULL, $telefono = NULL, $ranking = NULL)
    {
        $this->id = $id;
        $this->nombres = $nombres;
        $this->apellidos = $apellidos;
        $this->ciudad = $ciudad;
        $this->telefono = $telefono;
        $this->ranking = $ranking;
    }

    // Getters
    public function getId()
    {
        return $this->id;
    }

    public function getNombres()
    {
        return $this->nombres;
    }

    public function getApellidos()
    {
        return $this->apellidos;
    }

    public function getCiudad()
    {
        return $this->ciudad;
    }

    public function getTelefono()
    {
        return $this->telefono;
    }

    public function getRanking()
    {
        return $this->ranking;
    }

    // Setters
    public function setId($id)
    {
        $this->id = $id;
    }

    public function setNombres($nombres)
    {
        $this->nombres = $nombres;
    }

    public function setApellidos($apellidos)
    {
        $this->apellidos = $apellidos;
    }

    public function setCiudad($ciudad)
    {
        $this->ciudad = $ciudad;
    }

    public function setTelefono($telefono)
    {
        $this->telefono = $telefono;
    }

    public function setRanking($ranking)
    {
        // Validar que el ranking esté entre 1 y 5
        if ($ranking < 1 || $ranking > 5) {
            $ranking = 1;
        }
        $this->ranking = $ranking;
    }

    // Métodos CRUD

    /**
     * Insertar un nuevo cajero
     */
    public function insertar()
    {
        $sql = sprintf(
            "INSERT INTO cajero (nombres, apellidos, ciudad, telefono, ranking) VALUES ('%s', '%s', '%s', '%s', %d)",
            $this->nombres,
            $this->apellidos,
            $this->ciudad,
            $this->telefono,
            $this->ranking
        );
        $this->conectar();
        $this->ejecutarSQL($sql);
        $this->desconectar();
    }

    /**
     * Listar todos los cajeros ordenados por ranking descendente
     */
    public function listar()
    {
        $sql = "SELECT * FROM cajero ORDER BY ranking DESC, apellidos ASC, nombres ASC";
        $this->conectar();
        $this->ejecutarSQL($sql);
        $res = $this->cargarTodo();
        $this->desconectar();
        return $res;
    }

    /**
     * Consultar un cajero por su ID
     */
    public function consultar()
    {
        $sql = sprintf("SELECT * FROM cajero WHERE id = %d", $this->id);
        $this->conectar();
        $this->ejecutarSQL($sql);
        $res = $this->cargarRegistro();
        $this->desconectar();

        if ($res) {
            $this->nombres = $res['nombres'];
            $this->apellidos = $res['apellidos'];
            $this->ciudad = $res['ciudad'];
            $this->telefono = $res['telefono'];
            $this->ranking = $res['ranking'];
        }
    }

    /**
     * Eliminar un cajero por su ID
     */
    public function eliminar()
    {
        $sql = sprintf("DELETE FROM cajero WHERE id = %d", $this->id);
        $this->conectar();
        $this->ejecutarSQL($sql);
        $this->desconectar();
    }

    /**
     * Actualizar un cajero existente
     */
    public function actualizar()
    {
        $sql = sprintf(
            "UPDATE cajero SET nombres = '%s', apellidos = '%s', ciudad = '%s', telefono = '%s', ranking = %d WHERE id = %d",
            $this->nombres,
            $this->apellidos,
            $this->ciudad,
            $this->telefono,
            $this->ranking,
            $this->id
        );
        $this->conectar();
        $this->ejecutarSQL($sql);
        $this->desconectar();
    }
}
