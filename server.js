import express from "express";
import bodyParser from "body-parser";
import sql from "mssql";
import DOMPurify from "isomorphic-dompurify";
import cors from "cors";

const app = express();
app.use(bodyParser.json());
app.use(cors()); // Permite frontend-backend sin problemas

// 🔹 Configuración SQL Server
const config = {
    user: "sa",
    password: "esea",
    server: "DESKTOP-10O043O\\SQLEXPRESS", // 👈 OJO: doble backslash
    database: "Presupuesto",
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

// 🔹 Crear pool de conexión
const poolPromise = sql.connect(config);

// ==========================
//  POST: Insertar presupuesto
// ==========================
app.post("/api/presupuesto", async (req, res) => {
    try {
        let { email, ingresos, gastos } = req.body;

        // Sanitizar
        email = DOMPurify.sanitize(email);
        ingresos = parseFloat(DOMPurify.sanitize(String(ingresos)));
        gastos = gastos.map(g => ({
            categoria: DOMPurify.sanitize(g.categoria),
            monto: parseFloat(DOMPurify.sanitize(String(g.monto))),
            nota: DOMPurify.sanitize(g.nota)
        }));

        // Validaciones básicas
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            return res.status(400).json({ error: "Email inválido" });
        if (isNaN(ingresos) || ingresos <= 0)
            return res.status(400).json({ error: "Ingreso inválido" });

        const pool = await poolPromise;

        for (let g of gastos) {
            await pool.request()
                .input("email", sql.NVarChar, email)
                .input("ingresos", sql.Decimal(10,2), ingresos)
                .input("categoria", sql.NVarChar, g.categoria)
                .input("monto", sql.Decimal(10,2), g.monto)
                .input("nota", sql.NVarChar, g.nota)
                .input("fecha", sql.DateTime, new Date())
                .query(`
                    INSERT INTO Presupuestos (Email, Ingresos, Categoria, Monto, Nota, Fecha)
                    VALUES (@email, @ingresos, @categoria, @monto, @nota, @fecha)
                `);
        }

        res.json({ success: true, message: "Presupuesto guardado correctamente" });
    } catch (err) {
        console.error("❌ Error POST:", err);
        res.status(500).json({ error: "Error en el servidor" });
    }
});

// ==========================
//  GET: Listar presupuestos
// ==========================
app.get("/api/presupuesto", async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT Id, Email, Ingresos, Categoria, Monto, Nota, Fecha
            FROM Presupuestos
            ORDER BY Fecha DESC
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error("❌ Error GET:", err);
        res.status(500).json({ error: "Error al leer SQL Server" });
    }
});

// ==========================
//  Iniciar servidor
// ==========================
app.listen(5000, () => console.log("API corriendo en http://localhost:5000"));

