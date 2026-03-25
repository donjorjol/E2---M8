const express = require('express');
const fileUpload = require('express-fileupload');
const path = require('path');

const app = express();
const PORT = 3000;

// --- PASO 1: Configuración ---

// Habilitar el middleware para procesar archivos
app.use(fileUpload({
    createParentPath: true // Esto crea la carpeta de destino 
}));
// --- PASO 2: Endpoint de Carga ---

app.post('/upload/avatar/:userId', (req, res) => {
    try {
        // 1. Verificar si se envió un archivo
        // El nombre 'avatar' debe coincidir con el campo 'name' del formulario/Postman
        if (!req.files || Object.keys(req.files).length === 0 || !req.files.avatar) {
            return res.status(400).json({ error: 'No se envió el archivo de avatar.' });
        }

        // 2. Acceder al archivo y al parámetro de la URL
        const avatar = req.files.avatar;
        const userId = req.params.userId;

        // 3. Validar la Extensión del Archivo
        const extensionesPermitidas = ['png', 'jpg', 'jpeg', 'gif'];
        // Obtenemos la extensión (ej: 'imagen.PNG' -> 'png')
        const extension = avatar.name.split('.').pop().toLowerCase();

        if (!extensionesPermitidas.includes(extension)) {
            return res.status(400).json({ 
                error: `Extensión .${extension} no permitida. Use: ${extensionesPermitidas.join(', ')}` 
            });
        }

        // 4. Mover y Renombrar el Archivo
        // Nombre estandarizado: ID del usuario + su extensión original
        const nombreFinal = `${userId}.${extension}`;
        const rutaDestino = path.join(__dirname, 'uploads', 'avatars', nombreFinal);

        // Usamos el método .mv() para mover el archivo desde la carpeta temporal
        avatar.mv(rutaDestino, (err) => {
            if (err) {
                return res.status(500).json({ error: 'Error al mover el archivo al servidor.' });
            }

            // Respuesta exitosa
            res.status(200).json({ 
                mensaje: "¡Avatar subido exitosamente!",
                archivo: nombreFinal 
            });
        });

    } catch (error) {
        res.status(500).json({ error: 'Error interno en el proceso de carga.' });
    }
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor de carga de avatares en: http://localhost:${PORT}`);
});