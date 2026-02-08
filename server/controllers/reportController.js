const IncidentReport = require('../models/IncidentReport');

const createReport = async (req, res) => {
  try {
    const { lat, lng, address, severity, description } = req.body;
    
    const report = await IncidentReport.create({
      userId: req.user._id,
      location: { lat, lng, address },
      severity,
      description
    });

    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getReports = async (req, res) => {
  try {
    const reports = await IncidentReport.find().sort({ createdAt: -1 });
    
    // Simple Risk Calculation (Global for demo purposes)
    // In a real app, this would be geospatial within a radius
    const recentReports = reports.filter(r => {
        const hoursAgo = (Date.now() - new Date(r.createdAt)) / (1000 * 60 * 60);
        return hoursAgo < 24;
    });

    let riskLevel = 'Low';
    if (recentReports.length > 5) riskLevel = 'Medium';
    if (recentReports.length > 10) riskLevel = 'High';

    res.json({
        reports,
        meta: {
            totalReports: reports.length,
            recentReports24h: recentReports.length,
            riskLevel // Global risk level for demo
        }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createReport,
  getReports
};
