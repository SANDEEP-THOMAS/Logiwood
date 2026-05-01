// 
const Log = require('../models/Log');



exports.addLog = async (req, res) => {
    try {
        console.log("INCOMING BODY:", req.body); 
        console.log("INCOMING FILE:", req.file); 
        
        // 1. Destructure the data (it comes in as strings from form-data)
        const { sku, type, pricePerCft } = req.body;

        // 2. FORCE them to be numbers, handling undefined values gracefully
        const lengthFt = req.body.lengthFt ? Number(req.body.lengthFt) : 0;
        const girthIn = req.body.girthIn ? Number(req.body.girthIn) : 0;
        const widthIn = req.body.widthIn ? Number(req.body.widthIn) : 0;
        const thicknessIn = req.body.thicknessIn ? Number(req.body.thicknessIn) : 0;
        const parsedPrice = pricePerCft ? Number(pricePerCft) : 0;

        let volumeCft = 0;

        // 3. Core Business Logic (using the forced numbers)
        if (type === 'Round') {
            if (!girthIn) return res.status(400).json({ error: "Girth is required for round logs." });
            volumeCft = Math.pow((girthIn / 4), 2) * lengthFt / 144;
        } else if (type === 'Sawn') {
            // Check if they are 0 (which means they were missing or invalid)
            if (!widthIn || !thicknessIn || !lengthFt) {
                return res.status(400).json({ error: "Length, width, and thickness are required for sawn timber." });
            }
            volumeCft = (lengthFt * widthIn * thicknessIn) / 144;
        } else {
            return res.status(400).json({ error: "Type must be either 'Round' or 'Sawn'." });
        }

        volumeCft = Math.round(volumeCft * 100) / 100;
        const totalPrice = Math.round((volumeCft * parsedPrice) * 100) / 100;

        const imageUrl = req.file ? req.file.path : "https://dummyimage.com/600x400/5c3a21/ffffff&text=No+Image";

        const newLog = new Log({
            sku,
            type,
            // Ensure we save the parsed numbers, not the raw strings
            dimensions: { lengthFt, girthIn, widthIn, thicknessIn }, 
            volumeCft,
            pricePerCft: parsedPrice,
            totalPrice,
            imageUrl
        });

        await newLog.save();
        
        res.status(201).json({ message: "Log successfully added!", log: newLog });

    } catch (error) {
        console.error("FULL ERROR LOG:", error); // Let's log the whole error just in case
        if (error.code === 11000) return res.status(400).json({ error: "SKU already exists." });
        res.status(500).json({ error: error.message }); // Send the actual error message back to Postman
    }
};




// PDF generator


const PDFDocument = require('pdfkit');

// @desc    Generate a PDF Quote for selected logs
// @route   POST /api/logs/quote
// @access  Public (for now)
exports.generateQuote = async (req, res) => {
    try {
        // 1. Expect an array of SKUs from the frontend/Postman
        const { skus } = req.body; 

        if (!skus || skus.length === 0) {
            return res.status(400).json({ error: "Please provide an array of SKUs." });
        }

        // 2. Fetch those specific logs from MongoDB
        // $in is a powerful MongoDB operator that finds all matching items in an array
        const logs = await Log.find({ sku: { $in: skus } });

        if (logs.length === 0) {
            return res.status(404).json({ error: "No logs found for the provided SKUs." });
        }

        // 3. Initialize the PDF Document
        const doc = new PDFDocument({ margin: 50 });

        // 4. Set the headers so the browser knows a PDF is coming, not JSON
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=Logiwood_Quotation.pdf');

        // 5. Pipe the PDF directly to the response object (Magic!)
        doc.pipe(res);

        // --- 6. DESIGNING THE PDF ---
        
        // Header Section
        doc.fontSize(24).font('Helvetica-Bold').text('LOGIWOOD TIMBER', { align: 'center' });
        doc.fontSize(12).font('Helvetica').text('Official B2B Quotation', { align: 'center' });
        doc.moveDown(2);

        // Table Headers (Using X, Y coordinates to place text)
        doc.fontSize(12).font('Helvetica-Bold');
        doc.text('SKU', 50, 150);
        doc.text('Type', 150, 150);
        doc.text('Vol (CFT)', 250, 150);
        doc.text('Price/CFT', 350, 150);
        doc.text('Total (Rs)', 450, 150);
        
        // Draw a line under the headers
        doc.moveTo(50, 165).lineTo(550, 165).stroke();

        // Loop through the logs to populate the table
        let yPosition = 180;
        let grandTotal = 0;

        doc.font('Helvetica').fontSize(10);
        logs.forEach(log => {
            doc.text(log.sku, 50, yPosition);
            doc.text(log.type, 150, yPosition);
            doc.text(log.volumeCft.toString(), 250, yPosition);
            doc.text(`Rs ${log.pricePerCft}`, 350, yPosition);
            doc.text(`Rs ${log.totalPrice}`, 450, yPosition);

            grandTotal += log.totalPrice;
            yPosition += 20; // Move down for the next row
        });

        // Draw a line under the items
        doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke();
        yPosition += 20;

        // Grand Total Section
        doc.fontSize(14).font('Helvetica-Bold').text(`GRAND TOTAL: Rs ${grandTotal}`, 300, yPosition, { align: 'right' });

        // 7. Finalize the PDF (This actually sends the file!)
        doc.end();

    } catch (error) {
        console.error("PDF ERROR:", error);
        res.status(500).json({ error: "Failed to generate PDF quotation." });
    }
};

// GET

exports.getLogs = async (req, res) => {
    try {
        const logs = await Log.find().sort({ createdAt: -1 }); // Newest first
        res.status(200).json(logs);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch logs" });
    }
};