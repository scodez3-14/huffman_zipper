const express = require('express');
const multer = require('multer');
const cors = require('cors');
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Setup Multer for file uploads
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // give unique name to avoid conflicts
        const uniqueSuffix = Date.now() + '-' + crypto.randomBytes(4).toString('hex');
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});
const upload = multer({ storage });

// C++ Binary Path
const huffmanBinary = path.join(__dirname, 'cpp_core', 'huffman');

// Cleanup Helper function
const cleanupFiles = (files) => {
    files.forEach(file => {
        if (file && fs.existsSync(file)) {
            fs.unlink(file, (err) => {
                if (err) console.error(`Failed to delete temproary file: ${file}`, err);
            });
        }
    });
};

// --- Endpoints ---

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Backend is running.' });
});

// Compression Endpoint
app.post('/api/compress', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded.' });
    }

    const inputFile = req.file.path;
    const outputFile = inputFile + '.huf';

    const command = `"${huffmanBinary}" -c "${inputFile}" "${outputFile}"`;

    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`Compression execution error: ${error.message}`);
            cleanupFiles([inputFile, outputFile]);
            return res.status(500).json({ error: 'Failed to compress file.', details: stderr });
        }

        console.log(`Compression stdout: ${stdout}`);
        
        // Ensure output file exists
        if (!fs.existsSync(outputFile)) {
            cleanupFiles([inputFile]);
            return res.status(500).json({ error: 'Compressed file was not generated.' });
        }

        // Get file sizes for stats
        const originalSize = req.file.size;
        const compressedSize = fs.statSync(outputFile).size;

        // Set headers for download
        res.setHeader('Content-Disposition', `attachment; filename="${req.file.originalname}.huf"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('X-Original-Size', originalSize);
        res.setHeader('X-Compressed-Size', compressedSize);
        
        // Expose custom headers so the frontend can read them
        res.setHeader('Access-Control-Expose-Headers', 'X-Original-Size, X-Compressed-Size, Content-Disposition');

        // Stream the file back
        res.sendFile(outputFile, (err) => {
            if (err) {
                console.error("Error sending compressed file:", err);
            }
            // Cleanup temp files after response
            cleanupFiles([inputFile, outputFile]);
        });
    });
});

// Decompression Endpoint
app.post('/api/decompress', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded.' });
    }

    const inputFile = req.file.path;
    // Remove .huf extension from original filename if it exists
    let originalName = req.file.originalname;
    if (originalName.endsWith('.huf')) {
        originalName = originalName.slice(0, -4);
    } else {
        originalName = "restored_" + originalName;
    }
    
    const outputFile = inputFile + '_restored';

    const command = `"${huffmanBinary}" -d "${inputFile}" "${outputFile}"`;

    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`Decompression execution error: ${error.message}`);
            cleanupFiles([inputFile, outputFile]);
            return res.status(500).json({ error: 'Failed to decompress file.', details: stderr });
        }

        console.log(`Decompression stdout: ${stdout}`);

        // Ensure output file exists
        if (!fs.existsSync(outputFile)) {
            cleanupFiles([inputFile]);
            return res.status(500).json({ error: 'Decompressed file was not generated.' });
        }
        
        const restoredSize = fs.statSync(outputFile).size;

        res.setHeader('Content-Disposition', `attachment; filename="${originalName}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        res.setHeader('X-Restored-Size', restoredSize);
        res.setHeader('Access-Control-Expose-Headers', 'X-Restored-Size, Content-Disposition');

        // Stream the file back
        res.sendFile(outputFile, (err) => {
            if (err) {
                console.error("Error sending decompressed file:", err);
            }
            // Cleanup temp files after response
            cleanupFiles([inputFile, outputFile]);
        });
    });
});

app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});
