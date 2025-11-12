const { Op } = require('sequelize');
const { sequelize, models } = require('../models');
const ExcelJS = require('exceljs');

// GET /api/v1/admin/reports/interactions
// Query: startDate, endDate, tipo, destacado, format=json|csv
const getInteractionsReport = async (req, res) => {
  try {
    const { startDate, endDate, tipo, destacado, format = 'json' } = req.query;

    const dateRange = {};
    if (startDate) dateRange[Op.gte] = new Date(startDate);
    if (endDate) dateRange[Op.lte] = new Date(endDate);

    const businessWhere = {};
    if (tipo) businessWhere.tipo = tipo;
    if (destacado === 'true') businessWhere.destacado = true;
    if (destacado === 'false') businessWhere.destacado = false;
    if (startDate || endDate) businessWhere.createdAt = dateRange;

    const reviewWhere = {};
    if (startDate || endDate) reviewWhere.createdAt = dateRange;

    // Negocios filtrados
    const businesses = await models.Business.findAll({ where: businessWhere, attributes: ['id','nombre','tipo','destacado','createdAt'] });
    const businessIds = businesses.map(b => b.id);

    // Reseñas filtradas (si se filtró por negocios, aplicarlo)
    if (businessIds.length > 0) {
      reviewWhere.businessId = { [Op.in]: businessIds };
    }
    const reviews = await models.Review.findAll({
      where: reviewWhere,
      attributes: ['id','rating','comentario','userId','businessId','createdAt'],
      include: [{ model: models.Business, attributes: ['nombre','tipo','destacado'] }]
    });

    // Agregados básicos
    const totalBusinesses = businesses.length;
    const totalHighlighted = businesses.filter(b => b.destacado).length;
    const totalReviews = reviews.length;
    const avgRating = totalReviews ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / totalReviews) : 0;

    // Distribución de ratings
    const distribution = { 1:0, 2:0, 3:0, 4:0, 5:0 };
    for (const r of reviews) {
      const k = String(r.rating || 0);
      if (distribution[k] !== undefined) distribution[k]++;
    }

    // Reseñas por día (JS grouping)
    const reviewsByDay = {};
    for (const r of reviews) {
      const d = new Date(r.createdAt);
      const key = d.toISOString().slice(0,10); // YYYY-MM-DD
      reviewsByDay[key] = (reviewsByDay[key] || 0) + 1;
    }

    // Top negocios por cantidad de reseñas
    const reviewsPerBusiness = {};
    for (const r of reviews) {
      reviewsPerBusiness[r.businessId] = (reviewsPerBusiness[r.businessId] || 0) + 1;
    }
    const topBusinesses = businesses
      .map(b => ({ id: b.id, nombre: b.nombre, tipo: b.tipo, destacado: b.destacado, reviews: reviewsPerBusiness[b.id] || 0 }))
      .sort((a,b) => b.reviews - a.reviews)
      .slice(0, 10);

    if (format === 'xlsx') {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Reseñas');
      sheet.columns = [
        { header: 'Fecha', key: 'fecha', width: 24 },
        { header: 'Negocio', key: 'negocio', width: 32 },
        { header: 'Tipo', key: 'tipo', width: 18 },
        { header: 'Destacado', key: 'destacado', width: 12 },
        { header: 'Rating', key: 'rating', width: 10 },
        { header: 'Comentario', key: 'comentario', width: 60 },
        { header: 'UserId', key: 'userId', width: 10 },
        { header: 'BusinessId', key: 'businessId', width: 12 }
      ];
      reviews.forEach(r => {
        sheet.addRow({
          fecha: new Date(r.createdAt).toISOString(),
          negocio: r.Business?.nombre || '',
          tipo: r.Business?.tipo || '',
          destacado: r.Business?.destacado ? 'Sí' : 'No',
          rating: r.rating || '',
          comentario: r.comentario || '',
          userId: r.userId || '',
          businessId: r.businessId || ''
        });
      });

      // Hoja de resumen
      const summarySheet = workbook.addWorksheet('Resumen');
      summarySheet.addRows([
        ['Métrica', 'Valor'],
        ['Negocios', totalBusinesses],
        ['Destacados', totalHighlighted],
        ['Reseñas', totalReviews],
        ['Promedio Rating', Number(avgRating.toFixed(2))]
      ]);

      const buffer = await workbook.xlsx.writeBuffer();
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="interactions_report.xlsx"');
      return res.send(Buffer.from(buffer));
    } else if (format === 'csv') {
      // CSV simple de reseñas
      const header = ['fecha','negocio','tipo','destacado','rating','comentario','userId','businessId'];
      const lines = [header.join(',')];
      for (const r of reviews) {
        const fecha = new Date(r.createdAt).toISOString();
        const negocio = (r.Business?.nombre || '').replace(/"/g,'""');
        const tipoB = r.Business?.tipo || '';
        const dest = r.Business?.destacado ? '1' : '0';
        const comentario = (r.comentario || '').replace(/"/g,'""');
        const row = [
          `"${fecha}"`,
          `"${negocio}"`,
          `"${tipoB}"`,
          dest,
          r.rating || '',
          `"${comentario}"`,
          r.userId || '',
          r.businessId || ''
        ];
        lines.push(row.join(','));
      }
      const csv = lines.join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="interactions_report.csv"');
      return res.send(csv);
    }

    // JSON
    return res.json({
      filters: { startDate, endDate, tipo, destacado },
      summary: {
        totalBusinesses,
        totalHighlighted,
        totalReviews,
        avgRating: Number(avgRating.toFixed(2))
      },
      distribution,
      reviewsByDay,
      topBusinesses
    });
  } catch (error) {
    console.error('Error en getInteractionsReport:', error);
    return res.status(500).json({ error: 'Error al generar reporte' });
  }
};

module.exports = { getInteractionsReport };
