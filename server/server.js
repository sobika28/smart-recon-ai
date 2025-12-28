import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs-extra';
import { fileURLToPath } from 'url';
import {
    chatWithGroq,
    analyzeFinancialData,
    analyzeImage,
    reconcileTransactions,
    getSuggestions
} from './services/groqService.js';
import { initDb, saveTransaction, getAllTransactions, logAudit } from './services/dbService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, 'uploads');
fs.ensureDirSync(uploadDir);

// Configure Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Init DB
initDb().catch(console.error);

// --- API ENDPOINTS ---

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Combined Upload & Analyze Endpoint
app.post('/api/upload-analyze', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, error: 'No file' });

        const isImage = req.file.mimetype.startsWith('image/');
        let result;

        if (isImage) {
            console.log(`👁️ Analyzing image: ${req.file.filename}`);
            result = await analyzeImage(req.file.path);
        } else {
            console.log(`📄 Unsupported file type for vision: ${req.file.mimetype}`);
            return res.status(400).json({ success: false, error: 'Only images are supported for vision OCR currently' });
        }

        await logAudit('VISION_ANALYSIS', { filename: req.file.filename });
        res.json(result);
    } catch (error) {
        console.error('Vision Error:', error);
        res.status(500).json({ success: false, error: 'Analysis failed' });
    }
});

app.post('/api/analyze', async (req, res) => {
    try {
        const { transactionData } = req.body;
        const result = await analyzeFinancialData(transactionData);
        await logAudit('TEXT_ANALYSIS', { source: 'user_input' });
        res.json(result);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/history', async (req, res) => {
    const history = await getAllTransactions();
    res.json({ success: true, history });
});

// Common endpoints
app.post('/api/chat', async (req, res) => {
    const r = await chatWithGroq(req.body.message, req.body.history, req.body.prompt);
    res.json(r);
});

app.listen(PORT, () => console.log(`🚀 Server on http://localhost:${PORT}`));
